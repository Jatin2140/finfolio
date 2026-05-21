import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { logout } = useAuth();

  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex gap-6">
      <Link to="/" className="text-white font-semibold">Home</Link>
      <Link to="/watchlist" className="text-white">Watchlist</Link>
      <Link to="/dashboard" className="text-white">Dashboard</Link>

      <button
        onClick={logout}
        className="ml-auto text-red-400 hover:text-red-300"
      >
        Logout
      </button>
    </nav>
  );
};

export default Navbar;
