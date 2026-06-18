import express from "express";
import protect from "../middleware/auth.middleware.js";
import {
  getStockBySymbol,
  getStockCandles,
  searchStocks,
  getMarketNews,
  getCompanyNews,
} from "../controllers/stock.controller.js";

const router = express.Router();

// Public/Protected general search & news (Register before dynamic :symbol routes)
router.get("/search", protect, searchStocks);
router.get("/news/market", protect, getMarketNews);

// Ticker-specific routes
router.get("/:symbol", protect, getStockBySymbol);
router.get("/:symbol/candles", protect, getStockCandles);
router.get("/:symbol/news", protect, getCompanyNews);

export default router;
