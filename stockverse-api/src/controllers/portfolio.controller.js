import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import { getStockQuote } from "../services/finnhub.service.js";

// Execute Buy or Sell order
export const executeTrade = async (req, res) => {
  try {
    const { symbol, type, quantity } = req.body;
    const qty = Number(quantity);

    if (!symbol || !type || !qty || qty <= 0) {
      return res.status(400).json({ message: "Invalid trade parameters" });
    }

    if (type !== "BUY" && type !== "SELL") {
      return res.status(400).json({ message: "Type must be BUY or SELL" });
    }

    const ticker = symbol.toUpperCase();
    const user = await User.findById(req.user._id);

    // Fetch live quote to get current market price
    let quote;
    try {
      quote = await getStockQuote(ticker);
    } catch (err) {
      return res.status(400).json({ message: `Could not fetch live price for ${ticker}` });
    }

    const executionPrice = quote.price;
    if (!executionPrice) {
      return res.status(400).json({ message: `Unable to get a valid price for ${ticker}` });
    }

    const totalValue = executionPrice * qty;

    if (type === "BUY") {
      if (user.cashBalance < totalValue) {
        return res.status(400).json({
          message: `Insufficient funds. Cost: $${totalValue.toFixed(2)}, Balance: $${user.cashBalance.toFixed(2)}`,
        });
      }

      // Deduct cash balance
      user.cashBalance -= totalValue;

      // Update holdings
      const holdingIndex = user.holdings.findIndex((h) => h.symbol === ticker);
      if (holdingIndex >= 0) {
        const existing = user.holdings[holdingIndex];
        const newQty = existing.quantity + qty;
        const newAvg = (existing.quantity * existing.avgPrice + totalValue) / newQty;

        user.holdings[holdingIndex].quantity = newQty;
        user.holdings[holdingIndex].avgPrice = newAvg;
      } else {
        user.holdings.push({
          symbol: ticker,
          quantity: qty,
          avgPrice: executionPrice,
        });
      }
    } else {
      // SELL trade
      const holdingIndex = user.holdings.findIndex((h) => h.symbol === ticker);
      if (holdingIndex < 0 || user.holdings[holdingIndex].quantity < qty) {
        const currentQty = holdingIndex >= 0 ? user.holdings[holdingIndex].quantity : 0;
        return res.status(400).json({
          message: `Insufficient shares to sell. Attempted to sell: ${qty}, Owned: ${currentQty}`,
        });
      }

      // Add cash balance
      user.cashBalance += totalValue;

      // Update holdings
      user.holdings[holdingIndex].quantity -= qty;
      if (user.holdings[holdingIndex].quantity <= 0.000001) {
        // Remove holding if empty
        user.holdings.splice(holdingIndex, 1);
      }
    }

    await user.save();

    // Create transaction log
    const transaction = await Transaction.create({
      user: user._id,
      symbol: ticker,
      type,
      quantity: qty,
      price: executionPrice,
      date: new Date(),
    });

    res.status(200).json({
      message: `${type} order executed successfully for ${qty} shares of ${ticker}!`,
      cashBalance: user.cashBalance,
      holdings: user.holdings,
      transaction,
    });
  } catch (error) {
    console.error("Trade execution error:", error.message);
    res.status(500).json({ message: "Trade execution failed due to server error" });
  }
};

// Get holdings with live valuations
export const getHoldings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Resolve live prices for each holding
    const detailedHoldings = await Promise.all(
      user.holdings.map(async (holding) => {
        try {
          const quote = await getStockQuote(holding.symbol);
          const currentPrice = quote.price;
          const totalCost = holding.quantity * holding.avgPrice;
          const currentValue = holding.quantity * currentPrice;
          const pnl = currentValue - totalCost;
          const pnlPercent = totalCost > 0 ? (pnl / totalCost) * 100 : 0;

          return {
            symbol: holding.symbol,
            quantity: holding.quantity,
            avgPrice: holding.avgPrice,
            currentPrice,
            totalCost,
            currentValue,
            pnl,
            pnlPercent,
            change: quote.change,
          };
        } catch (err) {
          // Fallback if price fetch fails
          return {
            symbol: holding.symbol,
            quantity: holding.quantity,
            avgPrice: holding.avgPrice,
            currentPrice: holding.avgPrice,
            totalCost: holding.quantity * holding.avgPrice,
            currentValue: holding.quantity * holding.avgPrice,
            pnl: 0,
            pnlPercent: 0,
            change: 0,
            error: true,
          };
        }
      })
    );

    res.status(200).json({
      cashBalance: user.cashBalance,
      holdings: detailedHoldings,
    });
  } catch (error) {
    console.error("Fetch holdings error:", error.message);
    res.status(500).json({ message: "Failed to fetch portfolio holdings" });
  }
};

// Get transaction history
export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id }).sort({
      date: -1,
    });

    res.status(200).json({
      transactions,
    });
  } catch (error) {
    console.error("Fetch transactions error:", error.message);
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
};
