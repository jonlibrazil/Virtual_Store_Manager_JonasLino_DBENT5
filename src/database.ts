import "dotenv/config"
import { Pool } from "pg";

export const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST ?? 'localhost',
  port: Number (process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME,
});

export async function testConnection(): Promise<void> {
    const result = await pool.query("SELECT NOW() AS current_time");
    console.log("Connected to PostgreSQL at", result.rows[0].current_time);
}

export function getErrorMessage(error: unknown): string {
    const dbError = error as { code?: string };

    if (dbError.code === "23505") {
        return "this value already exists (duplicate)";
    }
    if (dbError.code === "23503") {
        return "conflict with related records (a referenced record does not exist, or this record is in use)";
    }
    if (error instanceof Error) {
        return error.message;
    }
    if (dbError.code === "23514") {
        return "value rejected by a database rule (for example, negative stock)";
    }
    return "unknown error";
}