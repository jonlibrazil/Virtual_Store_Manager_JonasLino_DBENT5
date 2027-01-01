import { Pool, PoolClient } from "pg";
import { pool, getErrorMessage } from "./database";
import { InventoryRow } from "./types";

// Either the pool (single query) or a connection that is inside a transaction
type Executor = Pool | PoolClient;

export async function getStock(productId: number, db: Executor = pool): Promise<number | undefined> {
    try {
        const result = await db.query<{ quantity: number }>(
            "SELECT quantity FROM inventory WHERE product_id = $1",
            [productId]
        );
        return result.rows[0]?.quantity;
    } catch (error) {
        console.log(`Could not get stock: ${getErrorMessage(error)}`);
        return undefined;
    }
}

export async function addStock(productId: number, quantity: number, db: Executor = pool): Promise<boolean> {
    if (!Number.isInteger(quantity) || quantity <= 0) {
        console.log("Quantity must be an integer greater than zero");
        return false;
    }

    try {
        const result = await db.query(
            "UPDATE inventory SET quantity = quantity + $1 WHERE product_id = $2",
            [quantity, productId]
        );

        if (result.rowCount === 0) {
            console.log("Product not found");
            return false;
        }

        console.log(`Added ${quantity} unit(s) to product ${productId}`);
        return true;
    } catch (error) {
        console.log(`Could not add stock: ${getErrorMessage(error)}`);
        return false;
    }
}

export async function removeStock(productId: number, quantity: number, db: Executor = pool): Promise<boolean> {
    if (!Number.isInteger(quantity) || quantity <= 0) {
        console.log("Quantity must be an integer greater than zero");
        return false;
    }

    try {
        // the condition "quantity >= $1" makes check and update a single atomic step
        const result = await db.query(
            "UPDATE inventory SET quantity = quantity - $1 WHERE product_id = $2 AND quantity >= $1",
            [quantity, productId]
        );

        if (result.rowCount === 0) {
            // no row changed: either the product does not exist or there is not enough stock
            const available = await getStock(productId, db);

            if (available === undefined) {
                console.log("Product not found");
            } else {
                console.log(
                    `Not enough stock for product ${productId} (available: ${available}, requested: ${quantity})`
                );
            }
            return false;
        }

        console.log(`Removed ${quantity} unit(s) from product ${productId}`);
        return true;
    } catch (error) {
        console.log(`Could not remove stock: ${getErrorMessage(error)}`);
        return false;
    }
}

export async function listInventory(): Promise<void> {
    try {
        const result = await pool.query<InventoryRow>(
            `SELECT p.product_id, p.name, i.quantity
             FROM product p
             INNER JOIN inventory i ON i.product_id = p.product_id
             ORDER BY p.product_id`
        );

        if (result.rows.length === 0) {
            console.log("No products in inventory.");
            return;
        }

        for (const row of result.rows) {
            const status = row.quantity === 0 ? " (out of stock)" : "";
            console.log(`${row.product_id} - ${row.name} | Stock: ${row.quantity}${status}`);
        }
    } catch (error) {
        console.log(`Could not list inventory: ${getErrorMessage(error)}`);
    }
}