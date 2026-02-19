import { pool } from "../config/db.js";

export async function createGroupMessage(sender_id, group_id, content) {
  const result = await pool.query(
    `
    INSERT INTO group_messages (sender_id, group_id, content)
    VALUES ($1, $2, $3)
    RETURNING *
    `,
    [sender_id, group_id, content]
  );

  return result.rows[0];
}

export async function getGroupMessages(group_id) {
  const result = await pool.query(
    `
    SELECT * FROM group_messages
    WHERE group_id=$1
    ORDER BY created_at ASC
    `,
    [group_id]
  );

  return result.rows;
}
