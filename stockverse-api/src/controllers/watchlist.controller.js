import User from "../models/User.js";

// ================= GET WATCHLIST =================
export const getWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    res.status(200).json({
      watchlist: user.watchlist,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ================= ADD TO WATCHLIST =================
export const addToWatchlist = async (req, res) => {
  try {
    const { symbol } = req.body;

    if (!symbol) {
      return res.status(400).json({
        message: "Stock symbol is required",
      });
    }

    const user = await User.findById(req.user._id);

    if (user.watchlist.includes(symbol)) {
      return res.status(400).json({
        message: "Stock already in watchlist",
      });
    }

    user.watchlist.push(symbol);
    await user.save();

    res.status(200).json({
      message: "Stock added to watchlist",
      watchlist: user.watchlist,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ================= REMOVE FROM WATCHLIST =================
export const removeFromWatchlist = async (req, res) => {
  try {
    const { symbol } = req.params;

    const user = await User.findById(req.user._id);

    user.watchlist = user.watchlist.filter(
      (item) => item !== symbol
    );

    await user.save();

    res.status(200).json({
      message: "Stock removed from watchlist",
      watchlist: user.watchlist,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
