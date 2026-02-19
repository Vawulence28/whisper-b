import { pool } from "../config/db.js";

/**
 * Create a new user
 */
export async function createUser({ email, username, password_hash }) {
  const result = await pool.query(
    `
    INSERT INTO users (email, username, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, email, username
    `,
    [email, username, password_hash]
  );

  return result.rows[0];
}

/**
 * Get user by email
 */
export async function getUserByEmail(email) {
  const result = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );
  return result.rows[0] || null;
}
