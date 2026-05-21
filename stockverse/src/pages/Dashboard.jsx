import { useEffect, useState } from "react";
import API from "../services/api";
import StatCard from "../components/ui/StatCard";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const Dashboard = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const { data } = await API.get("/api/watchlist");

        const responses = await Promise.all(
          data.watchlist.map((symbol) =>
            API.get(`/api/stocks/${symbol}`)
          )
        );

        setStocks(responses.map((res) => res.data));
      } catch (err) {
        console.error("Dashboard load failed");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
        Loading dashboard...
      </div>
    );
  }

  const gainers = stocks.filter((s) => s.change > 0).length;
  const losers = stocks.filter((s) => s.change < 0).length;

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-10">
          Dashboard <span className="text-emerald-400">Overview</span>
        </h1>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          <StatCard title="Total Watchlist" value={stocks.length} accent="text-white" />
          <StatCard title="Gainers" value={gainers} accent="text-emerald-400" />
          <StatCard title="Losers" value={losers} accent="text-red-400" />
          <StatCard
            title="Market Mood"
            value={gainers >= losers ? "Bullish 📈" : "Bearish 📉"}
            accent="text-yellow-400"
          />
        </div>

        {/* CHARTS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Prices</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stocks}>
                <XAxis dataKey="symbol" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#34d399"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Gain / Loss</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stocks}>
                <XAxis dataKey="symbol" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="change" fill="#60a5fa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
