import { pool, getErrorMessage } from "./database";
import { Product, ProductRecord } from "./types";
import { formatCurrency } from "./utils";

export async function createProduct(name: string, price: number): Promise<number | undefined> {
    const connection = await pool.connect();

    try {
        const product = new Product(name, price); // validates before touching the database

        await connection.query("BEGIN");

        const result = await connection.query<{ product_id: number }>(
            "INSERT INTO product (name, price) VALUES ($1, $2) RETURNING product_id",
            [product.name.trim(), product.price]
        );
        const newId = result.rows[0].product_id;

        // every product starts with an inventory row at zero
        await connection.query(
            "INSERT INTO inventory (product_id, quantity) VALUES ($1, 0)",
            [newId]
        );

        await connection.query("COMMIT");
        console.log(`Product created with id ${newId}`);
        return newId;
    } catch (error) {
        await connection.query("ROLLBACK");
        console.log(`Could not create product: ${getErrorMessage(error)}`);
        return undefined;
    } finally {
        connection.release();
    }
}

export async function listProducts(): Promise<void> {
    try {
        const result = await pool.query<ProductRecord>(
            "SELECT product_id, name, price FROM product ORDER BY product_id"
        );

        if (result.rows.length === 0) {
            console.log("No products registered.");
            return;
        }

        for (const row of result.rows) {
            console.log(`${row.product_id} - ${row.name} | ${formatCurrency(row.price)}`);
        }
    } catch (error) {
        console.log(`Could not list products: ${getErrorMessage(error)}`);
    }
}

export async function findProductById(id: number): Promise<ProductRecord | undefined> {
    try {
        const result = await pool.query<ProductRecord>(
            "SELECT product_id, name, price FROM product WHERE product_id = $1",
            [id]
        );
        return result.rows[0];
    } catch (error) {
        console.log(`Could not find product: ${getErrorMessage(error)}`);
        return undefined;
    }
}

export async function updateProduct(id: number, name: string, price: number): Promise<boolean> {
    try {
        const product = new Product(name, price);
        const result = await pool.query(
            "UPDATE product SET name = $1, price = $2 WHERE product_id = $3",
            [product.name.trim(), product.price, id]
        );

        if (result.rowCount === 0) {
            console.log("Product not found");
            return false;
        }

        console.log("Product updated");
        return true;
    } catch (error) {
        console.log(`Could not update product: ${getErrorMessage(error)}`);
        return false;
    }
}

export async function deleteProduct(id: number): Promise<boolean> {
    const connection = await pool.connect();

    try {
        await connection.query("BEGIN");

        // the inventory row must go first, because it references the product
        await connection.query("DELETE FROM inventory WHERE product_id = $1", [id]);
        const result = await connection.query("DELETE FROM product WHERE product_id = $1", [id]);

        if (result.rowCount === 0) {
            await connection.query("ROLLBACK");
            console.log("Product not found");
            return false;
        }

        await connection.query("COMMIT");
        console.log("Product removed");
        return true;
    } catch (error) {
        await connection.query("ROLLBACK");

        if ((error as { code?: string }).code === "23503") {
            console.log("Could not remove product: it is part of existing orders");
        } else {
            console.log(`Could not remove product: ${getErrorMessage(error)}`);
        }
        return false;
    } finally {
        connection.release();
    }
}