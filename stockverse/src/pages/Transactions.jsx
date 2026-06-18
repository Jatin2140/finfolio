import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import toast from "react-hot-toast";

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const { data } = await API.get("/api/portfolio/transactions");
        setTransactions(data.transactions);
      } catch (err) {
        toast.error("Failed to load transaction history");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-10">
          Transaction <span className="text-emerald-400">History</span>
        </h1>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse bg-slate-950 h-14 rounded-xl border border-slate-800"></div>
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 mb-4">You haven't made any transactions yet.</p>
              <Link
                to="/"
                className="inline-block bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold px-5 py-2.5 rounded-lg transition text-sm"
              >
                Find Stocks to Trade
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-800">
                    <th className="pb-3 font-semibold">Date & Time</th>
                    <th className="pb-3 font-semibold">Asset</th>
                    <th className="pb-3 font-semibold">Action</th>
                    <th className="pb-3 font-semibold text-right">Shares</th>
                    <th className="pb-3 font-semibold text-right">Price</th>
                    <th className="pb-3 font-semibold text-right">Total Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {transactions.map((tx) => {
                    const totalValue = tx.price * tx.quantity;
                    const isBuy = tx.type === "BUY";
                    return (
                      <tr key={tx._id} className="hover:bg-slate-800/20 transition">
                        <td className="py-4 text-slate-400">
                          {new Date(tx.date).toLocaleString()}
                        </td>
                        <td className="py-4 font-bold text-white">
                          <Link to={`/stock/${tx.symbol}`} className="hover:text-emerald-400">
                            {tx.symbol}
                          </Link>
                        </td>
                        <td className="py-4">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-bold ${
                              isBuy
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-red-500/10 text-red-400 border border-red-500/20"
                            }`}
                          >
                            {tx.type}
                          </span>
                        </td>
                        <td className="py-4 text-right font-medium text-slate-200">
                          {tx.quantity}
                        </td>
                        <td className="py-4 text-right text-slate-300">
                          ${tx.price.toFixed(2)}
                        </td>
                        <td className="py-4 text-right font-semibold text-white">
                          ${totalValue.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transactions;
