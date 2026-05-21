// src/utils/stockCache.js

const CACHE_TTL = 60 * 60 * 1000; // 1 hour in milliseconds

// In-memory cache
const stockCache = {};

/**
 * Get cached stock data if valid
 * @param {string} symbol
 * @returns cached data or null
 */
export const getCachedStock = (symbol) => {
  const cached = stockCache[symbol];

  if (!cached) return null;

  const isExpired = Date.now() - cached.timestamp > CACHE_TTL;

  if (isExpired) {
    delete stockCache[symbol];
    return null;
  }

  return cached.data;
};

/**
 * Save stock data to cache
 * @param {string} symbol
 * @param {object} data
 */
export const setCachedStock = (symbol, data) => {
  stockCache[symbol] = {
    data,
    timestamp: Date.now(),
  };
};
