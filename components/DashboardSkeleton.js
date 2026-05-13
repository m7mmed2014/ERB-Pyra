export default function DashboardSkeleton() {
  return (
    <div className="space-y-10 animate-pulse">
      {/* Stat cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="rounded-[2rem] bg-white border border-slate-100 p-7 shadow-card overflow-hidden relative"
          >
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-slate-100/60 to-transparent animate-[shimmer-fast_1.8s_infinite]" />
            <div className="w-12 h-12 rounded-2xl bg-slate-100 mb-5" />
            <div className="h-3 w-16 bg-slate-100 rounded-full mb-3" />
            <div className="h-9 w-12 bg-slate-100 rounded-xl" />
          </div>
        ))}
      </div>

      {/* Chart panels skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <div
            key={i}
            className="rounded-[2rem] bg-white border border-slate-100 p-8 shadow-card overflow-hidden relative"
          >
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-slate-100/60 to-transparent animate-[shimmer-fast_1.8s_infinite]" />
            <div className="h-3 w-32 bg-slate-100 rounded-full mb-6" />
            <div className="h-48 bg-slate-50 rounded-2xl" />
          </div>
        ))}
      </div>

      {/* Search skeleton */}
      <div className="h-16 bg-white border border-slate-200 rounded-2xl shadow-sm" />

      {/* Asset cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="rounded-[2rem] bg-white border border-slate-100 p-6 shadow-card overflow-hidden relative"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-slate-100/60 to-transparent animate-[shimmer-fast_1.8s_infinite]" />
            <div className="flex justify-between mb-5">
              <div className="h-3 w-20 bg-slate-100 rounded-full" />
              <div className="h-6 w-16 bg-slate-100 rounded-full" />
            </div>
            <div className="h-5 w-32 bg-slate-100 rounded-xl mb-3" />
            <div className="h-3 w-24 bg-slate-100 rounded-full mb-6" />
            <div className="space-y-2">
              <div className="h-3 w-full bg-slate-50 rounded-full" />
              <div className="h-3 w-3/4 bg-slate-50 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
