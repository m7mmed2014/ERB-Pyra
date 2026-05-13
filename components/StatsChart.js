import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts';
import { motion } from 'framer-motion';

const STATUS_COLORS = {
  Active: '#10b981',
  Stock: '#3b82f6',
  Maintenance: '#ea580c',
  'Under Maintenance': '#f97316',
  Broken: '#ef4444',
};

const BAR_PALETTE = ['#ea580c', '#f97316', '#fb923c', '#3b82f6', '#8b5cf6', '#10b981', '#14b8a6', '#ec4899'];

const panelClass =
  'bg-white/70 backdrop-blur-md border border-white/60 rounded-[2rem] shadow-xl p-8 overflow-hidden relative';

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
};

/* Custom Tooltip */
const GlassTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/90 backdrop-blur border border-slate-100 rounded-2xl px-4 py-3 shadow-2xl text-xs font-bold">
      {label && <p className="text-slate-500 mb-1">{label}</p>}
      <p className="text-orange-600 text-lg font-black">{payload[0].value}</p>
    </div>
  );
};

export default function StatsChart({ assets }) {
  /* --- Data: Assets by Location (trimmed) --- */
  const byLocation = Object.entries(
    assets.reduce((acc, a) => {
      const loc = (a.location || 'Unknown').split('(')[0].trim();
      acc[loc] = (acc[loc] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  /* --- Data: Assets by Status (Pie) --- */
  const byStatus = [
    { name: 'Active', value: assets.filter((a) => a.status?.includes('Active')).length },
    { name: 'Stock', value: assets.filter((a) => a.status?.includes('Stock')).length },
    { name: 'Maintenance', value: assets.filter((a) => a.status?.includes('Maintenance') || a.status?.includes('Under')).length },
    { name: 'Broken', value: assets.filter((a) => a.status?.includes('Broken')).length },
  ].filter((s) => s.value > 0);

  /* --- Data: Assets by Brand/Model prefix --- */
  const byBrand = Object.entries(
    assets.reduce((acc, a) => {
      const brand = (a.model || 'Unknown').split(' ')[0].trim() || 'Unknown';
      acc[brand] = (acc[brand] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-2">
      {/* Chart 1: Assets by Location — Bar */}
      <motion.div
        custom={0}
        variants={cardVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className={`${panelClass} md:col-span-2`}
      >
        {/* Decorative blob */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-orange-400/10 rounded-full blur-3xl pointer-events-none" />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Assets by Location</p>
        <p className="text-2xl font-black text-slate-800 tracking-tight mb-6">{byLocation.length} Locations</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={byLocation} barSize={24}>
            <XAxis
              dataKey="name"
              tick={{ fontSize: 9, fontWeight: 700, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 9, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<GlassTooltip />} cursor={{ fill: 'rgba(234,88,12,0.04)', radius: 8 }} />
            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
              {byLocation.map((_, i) => (
                <Cell key={i} fill={BAR_PALETTE[i % BAR_PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Chart 2: Assets by Status — Pie */}
      <motion.div
        custom={1}
        variants={cardVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className={panelClass}
      >
        <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Asset Status</p>
        <p className="text-2xl font-black text-slate-800 tracking-tight mb-4">{assets.length} Total</p>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={byStatus}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={70}
              innerRadius={38}
              paddingAngle={4}
              strokeWidth={0}
            >
              {byStatus.map((entry, i) => (
                <Cell key={i} fill={STATUS_COLORS[entry.name] || BAR_PALETTE[i]} />
              ))}
            </Pie>
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 10, fontWeight: 700 }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '16px',
                border: '1px solid rgba(226,232,240,0.8)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
                fontSize: 11,
                fontWeight: 700,
                backdropFilter: 'blur(12px)',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Chart 3: Assets by Brand (Category) — Bar full-width */}
      <motion.div
        custom={2}
        variants={cardVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className={`${panelClass} md:col-span-3`}
      >
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-24 bg-orange-300/10 rounded-full blur-3xl pointer-events-none" />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Assets by Category</p>
        <p className="text-2xl font-black text-slate-800 tracking-tight mb-6">Top Brands / Models</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={byBrand} barSize={28}>
            <XAxis
              dataKey="name"
              tick={{ fontSize: 9, fontWeight: 700, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 9, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<GlassTooltip />} cursor={{ fill: 'rgba(234,88,12,0.04)', radius: 8 }} />
            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
              {byBrand.map((_, i) => (
                <Cell key={i} fill={BAR_PALETTE[i % BAR_PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
