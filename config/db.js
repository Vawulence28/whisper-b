import pkg from "pg";
import { ENV } from "./env.js";

const { Pool } = pkg;

export const pool = new Pool({
  host: ENV.DB_HOST,
  port: ENV.DB_PORT,
  user: ENV.DB_USER,
  password: ENV.DB_PASSWORD,
  database: ENV.DB_NAME,
});

export async function connectDB() {
  try {
    await pool.query("SELECT 1");
    console.log("✅ PostgreSQL connected");
  } catch (err) {
    console.error("❌ Database connection failed:", err);
    console.log("DB_USER:", ENV.DB_USER);
    console.log("DB_PASSWORD:", ENV.DB_PASSWORD ? "SET" : "UNDEFINED");
    console.log("DB_HOST:", ENV.DB_HOST);
    process.exit(1);
  }
}
