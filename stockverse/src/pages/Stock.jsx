import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import toast from "react-hot-toast";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Stock = () => {
  const { symbol } = useParams();

  const [stock, setStock] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // 🔹 Temporary mock chart (we’ll replace later)
  const priceTrend = [
    { time: "10:00", price: 120 },
    { time: "11:00", price: 125 },
    { time: "12:00", price: 123 },
    { time: "13:00", price: 130 },
    { time: "14:00", price: 128 },
  ];

  /* ---------------- FETCH STOCK (REAL) ---------------- */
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

  const isInWatchlist = watchlist.includes(symbol);

  /* ---------------- WATCHLIST TOGGLE ---------------- */
  const handleWatchlistToggle = async () => {
    try {
      setUpdating(true);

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
      setUpdating(false);
    }
  };

  /* ---------------- LOADING ---------------- */
  if (loading || !stock) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Loading stock...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-5xl font-bold">{stock.symbol}</h1>
          <p className="text-slate-400 mt-2">
            Live market data powered by Finnhub
          </p>
        </div>

        {/* Price */}
        <div className="mb-6 flex items-center gap-6">
          <span className="text-4xl font-semibold">
            ${stock.price.toFixed(2)}
          </span>

          <span
            className={`text-lg font-semibold ${
              stock.change >= 0
                ? "text-emerald-400"
                : "text-red-400"
            }`}
          >
            {stock.change >= 0 ? "+" : ""}
            {stock.change.toFixed(2)}%
          </span>
        </div>

        {/* Chart */}
        <div className="bg-slate-900 p-6 rounded-xl mb-8 border border-slate-800">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={priceTrend}>
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#34d399"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Watchlist Button */}
        <button
          onClick={handleWatchlistToggle}
          disabled={updating}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            isInWatchlist
              ? "bg-red-500 hover:bg-red-400 text-black"
              : "bg-emerald-400 hover:bg-emerald-300 text-black"
          }`}
        >
          {updating
            ? "Updating..."
            : isInWatchlist
            ? "❌ Remove from Watchlist"
            : "⭐ Add to Watchlist"}
        </button>
      </div>
    </div>
  );
};

export default Stock;
