import express from "express";
import protect from "../middleware/auth.middleware.js";
import { getStockBySymbol } from "../controllers/stock.controller.js";

const router = express.Router();

// Protected stock route
router.get("/:symbol", protect, getStockBySymbol);

export default router;
