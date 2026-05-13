import { useState, useMemo, useCallback } from 'react';
import { Search, X, FilterX, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDebounce } from '@/hooks/useDebounce';

/* ------------------------------------------------------------------ */
/* Empty State                                                           */
/* ------------------------------------------------------------------ */
function EmptyState({ onClear }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 text-center"
    >
      {/* SVG Illustration */}
      <svg
        width="160"
        height="120"
        viewBox="0 0 160 120"
        fill="none"
        className="mb-8 opacity-80"
      >
        <ellipse cx="80" cy="108" rx="52" ry="8" fill="#f1f5f9" />
        <rect x="30" y="20" width="100" height="74" rx="12" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
        <rect x="44" y="36" width="40" height="6" rx="3" fill="#e2e8f0" />
        <rect x="44" y="48" width="60" height="5" rx="2.5" fill="#f1f5f9" />
        <rect x="44" y="59" width="50" height="5" rx="2.5" fill="#f1f5f9" />
        <rect x="44" y="70" width="35" height="5" rx="2.5" fill="#f1f5f9" />
        {/* Magnifier */}
        <circle cx="112" cy="38" r="16" fill="white" stroke="#e2e8f0" strokeWidth="2.5" />
        <circle cx="112" cy="38" r="9" stroke="#cbd5e1" strokeWidth="2" />
        <line x1="123" y1="49" x2="132" y2="58" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
        {/* X mark inside magnifier */}
        <line x1="109" y1="35" x2="115" y2="41" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
        <line x1="115" y1="35" x2="109" y2="41" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
      </svg>

      <h3 className="text-xl font-black text-slate-800 tracking-tight mb-2">No Assets Found</h3>
      <p className="text-sm text-slate-400 font-medium mb-8 max-w-xs">
        Your search didn't match any assets. Try different keywords or clear the filters.
      </p>
      <button
        onClick={onClear}
        className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-orange-500/25 hover:bg-orange-700 hover:-translate-y-0.5 transition-all active:scale-95"
      >
        <FilterX size={14} /> Clear All Filters
      </button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Multi-Select Dropdown                                                */
/* ------------------------------------------------------------------ */
function MultiSelectDropdown({ label, options, selected, onChange }) {
  const [open, setOpen] = useState(false);

  const toggle = (val) => {
    onChange(
      selected.includes(val) ? selected.filter((s) => s !== val) : [...selected, val]
    );
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black border transition-all ${
          selected.length > 0
            ? 'bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-500/20'
            : 'bg-white text-slate-600 border-slate-200 hover:border-orange-300'
        }`}
      >
        <SlidersHorizontal size={12} />
        {label}
        {selected.length > 0 && (
          <span className="bg-white/20 rounded-full px-1.5 py-0.5 text-[10px]">{selected.length}</span>
        )}
        <ChevronDown
          size={12}
          className={`transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 mt-2 z-50 bg-white border border-slate-100 rounded-2xl shadow-2xl p-2 min-w-[180px] max-h-64 overflow-y-auto"
            >
              {options.length === 0 ? (
                <p className="text-xs text-slate-400 px-3 py-3 font-medium">No options available</p>
              ) : (
                options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => toggle(opt)}
                    className={`w-full flex items-center justify-between text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      selected.includes(opt)
                        ? 'bg-orange-50 text-orange-700'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                    {selected.includes(opt) && (
                      <span className="w-4 h-4 bg-orange-600 rounded-full flex items-center justify-center text-white text-[8px]">✓</span>
                    )}
                  </button>
                ))
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main SmartSearch Component                                           */
/* ------------------------------------------------------------------ */
export default function SmartSearch({ assets, onFilter }) {
  const [query, setQuery] = useState('');
  const [statusFilters, setStatusFilters] = useState([]);
  const [locationFilters, setLocationFilters] = useState([]);

  const debouncedQuery = useDebounce(query, 500);

  // Derive unique filter options from actual data
  const statusOptions = useMemo(
    () => [...new Set(assets.map((a) => a.status).filter(Boolean))].sort(),
    [assets]
  );
  const locationOptions = useMemo(
    () => [...new Set(assets.map((a) => a.location).filter(Boolean))].sort(),
    [assets]
  );

  const hasActiveFilters = debouncedQuery || statusFilters.length > 0 || locationFilters.length > 0;

  const clearAll = useCallback(() => {
    setQuery('');
    setStatusFilters([]);
    setLocationFilters([]);
  }, []);

  // Filter logic (client-side)
  const filteredAssets = useMemo(() => {
    const term = debouncedQuery.toLowerCase();
    return assets.filter((a) => {
      const matchesSearch =
        !term ||
        (a.code || '').toLowerCase().includes(term) ||
        (a.employee || '').toLowerCase().includes(term) ||
        (a.model || '').toLowerCase().includes(term) ||
        (a.location || '').toLowerCase().includes(term) ||
        (a.mac || '').toLowerCase().includes(term);

      const matchesStatus =
        statusFilters.length === 0 ||
        statusFilters.some((s) => (a.status || '').toLowerCase().includes(s.toLowerCase()));

      const matchesLocation =
        locationFilters.length === 0 ||
        locationFilters.some((l) => (a.location || '').toLowerCase().includes(l.toLowerCase()));

      return matchesSearch && matchesStatus && matchesLocation;
    });
  }, [assets, debouncedQuery, statusFilters, locationFilters]);

  // Bubble filtered results up to parent
  // Using a callback ref pattern to avoid infinite loops
  const stableFilter = useMemo(() => filteredAssets, [filteredAssets]);
  useMemo(() => {
    onFilter(stableFilter);
  }, [stableFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeFilterCount = statusFilters.length + locationFilters.length;

  return (
    <div className="space-y-3">
      {/* Search bar */}
      <div className="flex gap-3 flex-col sm:flex-row">
        {/* Text input */}
        <div className="flex-1 bg-white border border-slate-200 rounded-2xl flex items-center shadow-sm focus-within:border-orange-400 focus-within:shadow-neon transition-all group">
          <Search
            className="ml-6 text-slate-300 group-focus-within:text-orange-500 transition-colors shrink-0"
            size={18}
          />
          <input
            type="text"
            id="smart-search-input"
            value={query}
            placeholder="Search by code, employee, model, location, MAC..."
            className="w-full bg-transparent border-none rounded-2xl py-5 pl-4 pr-4 text-slate-800 placeholder:text-slate-400 font-medium text-sm focus:ring-0 outline-none"
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="mr-4 text-slate-300 hover:text-slate-500 transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filter dropdowns */}
        <div className="flex items-center gap-2 flex-wrap">
          <MultiSelectDropdown
            label="Status"
            options={statusOptions}
            selected={statusFilters}
            onChange={setStatusFilters}
          />
          <MultiSelectDropdown
            label="Location"
            options={locationOptions}
            selected={locationFilters}
            onChange={setLocationFilters}
          />
          {hasActiveFilters && (
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-red-50 text-red-600 border border-red-100 rounded-2xl text-xs font-black transition-all hover:bg-red-100"
            >
              <FilterX size={12} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Active filter pills */}
      <AnimatePresence>
        {(statusFilters.length > 0 || locationFilters.length > 0) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2 overflow-hidden"
          >
            {statusFilters.map((f) => (
              <span
                key={f}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 border border-orange-100 rounded-full text-[11px] font-black"
              >
                {f}
                <button onClick={() => setStatusFilters(statusFilters.filter((s) => s !== f))}>
                  <X size={10} />
                </button>
              </span>
            ))}
            {locationFilters.map((f) => (
              <span
                key={f}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full text-[11px] font-black"
              >
                {f}
                <button onClick={() => setLocationFilters(locationFilters.filter((l) => l !== f))}>
                  <X size={10} />
                </button>
              </span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result count */}
      {hasActiveFilters && (
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
          Showing <span className="text-orange-600 font-black">{filteredAssets.length}</span> of{' '}
          {assets.length} assets
          {activeFilterCount > 0 && (
            <span className="text-slate-400"> · {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} active</span>
          )}
        </p>
      )}

      {/* Empty state */}
      {hasActiveFilters && filteredAssets.length === 0 && (
        <EmptyState onClear={clearAll} />
      )}
    </div>
  );
}
