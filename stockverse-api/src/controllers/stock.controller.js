import { getStockQuote } from "../services/finnhub.service.js";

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
