import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <Link to="/" className="text-xl font-bold tracking-tight text-white flex items-center gap-2 mr-4">
          <span className="text-emerald-400">Fin</span>folio
        </Link>
        <Link
          to="/"
          className={`transition-colors ${
            isActive("/") ? "text-emerald-400 font-semibold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Markets
        </Link>
        <Link
          to="/watchlist"
          className={`transition-colors ${
            isActive("/watchlist") ? "text-emerald-400 font-semibold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Watchlist
        </Link>
        <Link
          to="/dashboard"
          className={`transition-colors ${
            isActive("/dashboard") ? "text-emerald-400 font-semibold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Portfolio
        </Link>
        <Link
          to="/transactions"
          className={`transition-colors ${
            isActive("/transactions") ? "text-emerald-400 font-semibold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Transactions
        </Link>
      </div>

      <div className="flex items-center gap-6">
        {user && (
          <div className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm flex items-center gap-2">
            <span className="text-slate-400">Cash:</span>
            <span className="text-emerald-400 font-semibold">
              ${(user.cashBalance ?? 0).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        )}

        <button
          onClick={logout}
          className="text-red-400 hover:text-red-300 text-sm font-medium transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
