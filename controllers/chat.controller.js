import { pool } from "../config/db.js";

export async function getMessages(req, res) {
  const { receiverId } = req.params;
  const senderId = req.user.id;

  const result = await pool.query(
    `SELECT * FROM messages
     WHERE (sender_id = $1 AND receiver_id = $2)
        OR (sender_id = $2 AND receiver_id = $1)
     ORDER BY created_at ASC`,
    [senderId, receiverId]
  );

  res.json(result.rows);
}

export async function sendMessage(req, res) {
  const { receiverId, content } = req.body;
  const senderId = req.user.id;

  const result = await pool.query(
    `INSERT INTO messages (sender_id, receiver_id, content)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [senderId, receiverId, content]
  );

  res.json(result.rows[0]);
}
