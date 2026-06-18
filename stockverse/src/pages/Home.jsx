import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StockSkeleton from "../components/ui/StockSkeleton";
import StockCard from "../components/ui/StockCard";
import TopStocksCarousel from "../components/home/TopStocksCarousel";
import API from "../services/api";

// Curated symbols for home page
const MARKET_SYMBOLS = [
  "AAPL", "MSFT", "GOOGL", "AMZN", "META", "NFLX",
  "NVDA", "AMD", "INTC",
  "TSLA", "RIVN", "F",
  "JPM", "BAC", "GS", "V",
  "WMT", "COST", "DIS", "NKE",
  "UBER", "PYPL"
];

const Home = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true);
  const [stocks, setStocks] = useState([]);

  // Search autocomplete states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Market news states
  const [news, setNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);

  /* ---------------- FETCH INITIAL MARKET STOCKS ---------------- */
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

  /* ---------------- FETCH MARKET NEWS ---------------- */
  useEffect(() => {
    const fetchNews = async () => {
      try {
        const { data } = await API.get("/api/stocks/news/market");
        setNews(data);
      } catch (err) {
        console.error("Failed to load market news");
      } finally {
        setNewsLoading(false);
      }
    };

    fetchNews();
  }, []);

  /* ---------------- AUTOCOMPLETE SEARCH DEBOUNCE ---------------- */
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const { data } = await API.get(`/api/stocks/search?q=${searchQuery}`);
        setSearchResults(data);
      } catch (err) {
        console.error("Search failed");
      } finally {
        setSearchLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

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

  /* ---------------- FILTER LOCAL LIST ---------------- */
  let filteredStocks = stocks.filter((stock) =>
    stock.symbol.toLowerCase().includes(query.toLowerCase())
  );

  if (sortBy === "price") {
    filteredStocks = [...filteredStocks].sort((a, b) => b.price - a.price);
  }

  if (sortBy === "change") {
    filteredStocks = [...filteredStocks].sort((a, b) => b.change - a.change);
  }

  if (sortBy === "az") {
    filteredStocks = [...filteredStocks].sort((a, b) =>
      a.symbol.localeCompare(b.symbol)
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        {/* HEADER & GLOBAL SEARCH */}
        <div className="mb-14 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-7">
            <h1 className="text-5xl font-extrabold tracking-tight">
              Discover <span className="text-emerald-400">Stocks</span>
            </h1>
            <p className="text-slate-400 mt-3 max-w-xl">
              Live market data powered by Finnhub. Search any global ticker, view charts, and practice trading with a virtual portfolio.
            </p>
          </div>

          {/* Autocomplete Global Search Bar */}
          <div className="md:col-span-5 relative w-full">
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Global Stock Lookup
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search symbol (e.g. AAPL, NVDA, TSLA)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 focus:ring-2 focus:ring-emerald-400 focus:outline-none placeholder-slate-500"
              />
              {searchLoading && (
                <div className="absolute right-3 top-3.5 flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-400"></div>
                </div>
              )}
            </div>

            {/* Dropdown Suggestions */}
            {searchResults.length > 0 && (
              <div className="absolute z-50 left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-lg shadow-2xl max-h-80 overflow-y-auto divide-y divide-slate-800">
                {searchResults.map((item) => (
                  <div
                    key={item.symbol}
                    onClick={() => navigate(`/stock/${item.symbol}`)}
                    className="px-4 py-3 hover:bg-slate-800 cursor-pointer flex justify-between items-center transition"
                  >
                    <div>
                      <div className="font-bold text-white">{item.symbol}</div>
                      <div className="text-xs text-slate-400 truncate max-w-xs md:max-w-sm">
                        {item.description}
                      </div>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300">
                      {item.type || "Stock"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 🔥 TOP 5 CAROUSEL */}
        {!loading && top5Stocks.length > 0 && (
          <TopStocksCarousel stocks={top5Stocks} />
        )}

        {/* MARKET SECTIONS */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-20">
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

        {/* ALL CURATED STOCKS GRID */}
        <div className="mt-20 border-t border-slate-900 pt-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h2 className="text-3xl font-bold">Watch & Learn Curated List</h2>
            
            <div className="flex gap-4 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Filter this list..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm focus:ring-2 focus:ring-emerald-400 focus:outline-none"
              />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm focus:outline-none"
              >
                <option value="default">Sort by</option>
                <option value="price">Price</option>
                <option value="change">% Change</option>
                <option value="az">A–Z</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <StockSkeleton key={i} />
                ))
              : filteredStocks.map((stock) => (
                  <StockCard key={stock.symbol} stock={stock} />
                ))}
          </div>
        </div>

        {/* 📰 LIVE MARKET NEWS SECTION */}
        <div className="mt-28 border-t border-slate-900 pt-16">
          <h2 className="text-3xl font-bold mb-8">
            Live Market <span className="text-emerald-400">News</span>
          </h2>

          {newsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse bg-slate-900 rounded-xl h-60 border border-slate-800"></div>
              ))}
            </div>
          ) : news.length === 0 ? (
            <p className="text-slate-400">No market news available at the moment.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {news.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition flex flex-col group"
                >
                  {item.image && (
                    <div className="h-44 w-full overflow-hidden bg-slate-950">
                      <img
                        src={item.image}
                        alt={item.headline}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-emerald-400 mb-2">
                        <span>{item.source}</span>
                        <span>{new Date(item.datetime * 1000).toLocaleDateString()}</span>
                      </div>
                      <h3 className="font-semibold text-white group-hover:text-emerald-400 transition line-clamp-2 mb-2">
                        {item.headline}
                      </h3>
                      <p className="text-sm text-slate-400 line-clamp-3">
                        {item.summary}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 mt-4 flex items-center gap-1 group-hover:text-emerald-300 transition">
                      Read full article &rarr;
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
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
