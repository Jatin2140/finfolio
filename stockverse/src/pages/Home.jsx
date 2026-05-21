import { useEffect, useState } from "react";
import StockSkeleton from "../components/ui/StockSkeleton";
import StockCard from "../components/ui/StockCard";
import TopStocksCarousel from "../components/home/TopStocksCarousel";
import API from "../services/api";

// Curated symbols for home page
const MARKET_SYMBOLS = [
  // Big Tech
  "AAPL","MSFT","GOOGL","AMZN","META","NFLX",

  // AI & Semiconductors
  "NVDA","AMD","INTC",

  // EV & Auto
  "TSLA","RIVN","F",

  // Finance
  "JPM","BAC","GS","V",

  // Consumer & Retail
  "WMT","COST","DIS","NKE",

  // Energy
  "XOM","CVX",

  // Others
  "UBER","PYPL",
];

const Home = () => {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true);
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const responses = await Promise.all(
          MARKET_SYMBOLS.map((symbol) =>
            API.get(`/api/stocks/${symbol}`)
          )
        );
        setStocks(responses.map((res) => res.data));
      } catch (err) {
        console.error("Failed to load market stocks");
      } finally {
        setLoading(false);
      }
    };

    fetchStocks();
  }, []);

  /* ---------------- TOP 5 CAROUSEL ---------------- */

  const top5Stocks = [...stocks]
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 5)
    .map((stock) => ({
      ...stock,
      trend: [
        { price: stock.price - 3 },
        { price: stock.price - 1 },
        { price: stock.price + stock.change / 2 },
        { price: stock.price },
      ],
    }));

  /* ---------------- MARKET SECTIONS ---------------- */

  const topGainers = [...stocks]
    .sort((a, b) => b.change - a.change)
    .slice(0, 4);

  const topLosers = [...stocks]
    .sort((a, b) => a.change - b.change)
    .slice(0, 4);

  const mostActive = [...stocks]
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 4);

  /* ---------------- SEARCH & SORT ---------------- */

  let filteredStocks = stocks.filter((stock) =>
    stock.symbol.toLowerCase().includes(query.toLowerCase())
  );

  if (sortBy === "price") {
    filteredStocks = [...filteredStocks].sort(
      (a, b) => b.price - a.price
    );
  }

  if (sortBy === "change") {
    filteredStocks = [...filteredStocks].sort(
      (a, b) => b.change - a.change
    );
  }

  if (sortBy === "az") {
    filteredStocks = [...filteredStocks].sort((a, b) =>
      a.symbol.localeCompare(b.symbol)
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="mb-14">
          <h1 className="text-5xl font-extrabold tracking-tight">
            Discover <span className="text-emerald-400">Stocks</span>
          </h1>
          <p className="text-slate-400 mt-3 max-w-xl">
            Live market data powered by Finnhub
          </p>

          {/* Controls */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Search stocks..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full max-w-md px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 focus:ring-2 focus:ring-emerald-400"
            />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 rounded-lg bg-slate-900 border border-slate-800"
            >
              <option value="default">Sort by</option>
              <option value="price">Price</option>
              <option value="change">% Change</option>
              <option value="az">A–Z</option>
            </select>
          </div>
        </div>

        {/* 🔥 TOP 5 CAROUSEL */}
        {!loading && top5Stocks.length > 0 && (
          <TopStocksCarousel stocks={top5Stocks} />
        )}

        {/* MARKET SECTIONS */}
        {loading ? (
          <div className="grid grid-cols-4 gap-8 mb-20">
            {Array.from({ length: 4 }).map((_, i) => (
              <StockSkeleton key={i} />
            ))}
          </div>
        ) : (
          <>
            <Section title="📈 Top Gainers">
              {topGainers.map((stock) => (
                <StockCard key={stock.symbol} stock={stock} />
              ))}
            </Section>

            <Section title="📉 Top Losers">
              {topLosers.map((stock) => (
                <StockCard key={stock.symbol} stock={stock} />
              ))}
            </Section>

            <Section title="⚡ Most Active">
              {mostActive.map((stock) => (
                <StockCard key={stock.symbol} stock={stock} />
              ))}
            </Section>
          </>
        )}

        {/* ALL STOCKS */}
        <h2 className="text-3xl font-bold mt-20 mb-8">
          All Stocks
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {loading
            ? Array.from({ length: MARKET_SYMBOLS.length }).map((_, i) => (
                <StockSkeleton key={i} />
              ))
            : filteredStocks.map((stock) => (
                <StockCard key={stock.symbol} stock={stock} />
              ))}
        </div>
      </div>
    </div>
  );
};

/* ---------------- REUSABLE SECTION ---------------- */

const Section = ({ title, children }) => (
  <div className="mb-16">
    <h2 className="text-3xl font-bold mb-6">{title}</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
      {children}
    </div>
  </div>
);

export default Home;
