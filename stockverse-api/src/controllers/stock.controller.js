import {
  getStockQuote,
  searchStocks as searchStocksService,
  getMarketNews as getMarketNewsService,
  getCompanyNews as getCompanyNewsService,
} from "../services/finnhub.service.js";
import { generateHistoricalCandles } from "../services/historicalData.service.js";

// Get single stock quote
export const getStockBySymbol = async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({ message: "Stock symbol required" });
    }

    const stock = await getStockQuote(symbol.toUpperCase());
    res.status(200).json(stock);
  } catch (error) {
    console.error("Stock API error:", error.message);
    res.status(500).json({ message: "Failed to fetch stock data" });
  }
};

// Get simulated stock candles for charts
export const getStockCandles = async (req, res) => {
  try {
    const { symbol } = req.params;
    const { timeframe = "1D" } = req.query; // 1D, 1W, 1M, 1Y

    if (!symbol) {
      return res.status(400).json({ message: "Stock symbol required" });
    }

    const quote = await getStockQuote(symbol.toUpperCase());
    const candles = generateHistoricalCandles(symbol.toUpperCase(), timeframe, quote);

    res.status(200).json({
      symbol: symbol.toUpperCase(),
      timeframe,
      candles,
    });
  } catch (error) {
    console.error("Candles API error:", error.message);
    res.status(500).json({ message: "Failed to generate chart data" });
  }
};

// Search stock symbols
export const searchStocks = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(200).json([]);
    }

    const results = await searchStocksService(q);
    res.status(200).json(results);
  } catch (error) {
    console.error("Search API error:", error.message);
    res.status(500).json({ message: "Search failed" });
  }
};

// Get market news
export const getMarketNews = async (req, res) => {
  try {
    const news = await getMarketNewsService();
    res.status(200).json(news);
  } catch (error) {
    console.error("Market News error:", error.message);
    res.status(500).json({ message: "Failed to fetch news" });
  }
};

// Get company-specific news
export const getCompanyNews = async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({ message: "Stock symbol required" });
    }

    const news = await getCompanyNewsService(symbol.toUpperCase());
    res.status(200).json(news);
  } catch (error) {
    console.error("Company News error:", error.message);
    res.status(500).json({ message: "Failed to fetch company news" });
  }
};
