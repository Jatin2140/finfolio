// src/services/finnhub.service.js

import axios from "axios";
import { getCachedStock, setCachedStock } from "../utils/stockCache.js";

const FINNHUB_BASE_URL = "https://finnhub.io/api/v1";

export const getStockQuote = async (symbol) => {
  // 1️⃣ Check cache first
  const cached = getCachedStock(symbol);
  if (cached) {
    console.log(`🟢 Cache hit for ${symbol}`);
    return cached;
  }

  console.log(`🔴 Fetching from Finnhub: ${symbol}`);

  const { data } = await axios.get(
    `${FINNHUB_BASE_URL}/quote`,
    {
      params: {
        symbol,
        token: process.env.FINNHUB_API_KEY,
      },
    }
  );

  const stockData = {
    symbol,
    price: data.c,              // current price
    change: data.dp,            // % change
    high: data.h,
    low: data.l,
    open: data.o,
    previousClose: data.pc,
  };

  // 2️⃣ Save to cache (TTL handled in stockCache)
  setCachedStock(symbol, stockData);

  return stockData;
};
