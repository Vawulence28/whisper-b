import express from "express";
import { verifyToken } from "../middleware/auth.js";
import { searchUsers, getAllUsers, getProfile, updatePrivacy } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/search", verifyToken, searchUsers);
router.get("/all", verifyToken, getAllUsers);
router.get("/profile", verifyToken, getProfile);
router.put("/privacy", verifyToken, updatePrivacy);

export default router;
