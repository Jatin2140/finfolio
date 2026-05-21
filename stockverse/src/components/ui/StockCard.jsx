import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const StockCard = ({ stock }) => {
  const isPositive = stock.change >= 0;

  return (
    <motion.div
      whileHover={{ scale: 1.07 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link to={`/stock/${stock.symbol}`}>
        <div className="relative bg-slate-900 border border-slate-800 rounded-xl p-5 cursor-pointer overflow-hidden group">
          {/* Glow */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent" />
          </div>

          <div className="relative z-10">
            <div className="flex justify-between">
              <div>
                <h3 className="text-lg font-semibold">
                  {stock.symbol}
                </h3>
                <p className="text-sm text-slate-400">
                  {stock.name}
                </p>
              </div>

              <span
                className={`text-sm font-medium ${
                  isPositive
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {isPositive ? "+" : ""}
                {stock.change}%
              </span>
            </div>

            <p className="mt-4 text-2xl font-bold">
              ${stock.price}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default StockCard;
