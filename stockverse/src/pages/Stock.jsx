import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Stock = () => {
  const { symbol } = useParams();
  const { user, updateUserData } = useAuth();

  const [stock, setStock] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingWatchlist, setUpdatingWatchlist] = useState(false);

  // Timeframe & Chart states
  const [timeframe, setTimeframe] = useState("1D"); // 1D, 1W, 1M, 1Y
  const [candles, setCandles] = useState([]);
  const [candlesLoading, setCandlesLoading] = useState(true);

  // Trade Panel states
  const [quantity, setQuantity] = useState("");
  const [submittingTrade, setSubmittingTrade] = useState(false);

  // Company News states
  const [companyNews, setCompanyNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);

  /* ---------------- FETCH STOCK DETAILS ---------------- */
  useEffect(() => {
    const fetchStock = async () => {
      try {
        const { data } = await API.get(`/api/stocks/${symbol}`);
        setStock(data);
      } catch (err) {
        toast.error("Failed to load stock data");
      }
    };

    fetchStock();
  }, [symbol]);

  /* ---------------- FETCH WATCHLIST ---------------- */
  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const { data } = await API.get("/api/watchlist");
        setWatchlist(data.watchlist);
      } catch {
        toast.error("Failed to load watchlist");
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlist();
  }, []);

  /* ---------------- FETCH CANDLES FOR CHART ---------------- */
  useEffect(() => {
    const fetchCandles = async () => {
      setCandlesLoading(true);
      try {
        const { data } = await API.get(`/api/stocks/${symbol}/candles?timeframe=${timeframe}`);
        setCandles(data.candles);
      } catch (err) {
        console.error("Failed to fetch chart data");
      } finally {
        setCandlesLoading(false);
      }
    };

    fetchCandles();
  }, [symbol, timeframe]);

  /* ---------------- FETCH COMPANY NEWS ---------------- */
  useEffect(() => {
    const fetchNews = async () => {
      setNewsLoading(true);
      try {
        const { data } = await API.get(`/api/stocks/${symbol}/news`);
        setCompanyNews(data);
      } catch (err) {
        console.error("Failed to load company news");
      } finally {
        setNewsLoading(false);
      }
    };

    fetchNews();
  }, [symbol]);

  const isInWatchlist = watchlist.includes(symbol);

  /* ---------------- WATCHLIST TOGGLE ---------------- */
  const handleWatchlistToggle = async () => {
    try {
      setUpdatingWatchlist(true);

      if (isInWatchlist) {
        await API.delete(`/api/watchlist/${symbol}`);
        setWatchlist((prev) => prev.filter((s) => s !== symbol));
        toast.success("Removed from watchlist");
      } else {
        await API.post("/api/watchlist", { symbol });
        setWatchlist((prev) => [...prev, symbol]);
        toast.success("Added to watchlist");
      }
    } catch {
      toast.error("Watchlist update failed");
    } finally {
      setUpdatingWatchlist(false);
    }
  };

  /* ---------------- EXECUTE TRADE ---------------- */
  const handleTrade = async (type) => {
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      toast.error("Please enter a valid quantity of shares");
      return;
    }

    setSubmittingTrade(true);
    try {
      const { data } = await API.post("/api/portfolio/trade", {
        symbol,
        type,
        quantity: qty,
      });

      // Update global context with new cash balance and holdings
      updateUserData({
        cashBalance: data.cashBalance,
        holdings: data.holdings,
      });

      toast.success(data.message);
      setQuantity("");
    } catch (err) {
      const message = err.response?.data?.message || `${type} order failed`;
      toast.error(message);
    } finally {
      setSubmittingTrade(false);
    }
  };

  if (loading || !stock) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
          <span>Loading stock details...</span>
        </div>
      </div>
    );
  }

  // Get user's current holding for this symbol
  const userHolding = user?.holdings?.find((h) => h.symbol === symbol.toUpperCase());

  // Determine chart trend color (green for up, red for down)
  const isTrendUp = candles.length > 1 && candles[candles.length - 1].price >= candles[0].price;
  const strokeColor = isTrendUp ? "#10b981" : "#ef4444";
  const fillColor = isTrendUp ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)";

  const tradeQty = Number(quantity) || 0;
  const estimatedCost = tradeQty * stock.price;

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* LEFT 2 COLUMNS: INFO, CHART, NEWS */}
          <div className="lg:col-span-2">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-4">
                  <h1 className="text-5xl font-extrabold tracking-tight">{stock.symbol}</h1>
                  <button
                    onClick={handleWatchlistToggle}
                    disabled={updatingWatchlist}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      isInWatchlist
                        ? "bg-slate-900 border-yellow-500 text-yellow-500 hover:bg-slate-800"
                        : "bg-transparent border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {updatingWatchlist ? "..." : isInWatchlist ? "★ In Watchlist" : "☆ Add to Watchlist"}
                  </button>
                </div>
                <p className="text-slate-400 mt-2 text-sm">
                  Live market quotes powered by Finnhub
                </p>
              </div>

              {/* Price Details */}
              <div className="flex flex-col items-start sm:items-end">
                <span className="text-4xl font-bold tracking-tight">
                  ${stock.price.toFixed(2)}
                </span>
                <span
                  className={`text-sm font-bold mt-1 px-2.5 py-0.5 rounded-full ${
                    stock.change >= 0
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-red-500/10 text-red-400"
                  }`}
                >
                  {stock.change >= 0 ? "+" : ""}
                  {stock.change.toFixed(2)}%
                </span>
              </div>
            </div>

            {/* Key stats row */}
            <div className="grid grid-cols-4 gap-4 bg-slate-900/50 border border-slate-900 rounded-xl p-4 mb-8">
              <div>
                <span className="block text-xs text-slate-500">Open</span>
                <span className="font-semibold text-sm">${(stock.open || 0).toFixed(2)}</span>
              </div>
              <div>
                <span className="block text-xs text-slate-500">High</span>
                <span className="font-semibold text-sm text-emerald-400">${(stock.high || 0).toFixed(2)}</span>
              </div>
              <div>
                <span className="block text-xs text-slate-500">Low</span>
                <span className="font-semibold text-sm text-red-400">${(stock.low || 0).toFixed(2)}</span>
              </div>
              <div>
                <span className="block text-xs text-slate-500">Prev. Close</span>
                <span className="font-semibold text-sm text-slate-400">${(stock.previousClose || 0).toFixed(2)}</span>
              </div>
            </div>

            {/* Chart Container */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-12">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-slate-200">Price Trend</h3>
                
                {/* Timeframe selector buttons */}
                <div className="flex bg-slate-950 p-1 border border-slate-800 rounded-lg">
                  {["1D", "1W", "1M", "1Y"].map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                        timeframe === tf
                          ? "bg-emerald-400 text-slate-950 shadow-md"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart */}
              <div className="h-72 w-full">
                {candlesLoading ? (
                  <div className="h-full w-full flex items-center justify-center text-slate-500">
                    <div className="animate-pulse">Loading chart data...</div>
                  </div>
                ) : candles.length === 0 ? (
                  <div className="h-full w-full flex items-center justify-center text-slate-500">
                    No chart data available
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={candles} margin={{ left: -15, right: 10, top: 10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={strokeColor} stopOpacity={0.2}/>
                          <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="time" stroke="#475569" fontSize={11} tickLine={false} />
                      <YAxis stroke="#475569" fontSize={11} tickLine={false} domain={["auto", "auto"]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          borderColor: "#334155",
                          borderRadius: "8px",
                          color: "#fff",
                          fontSize: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke={strokeColor}
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorPrice)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Company News Feed */}
            <div>
              <h2 className="text-2xl font-bold mb-6">Company News</h2>
              
              {newsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="animate-pulse bg-slate-900 border border-slate-800 rounded-xl h-24"></div>
                  ))}
                </div>
              ) : companyNews.length === 0 ? (
                <p className="text-slate-400">No recent news available for {symbol}.</p>
              ) : (
                <div className="space-y-4">
                  {companyNews.map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex gap-4 hover:border-slate-700 transition group"
                    >
                      {item.image && (
                        <div className="h-16 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-950">
                          <img
                            src={item.image}
                            alt={item.headline}
                            className="w-full h-full object-cover"
                            onError={(e) => (e.target.style.display = "none")}
                          />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2 text-xs text-emerald-400 mb-1">
                          <span>{item.source}</span>
                          <span>&bull;</span>
                          <span>{new Date(item.datetime * 1000).toLocaleDateString()}</span>
                        </div>
                        <h4 className="font-semibold text-sm text-slate-100 group-hover:text-emerald-400 transition line-clamp-1">
                          {item.headline}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                          {item.summary}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: STICKY BUY/SELL PORTFOLIO PANEL */}
          <div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-6">
              <h3 className="text-xl font-bold mb-6 border-b border-slate-800 pb-4">
                Virtual Trading Panel
              </h3>

              {/* Cash Balance Display */}
              <div className="mb-6 bg-slate-950 rounded-xl p-4 border border-slate-800">
                <span className="block text-xs text-slate-400 uppercase tracking-wider mb-1">
                  Buying Power
                </span>
                <span className="text-2xl font-bold text-emerald-400">
                  ${(user?.cashBalance ?? 0).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>

              {/* Current Ownership Status */}
              <div className="mb-6 bg-slate-950/50 rounded-xl p-4 border border-slate-800 text-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">Your Position</span>
                  <span className={`font-semibold ${userHolding ? "text-emerald-400" : "text-slate-500"}`}>
                    {userHolding ? "HOLDING" : "NONE"}
                  </span>
                </div>
                {userHolding ? (
                  <div className="space-y-1 mt-3 border-t border-slate-900 pt-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Shares Owned:</span>
                      <span className="font-bold text-white">{userHolding.quantity}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Avg. Purchase Price:</span>
                      <span className="font-bold text-white">${userHolding.avgPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Total Investment:</span>
                      <span className="font-bold text-white">
                        ${(userHolding.quantity * userHolding.avgPrice).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 mt-2">
                    You do not own any shares of {stock.symbol} yet.
                  </p>
                )}
              </div>

              {/* Inputs */}
              <div className="mb-6">
                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-2 font-medium">
                  Number of Shares
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Enter quantity"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 placeholder-slate-700"
                  />
                  <span className="absolute right-4 top-3 text-slate-500 text-sm">
                    Shares
                  </span>
                </div>
              </div>

              {/* Pricing Breakdowns */}
              {tradeQty > 0 && (
                <div className="mb-8 space-y-2 bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Market Price:</span>
                    <span className="font-semibold">${stock.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-900 pt-2 text-sm font-semibold">
                    <span className="text-slate-300">Estimated Value:</span>
                    <span className="text-white">${estimatedCost.toFixed(2)}</span>
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleTrade("BUY")}
                  disabled={submittingTrade || !quantity}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3.5 px-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed text-center"
                >
                  {submittingTrade ? "Trading..." : "Buy"}
                </button>
                <button
                  onClick={() => handleTrade("SELL")}
                  disabled={submittingTrade || !quantity || !userHolding}
                  className="w-full bg-transparent border border-red-500/50 hover:bg-red-500 hover:text-slate-950 text-red-400 font-bold py-3.5 px-4 rounded-xl transition disabled:opacity-30 disabled:cursor-not-allowed text-center"
                >
                  {submittingTrade ? "Trading..." : "Sell"}
                </button>
              </div>

              {/* Error prevention reminder */}
              {quantity && typeOf(user?.cashBalance) === 'number' && user.cashBalance < estimatedCost && (
                <p className="text-xs text-red-400 mt-4 text-center font-medium">
                  ⚠️ Estimated value exceeds your current buying power.
                </p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// Simple helper to avoid type errors in render
const typeOf = (val) => typeof val;

export default Stock;
