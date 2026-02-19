import express from "express";
import { verifyToken } from "../middleware/auth.js";
import {
  createGroup,
  addUserToGroup,
  sendGroupMessage
} from "../controllers/group.controller.js";

const router = express.Router();

router.post("/create", verifyToken, createGroup);
router.post("/add-user", verifyToken, addUserToGroup);
router.post("/message", verifyToken, sendGroupMessage);

export default router;
