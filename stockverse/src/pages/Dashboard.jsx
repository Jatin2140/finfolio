import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import StatCard from "../components/ui/StatCard";
import StockCard from "../components/ui/StockCard";
import StockSkeleton from "../components/ui/StockSkeleton";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const Dashboard = () => {
  const { user } = useAuth();
  
  // Watchlist states
  const [watchlistStocks, setWatchlistStocks] = useState([]);
  const [watchlistLoading, setWatchlistLoading] = useState(true);

  // Holdings states
  const [holdingsData, setHoldingsData] = useState({ cashBalance: 100000, holdings: [] });
  const [holdingsLoading, setHoldingsLoading] = useState(true);

  /* ---------------- FETCH HOLDINGS ---------------- */
  const fetchHoldings = async () => {
    try {
      const { data } = await API.get("/api/portfolio/holdings");
      setHoldingsData(data);
    } catch (err) {
      toast.error("Failed to load portfolio holdings");
    } finally {
      setHoldingsLoading(false);
    }
  };

  /* ---------------- FETCH WATCHLIST ---------------- */
  const fetchWatchlist = async () => {
    try {
      const { data } = await API.get("/api/watchlist");
      if (data.watchlist.length > 0) {
        const responses = await Promise.all(
          data.watchlist.map((symbol) => API.get(`/api/stocks/${symbol}`))
        );
        setWatchlistStocks(responses.map((res) => res.data));
      } else {
        setWatchlistStocks([]);
      }
    } catch (err) {
      toast.error("Failed to load watchlist details");
    } finally {
      setWatchlistLoading(false);
    }
  };

  useEffect(() => {
    fetchHoldings();
    fetchWatchlist();
  }, []);

  const { cashBalance, holdings } = holdingsData;

  // Calculators
  const totalHoldingsValue = holdings.reduce((sum, h) => sum + h.currentValue, 0);
  const totalCostBasis = holdings.reduce((sum, h) => sum + h.totalCost, 0);
  const totalPortfolioValue = cashBalance + totalHoldingsValue;
  const netPnL = totalHoldingsValue - totalCostBasis;
  const netPnLPercent = totalCostBasis > 0 ? (netPnL / totalCostBasis) * 100 : 0;

  // Format currency helper
  const fmt = (val) =>
    val.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-10">
          Portfolio <span className="text-emerald-400">Dashboard</span>
        </h1>

        {/* KPI CARDS */}
        {holdingsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-12 animate-pulse">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-slate-900 h-28 border border-slate-800 rounded-xl"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            <StatCard
              title="Net Portfolio Value"
              value={`$${fmt(totalPortfolioValue)}`}
              accent="text-white font-extrabold"
            />
            <StatCard
              title="Buying Power (Cash)"
              value={`$${fmt(cashBalance)}`}
              accent="text-emerald-400"
            />
            <StatCard
              title="Holdings Value"
              value={`$${fmt(totalHoldingsValue)}`}
              accent="text-blue-400"
            />
            <StatCard
              title="Total returns"
              value={`${netPnL >= 0 ? "+" : ""}$${fmt(netPnL)} (${netPnL >= 0 ? "+" : ""}${netPnLPercent.toFixed(2)}%)`}
              accent={netPnL >= 0 ? "text-emerald-400" : "text-red-400"}
            />
          </div>
        )}

        {/* MAIN BODY: HOLDINGS TABLE & ALLOCATION */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-16">
          
          {/* Holdings List (Left 2 Columns) */}
          <div className="lg:col-span-2">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-6 text-slate-200">Current Holdings</h2>

              {holdingsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="animate-pulse bg-slate-950 h-16 rounded-xl border border-slate-800"></div>
                  ))}
                </div>
              ) : holdings.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-slate-500 mb-4">You don't own any assets yet.</p>
                  <Link
                    to="/"
                    className="inline-block bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold px-5 py-2.5 rounded-lg transition text-sm"
                  >
                    Go trade stocks
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead>
                      <tr className="text-slate-500 border-b border-slate-800">
                        <th className="pb-3 font-semibold">Asset</th>
                        <th className="pb-3 font-semibold text-right">Shares</th>
                        <th className="pb-3 font-semibold text-right">Avg Price</th>
                        <th className="pb-3 font-semibold text-right">Live Price</th>
                        <th className="pb-3 font-semibold text-right">Total Value</th>
                        <th className="pb-3 font-semibold text-right">Returns</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {holdings.map((h) => (
                        <tr key={h.symbol} className="hover:bg-slate-800/20 transition">
                          <td className="py-4 font-bold">
                            <Link to={`/stock/${h.symbol}`} className="hover:text-emerald-400">
                              {h.symbol}
                            </Link>
                          </td>
                          <td className="py-4 text-right font-medium text-slate-200">
                            {h.quantity}
                          </td>
                          <td className="py-4 text-right text-slate-400">
                            ${h.avgPrice.toFixed(2)}
                          </td>
                          <td className="py-4 text-right text-slate-200">
                            ${h.currentPrice.toFixed(2)}
                          </td>
                          <td className="py-4 text-right font-semibold text-white">
                            ${fmt(h.currentValue)}
                          </td>
                          <td
                            className={`py-4 text-right font-bold ${
                              h.pnl >= 0 ? "text-emerald-400" : "text-red-400"
                            }`}
                          >
                            {h.pnl >= 0 ? "+" : ""}${fmt(h.pnl)}
                            <span className="block text-[10px] font-medium opacity-85">
                              {h.pnl >= 0 ? "+" : ""}{h.pnlPercent.toFixed(2)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Asset Allocation Breakdown (Right 1 Column) */}
          <div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-full flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold mb-6 text-slate-200">Portfolio Mix</h2>
                {holdingsLoading ? (
                  <div className="animate-pulse bg-slate-950 h-56 rounded-xl border border-slate-800"></div>
                ) : holdings.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-sm">
                    No investments to display allocation.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Cash Allocation row */}
                    <div>
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>USD Cash</span>
                        <span>{((cashBalance / totalPortfolioValue) * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-2">
                        <div
                          className="bg-emerald-400 h-2 rounded-full"
                          style={{ width: `${(cashBalance / totalPortfolioValue) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Stock Allocation rows */}
                    {holdings
                      .sort((a, b) => b.currentValue - a.currentValue)
                      .slice(0, 5)
                      .map((h) => {
                        const pct = (h.currentValue / totalPortfolioValue) * 100;
                        return (
                          <div key={h.symbol}>
                            <div className="flex justify-between text-xs text-slate-400 mb-1">
                              <span>{h.symbol}</span>
                              <span>{pct.toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-slate-950 rounded-full h-2">
                              <div
                                className="bg-blue-400 h-2 rounded-full"
                                style={{ width: `${pct}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              <div className="mt-8 pt-4 border-t border-slate-800 text-xs text-slate-500 flex justify-between">
                <span>Invested: {((totalHoldingsValue / totalPortfolioValue) * 100).toFixed(1)}%</span>
                <span>Uninvested: {((cashBalance / totalPortfolioValue) * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>

        </div>

        {/* WATCHLIST SECTION */}
        <div>
          <h2 className="text-2xl font-bold mb-6 text-slate-200">Active Watchlist</h2>
          
          {watchlistLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <StockSkeleton key={i} />
              ))}
            </div>
          ) : watchlistStocks.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-slate-500 text-sm">
              Your watchlist is empty. Add stocks from the market page to track them here.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {watchlistStocks.map((stock) => (
                <StockCard key={stock.symbol} stock={stock} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
