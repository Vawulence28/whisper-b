import express from "express";
import { verifyToken } from "../middleware/auth.js";
import { getMessages, sendMessage } from "../controllers/chat.controller.js";

const router = express.Router();

router.get("/:receiverId", verifyToken, getMessages);
router.post("/", verifyToken, sendMessage);

export default router;
