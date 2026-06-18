// src/services/historicalData.service.js

/**
 * Seeded random number generator
 * @param {string} seedStr 
 */
const createRandom = (seedStr) => {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(31, h) + seedStr.charCodeAt(i) | 0;
  }
  return () => {
    let t = (h += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Generate historical stock candles based on current quote
 * @param {string} symbol - Stock symbol
 * @param {string} timeframe - 1D, 1W, 1M, 1Y
 * @param {object} quote - Current quote data { price, change, open, high, low }
 */
export const generateHistoricalCandles = (symbol, timeframe, quote) => {
  const currentPrice = quote.price || 100;
  const changePercent = quote.change || 0; // % change today
  const prevClose = quote.previousClose || currentPrice;
  const open = quote.open || currentPrice;
  const high = quote.high || currentPrice;
  const low = quote.low || currentPrice;

  // Set seed based on symbol and the current calendar day (so it is stable for a single day)
  const todayStr = new Date().toISOString().split("T")[0];
  const seed = `${symbol}-${timeframe}-${todayStr}`;
  const random = createRandom(seed);

  let numPoints = 24; // 1D defaults to hourly points
  let timeInterval = 60 * 60 * 1000; // hourly in ms

  if (timeframe === "1W") {
    numPoints = 7;
    timeInterval = 24 * 60 * 60 * 1000;
  } else if (timeframe === "1M") {
    numPoints = 30;
    timeInterval = 24 * 60 * 60 * 1000;
  } else if (timeframe === "1Y") {
    numPoints = 52; // weekly intervals for 1 year
    timeInterval = 7 * 24 * 60 * 60 * 1000;
  }

  const data = [];
  const now = Date.now();

  if (timeframe === "1D") {
    // For 1D, we generate intra-day data that connects open to current price, with high/low bounds
    for (let i = 0; i < numPoints; i++) {
      const progress = i / (numPoints - 1); // 0 to 1
      
      // Interpolate with some random walk noise
      const basePrice = open + (currentPrice - open) * progress;
      const noiseRange = (high - low) * 0.15;
      const noise = (random() - 0.5) * noiseRange;
      
      let price = basePrice + noise;
      // Clamp price within high/low
      price = Math.max(low, Math.min(high, price));

      // Hours ago
      const timestamp = now - (numPoints - 1 - i) * timeInterval;
      const timeStr = new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      data.push({
        time: timeStr,
        price: parseFloat(price.toFixed(2)),
        timestamp,
      });
    }
    // Force first and last to be exactly open and currentPrice
    if (data.length > 0) {
      data[0].price = parseFloat(open.toFixed(2));
      data[data.length - 1].price = parseFloat(currentPrice.toFixed(2));
    }
  } else {
    // For 1W, 1M, 1Y, we do a random walk backwards from currentPrice
    let lastPrice = currentPrice;
    
    // We walk backwards, so we'll unshift to keep chronological order
    for (let i = numPoints - 1; i >= 0; i--) {
      const timestamp = now - (numPoints - 1 - i) * timeInterval;
      const dateStr = new Date(timestamp).toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });

      if (i === numPoints - 1) {
        data.unshift({
          time: dateStr,
          price: parseFloat(currentPrice.toFixed(2)),
          timestamp,
        });
      } else {
        // Average daily volatility is around 1.5%
        const volatility = 0.015;
        // Check drift based on symbol (e.g. tech grows, index stable)
        // Make it slightly random but trend-guided
        const change = (random() - 0.48) * volatility; // slight upward bias on average
        const price = lastPrice * (1 - change);
        lastPrice = price;

        data.unshift({
          time: dateStr,
          price: parseFloat(price.toFixed(2)),
          timestamp,
        });
      }
    }
  }

  return data;
};
