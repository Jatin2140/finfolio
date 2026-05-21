import {
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

const TopStocksCarousel = ({ stocks }) => {
  return (
    <div className="mb-16">
      <h2 className="text-3xl font-bold mb-6">
        🔥 Top Movers Today
      </h2>

      <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
        {stocks.map((stock) => (
          <div
            key={stock.symbol}
            className="min-w-[260px] bg-slate-900 border border-slate-800 rounded-xl p-5 hover:scale-105 transition"
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-semibold">
                {stock.symbol}
              </h3>
              <span
                className={`text-sm font-medium ${
                  stock.change >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {stock.change >= 0 ? "+" : ""}
                {stock.change}%
              </span>
            </div>

            {/* Price */}
            <p className="text-2xl font-bold mb-4">
              ${stock.price}
            </p>

            {/* Mini Chart */}
            <div className="h-20">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stock.trend}>
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke={
                      stock.change >= 0
                        ? "#34d399"
                        : "#f87171"
                    }
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopStocksCarousel;
