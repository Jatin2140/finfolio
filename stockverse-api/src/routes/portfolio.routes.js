import express from "express";
import protect from "../middleware/auth.middleware.js";
import {
  executeTrade,
  getHoldings,
  getTransactions,
} from "../controllers/portfolio.controller.js";

const router = express.Router();

// All routes are protected by auth middleware
router.post("/trade", protect, executeTrade);
router.get("/holdings", protect, getHoldings);
router.get("/transactions", protect, getTransactions);

export default router;
