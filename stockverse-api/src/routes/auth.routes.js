import express from "express";
import { registerUser, loginUser } from "../controllers/auth.controller.js";
import protect from "../middleware/auth.middleware.js";

const router = express.Router();

// Auth
router.post("/register", registerUser);
router.post("/login", loginUser);

// Restore session
router.get("/me", protect, (req, res) => {
  res.status(200).json(req.user);
});

export default router;
