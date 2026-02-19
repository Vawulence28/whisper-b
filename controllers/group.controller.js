import { pool } from "../config/db.js";

/**
 * Create a group
 */
export const createGroup = async (req, res) => {
  const { name, members } = req.body;
  const adminId = req.user.id;

  if (!name || !Array.isArray(members)) {
    return res.status(400).json({ error: "Group name and members required" });
  }

  if (members.length > 50) {
    return res.status(400).json({ error: "Max 50 members allowed" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO groups (name, admin_id, members)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, adminId, members]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Send encrypted group message
 */
export const sendGroupMessage = async (req, res) => {
  const { groupId, ciphertext } = req.body;
  const senderId = req.user.id;

  if (!groupId || !ciphertext) {
    return res.status(400).json({ error: "groupId and ciphertext required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO group_messages (group_id, sender_id, ciphertext)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [groupId, senderId, ciphertext]
    );

    res.json({ success: true, message: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const addUserToGroup = async (req, res) => {
  const { groupId, userId } = req.body;
  const requesterId = req.user.id;

  if (!groupId || !userId) {
    return res.status(400).json({ error: "groupId and userId required" });
  }

  try {
    const groupResult = await pool.query(
      "SELECT admin_id, members FROM groups WHERE id = $1",
      [groupId]
    );

    if (groupResult.rows.length === 0) {
      return res.status(404).json({ error: "Group not found" });
    }

    const group = groupResult.rows[0];

    if (group.admin_id !== requesterId) {
      return res.status(403).json({ error: "Only admin can add users" });
    }

    if (group.members.includes(userId)) {
      return res.status(400).json({ error: "User already in group" });
    }

    const updatedMembers = [...group.members, userId];

    await pool.query(
      "UPDATE groups SET members = $1 WHERE id = $2",
      [updatedMembers, groupId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};
