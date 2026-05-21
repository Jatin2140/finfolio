import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Stock from "../pages/Stock";
import Watchlist from "../pages/Watchlist";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/stock/:symbol" element={<Stock />} />
      <Route path="/watchlist" element={<Watchlist />} />
    </Routes>
  );
};

export default AppRoutes;
