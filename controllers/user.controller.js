import { pool } from "../config/db.js";

/* SEARCH USERS */
export async function searchUsers(req, res) {
  try {
    const { query = "", page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;

    const result = await pool.query(
      `
      SELECT id, username
      FROM users
      WHERE username ILIKE $1
      ORDER BY username ASC
      LIMIT $2 OFFSET $3
      `,
      [`${query}%`, limit, offset]
    );

    res.json(result.rows);

  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ error: "Search failed" });
  }
}

export async function getAllUsers(req, res) {
  try {
    const currentUserId = req.user.id;

    const result = await pool.query(
      "SELECT id, username, email FROM users WHERE id != $1 ORDER BY username ASC",
      [currentUserId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
}



/* GET PROFILE */
export async function getProfile(req, res) {
  try {
    const result = await pool.query(
      "SELECT id, username, email FROM users WHERE id = $1",
      [req.user.id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
}

/* UPDATE PRIVACY */
export async function updatePrivacy(req, res) {
  try {
    const { privacy } = req.body;

    await pool.query(
      "UPDATE users SET privacy = $1 WHERE id = $2",
      [privacy, req.user.id]
    );

    res.json({ message: "Privacy updated" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update privacy" });
  }
}
