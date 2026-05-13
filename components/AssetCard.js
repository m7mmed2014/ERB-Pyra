import { MapPin, Laptop, Box } from 'lucide-react';

export default function AssetCard({ asset }) {
  const isAssigned = asset.employee && asset.employee.length > 1;
  const status = asset.status || 'Unknown';

  const getStatusStyle = (s) => {
    if (s.includes('Active')) return 'bg-emerald-50 text-emerald-600 border-emerald-200';
    if (s.includes('Maintenance') || s.includes('Under')) return 'bg-orange-50 text-orange-600 border-orange-200';
    if (s.includes('Broken')) return 'bg-red-50 text-red-600 border-red-200';
    return 'bg-blue-50 text-blue-600 border-blue-200';
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center gap-4 mb-5">
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold ${
            isAssigned ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20' : 'bg-slate-100 text-slate-400'
          }`}
        >
          {isAssigned ? asset.employee.charAt(0).toUpperCase() : <Box size={22} />}
        </div>
        <div className="overflow-hidden">
          <h3 className="text-slate-900 font-black text-base leading-tight truncate">
            {isAssigned ? asset.employee : 'Stock Asset'}
          </h3>
          <p className="text-slate-400 text-xs flex items-center gap-1 mt-0.5 truncate">
            <MapPin size={11} className="text-orange-500 shrink-0" />
            {asset.location || 'Unknown'}
          </p>
        </div>
      </div>

      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-5 space-y-3 flex-1">
        <div>
          <p className="text-slate-400 text-[9px] uppercase font-black tracking-widest mb-1">Hardware Model</p>
          <div className="flex items-center gap-2">
            <Laptop size={13} className="text-slate-400 shrink-0" />
            <p className="text-slate-700 font-bold text-sm truncate">{asset.model || 'Generic Device'}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/60">
          {asset.ram && (
            <span className="bg-white border border-slate-200 text-slate-500 text-[10px] px-2 py-1 rounded-lg font-bold uppercase">
              {asset.ram}
            </span>
          )}
          {asset.cpu && (
            <span className="bg-white border border-slate-200 text-slate-500 text-[10px] px-2 py-1 rounded-lg font-bold uppercase">
              {asset.cpu}
            </span>
          )}
        </div>
      </div>

      <div className="flex justify-between items-center mt-auto">
        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase border ${getStatusStyle(status)}`}>
          {status}
        </span>
        <span className="text-slate-400 text-[10px] font-mono font-bold uppercase tracking-tighter">
          #{asset.code}
        </span>
      </div>
    </div>
  );
}
