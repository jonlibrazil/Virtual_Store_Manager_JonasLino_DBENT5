import { pool, getErrorMessage } from "./database";
import { Client, ClientRecord } from "./types";

export async function createClient(name: string, email: string): Promise<number | undefined> {
    try {
        const client = new Client(name, email); // validates before touching the database
        const result = await pool.query<{ client_id: number }>(
            "INSERT INTO client (name, email) VALUES ($1, $2) RETURNING client_id",
            [client.name.trim(), client.email.trim().toLowerCase()]
        );

        const newId = result.rows[0].client_id;
        console.log(`Client created with id ${newId}`);
        return newId;
    } catch (error) {
        console.log(`Could not create client: ${getErrorMessage(error)}`);
        return undefined;
    }
}

export async function listClients(): Promise<void> {
    try {
        const result = await pool.query<ClientRecord>(
            "SELECT client_id, name, email FROM client ORDER BY client_id"
        );

        if (result.rows.length === 0) {
            console.log("No clients registered.");
            return;
        }

        for (const row of result.rows) {
            console.log(`${row.client_id} - ${row.name} | Email: ${row.email}`);
        }
    } catch (error) {
        console.log(`Could not list clients: ${getErrorMessage(error)}`);
    }
}

export async function findClientById(id: number): Promise<ClientRecord | undefined> {
    try {
        const result = await pool.query<ClientRecord>(
            "SELECT client_id, name, email FROM client WHERE client_id = $1",
            [id]
        );
        return result.rows[0];
    } catch (error) {
        console.log(`Could not find client: ${getErrorMessage(error)}`);
        return undefined;
    }
}

export async function updateClient(id: number, name: string, email: string): Promise<boolean> {
    try {
        const client = new Client(name, email);
        const result = await pool.query(
            "UPDATE client SET name = $1, email = $2 WHERE client_id = $3",
            [client.name.trim(), client.email.trim().toLowerCase(), id]
        );

        if (result.rowCount === 0) {
            console.log("Client not found");
            return false;
        }

        console.log("Client updated");
        return true;
    } catch (error) {
        console.log(`Could not update client: ${getErrorMessage(error)}`);
        return false;
    }
}

export async function deleteClient(id: number): Promise<boolean> {
    try {
        const result = await pool.query("DELETE FROM client WHERE client_id = $1", [id]);

        if (result.rowCount === 0) {
            console.log("Client not found");
            return false;
        }

        console.log("Client removed");
        return true;
    } catch (error) {
        console.log(`Could not remove client: ${getErrorMessage(error)}`);
        return false;
    }
}