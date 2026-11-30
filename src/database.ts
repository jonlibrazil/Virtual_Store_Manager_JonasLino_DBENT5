import { Pool } from "pg";

export const pool = new Pool({
  user: "admin",
  password: "12345678",
  host: "localhost",
  port: 5432,
  database: "miniprojeto",
});
