// src/services/finnhub.service.js

import axios from "axios";
import { getCachedStock, setCachedStock } from "../utils/stockCache.js";

const FINNHUB_BASE_URL = "https://finnhub.io/api/v1";

// Cache for news and search to avoid hitting Finnhub API limits
const genericCache = {};
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes for news/search

const getCachedData = (key) => {
  const cached = genericCache[key];
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  return null;
};

const setCachedData = (key, data) => {
  genericCache[key] = {
    data,
    timestamp: Date.now(),
  };
};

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

export const searchStocks = async (query) => {
  const cacheKey = `search-${query.toLowerCase()}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const { data } = await axios.get(
    `${FINNHUB_BASE_URL}/search`,
    {
      params: {
        q: query,
        token: process.env.FINNHUB_API_KEY,
      },
    }
  );

  // Filter to return only common stocks or popular listings to keep it relevant
  const results = (data.result || [])
    .slice(0, 10)
    .map((item) => ({
      symbol: item.symbol,
      description: item.description,
      displaySymbol: item.displaySymbol,
      type: item.type,
    }));

  setCachedData(cacheKey, results);
  return results;
};

export const getMarketNews = async () => {
  const cacheKey = "market-news";
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const { data } = await axios.get(
    `${FINNHUB_BASE_URL}/news`,
    {
      params: {
        category: "general",
        token: process.env.FINNHUB_API_KEY,
      },
    }
  );

  const news = (data || [])
    .slice(0, 15)
    .map((item) => ({
      id: item.id,
      headline: item.headline,
      summary: item.summary,
      source: item.source,
      url: item.url,
      image: item.image,
      datetime: item.datetime,
    }));

  setCachedData(cacheKey, news);
  return news;
};

export const getCompanyNews = async (symbol) => {
  const cacheKey = `company-news-${symbol.toUpperCase()}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  // Fetch news for the last 14 days
  const toDate = new Date();
  const fromDate = new Date();
  fromDate.setDate(toDate.getDate() - 14);

  const formatDate = (date) => date.toISOString().split("T")[0];

  const { data } = await axios.get(
    `${FINNHUB_BASE_URL}/company-news`,
    {
      params: {
        symbol: symbol.toUpperCase(),
        from: formatDate(fromDate),
        to: formatDate(toDate),
        token: process.env.FINNHUB_API_KEY,
      },
    }
  );

  const news = (data || [])
    .slice(0, 8)
    .map((item) => ({
      id: item.id,
      headline: item.headline,
      summary: item.summary,
      source: item.source,
      url: item.url,
      image: item.image,
      datetime: item.datetime,
    }));

  setCachedData(cacheKey, news);
  return news;
};
