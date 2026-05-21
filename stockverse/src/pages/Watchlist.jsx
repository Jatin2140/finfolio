import { useEffect, useState } from "react";
import API from "../services/api";
import StockCard from "../components/ui/StockCard";
import StockSkeleton from "../components/ui/StockSkeleton";
import toast from "react-hot-toast";

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        // 1️⃣ Get watchlist symbols
        const { data } = await API.get("/api/watchlist");

        // 2️⃣ Fetch real stock data for each symbol
        const responses = await Promise.all(
          data.watchlist.map((symbol) =>
            API.get(`/api/stocks/${symbol}`)
          )
        );

        setWatchlist(responses.map((res) => res.data));
      } catch (err) {
        toast.error("Failed to load watchlist");
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlist();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-10">
          Your <span className="text-emerald-400">Watchlist</span>
        </h1>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <StockSkeleton key={i} />
            ))}
          </div>
        ) : watchlist.length === 0 ? (
          <p className="text-slate-400">
            No stocks in your watchlist yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {watchlist.map((stock) => (
              <StockCard key={stock.symbol} stock={stock} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Watchlist;
