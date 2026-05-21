const StockSkeleton = () => {
  return (
    <div className="animate-pulse bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="h-4 w-20 bg-slate-800 rounded mb-2"></div>
      <div className="h-3 w-32 bg-slate-800 rounded mb-6"></div>
      <div className="h-6 w-24 bg-slate-800 rounded"></div>
    </div>
  );
};

export default StockSkeleton;
