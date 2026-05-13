import Layout from '@/components/Layout';
import { getAssets, getMaintenanceTickets } from '@/utils/notion';
import {
  Plus, Laptop, Wrench, CheckCircle, AlertTriangle,
  Box, Trash2, Lock, X, Sparkles, Download, FileText, Bell, ChevronRight,
  TrendingUp, TrendingDown, Activity, Tag,
} from 'lucide-react';
import Link from 'next/link';
import { useState, useMemo, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import AssetCard from '@/components/AssetCard';
import AssetModal from '@/components/AssetModal';
import StatsChart from '@/components/StatsChart';
import DashboardSkeleton from '@/components/DashboardSkeleton';
import SmartSearch from '@/components/SmartSearch';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { generatePDF } from '@/utils/generatePDF';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './api/auth/[...nextauth]';

/* ------------------------------------------------------------------ */
/* Server-side data fetching                                             */
/* ------------------------------------------------------------------ */
export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (!session) {
    return { redirect: { destination: '/login', permanent: false } };
  }
  if (session.user.role === 'employee') {
    return { redirect: { destination: '/my-assets', permanent: false } };
  }

  let assets = await getAssets();
  const tickets = await getMaintenanceTickets();

  // Filter assets based on the user's assigned branches (unless they are admin)
  if (session.user.role !== 'admin' && session.user.branches?.length > 0) {
    assets = assets.filter((asset) => {
      // Check if any of the user's branches match the asset's location
      return session.user.branches.some((branch) => 
        asset.location?.toLowerCase().includes(branch.toLowerCase())
      );
    });
  }

  return { props: { initialAssets: assets, tickets: tickets || [] } };
}

/* ------------------------------------------------------------------ */
/* Animation Variants                                                    */
/* ------------------------------------------------------------------ */
const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

/* ------------------------------------------------------------------ */
/* Glassmorphism Stat Card                                               */
/* ------------------------------------------------------------------ */
const GlassStatCard = ({ title, count, total, icon, gradient, accentColor, trend, onClick, active }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  const TrendIcon = trend === 'up' ? TrendingUp : TrendingDown;
  const trendColor = trend === 'up' ? 'text-emerald-500' : 'text-red-400';

  return (
    <motion.button
      variants={cardVariants}
      onClick={onClick}
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`relative text-left w-full rounded-[2rem] p-7 overflow-hidden transition-all duration-300 group
        ${active
          ? 'ring-2 ring-orange-500/30 shadow-neon'
          : 'hover:shadow-card-hover shadow-card'
        }
        bg-white/70 backdrop-blur-md border
        ${active ? 'border-orange-400/60' : 'border-white/60 hover:border-orange-200'}
      `}
    >
      {/* Gradient blob background */}
      <div className={`absolute -top-6 -right-6 w-28 h-28 rounded-full blur-2xl opacity-20 transition-opacity group-hover:opacity-35 ${gradient}`} />

      {/* Icon */}
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110 group-hover:rotate-3 ${
          active ? 'bg-orange-100 text-orange-600' : `bg-gradient-to-br ${gradient} text-white opacity-90`
        }`}
      >
        {icon}
      </div>

      {/* Label */}
      <p className="text-slate-400 text-[10px] uppercase font-black tracking-widest mb-1 z-10 relative">{title}</p>

      {/* Count */}
      <p className={`text-4xl font-black italic tracking-tighter z-10 relative mb-3 ${active ? 'text-orange-600' : 'text-slate-800'}`}>
        {count}
      </p>

      {/* Progress bar + trend */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ delay: 0.4, duration: 0.7, ease: 'easeOut' }}
          />
        </div>
        <div className={`flex items-center gap-1 text-[10px] font-black ${trendColor}`}>
          <TrendIcon size={10} />
          <span>{pct}%</span>
        </div>
      </div>
    </motion.button>
  );
};

/* ------------------------------------------------------------------ */
/* Main Dashboard                                                        */
/* ------------------------------------------------------------------ */
export default function Dashboard({ initialAssets, tickets }) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';

  const [assets] = useState(initialAssets);
  const [filteredAssets, setFilteredAssets] = useState(initialAssets);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [showCharts, setShowCharts] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [assetToDelete, setAssetToDelete] = useState(null);
  const [localAssets, setLocalAssets] = useState(initialAssets);

  const isLoading = !initialAssets || initialAssets.length === 0;

  const stats = useMemo(() => ({
    total: localAssets.length,
    active: localAssets.filter((a) => a.status?.includes('Active')).length,
    maintenance: localAssets.filter((a) => a.status?.includes('Maintenance') || a.status?.includes('Under')).length,
    broken: localAssets.filter((a) => a.status?.includes('Broken')).length,
    stock: localAssets.filter((a) => a.status?.includes('Stock')).length,
  }), [localAssets]);

  const handleFilter = useCallback((filtered) => {
    setFilteredAssets(filtered);
  }, []);

  const confirmDelete = async () => {
    const res = await fetch('/api/assets', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: assetToDelete, password: deletePassword }),
    });
    if (res.ok) {
      setLocalAssets((prev) => prev.filter((a) => a.id !== assetToDelete));
      setDeleteModalOpen(false);
      setDeletePassword('');
    } else {
      const data = await res.json().catch(() => ({}));
      alert(`❌ ${data.error || 'Delete failed — check admin password'}`);
      setDeletePassword('');
    }
  };

  const exportToExcel = () => {
    const data = localAssets.map((a) => ({
      'Asset Code': a.code,
      Model: a.model,
      Employee: a.employee || 'Stock',
      Location: a.location,
      Status: a.status,
      CPU: a.cpu,
      RAM: a.ram,
      SSD: a.ssd,
      HDD: a.hdd,
      'MAC Address': a.mac,
      OS: a.os,
      Monitor: a.monitor,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws['!cols'] = [
      { wch: 14 }, { wch: 22 }, { wch: 20 }, { wch: 24 },
      { wch: 20 }, { wch: 18 }, { wch: 10 }, { wch: 14 },
      { wch: 14 }, { wch: 22 }, { wch: 18 }, { wch: 16 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Assets');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(
      new Blob([buf]),
      `IT_Unit_Assets_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.xlsx`
    );
  };

  return (
    <Layout>
      <div className="space-y-10 relative z-10">

        {/* PENDING TICKETS BANNER */}
        {isAdmin && tickets.filter((t) => t.status === 'Not started').length > 0 && (
          <Link
            href="/maintenance"
            className="block bg-gradient-to-r from-orange-600 to-orange-500 text-white rounded-[2rem] p-6 shadow-xl shadow-orange-500/20 hover:shadow-orange-500/30 hover:-translate-y-1 transition-all relative overflow-hidden group"
          >
            <div className="absolute inset-0 w-full h-full bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] bg-[length:250%_250%] animate-shimmer" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center animate-pulse">
                  <Bell className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="font-black text-xl tracking-tight">New Tickets Alert!</h3>
                  <p className="text-sm font-bold text-orange-200">
                    You have{' '}
                    <span className="text-white text-lg bg-orange-500/50 px-2 rounded-md">
                      {tickets.filter((t) => t.status === 'Not started').length}
                    </span>{' '}
                    unassigned tickets waiting for action.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 font-black uppercase text-xs tracking-widest pl-4">
                Review Now <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        )}

        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-1">
              IT <span className="text-orange-600 italic">Unit</span>
            </h2>
            <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
              <Sparkles size={12} className="text-orange-500 animate-pulse" />
              Pro Pyramakerz Global
            </div>
          </motion.div>

          {/* Action buttons */}
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => setShowCharts(!showCharts)}
              className="glass-panel glass-panel-hover flex items-center gap-2 px-5 py-2.5 text-xs font-black text-slate-600"
            >
              📊 {showCharts ? 'HIDE CHARTS' : 'ANALYTICS'}
            </button>
            {isAdmin && (
              <>
                <button
                  onClick={exportToExcel}
                  className="flex items-center gap-2 px-5 py-2.5 text-xs font-black bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-2xl hover:bg-emerald-100 transition-all"
                >
                  <Download size={14} /> EXCEL
                </button>
                <button
                  onClick={() => generatePDF(localAssets)}
                  className="flex items-center gap-2 px-5 py-2.5 text-xs font-black bg-blue-50 text-blue-600 border border-blue-200 rounded-2xl hover:bg-blue-100 transition-all"
                >
                  <FileText size={14} /> PDF
                </button>
                <Link
                  href="/labels"
                  className="flex items-center gap-2 px-5 py-2.5 text-xs font-black bg-purple-50 text-purple-600 border border-purple-200 rounded-2xl hover:bg-purple-100 transition-all"
                >
                  <Tag size={14} /> LABELS
                </Link>
                <Link
                  href="/add"
                  className="px-8 py-4 bg-gradient-to-r from-orange-600 to-orange-500 text-white font-black rounded-2xl shadow-lg shadow-orange-500/25 hover:scale-105 hover:shadow-xl hover:shadow-orange-500/30 transition-all active:scale-95 flex items-center gap-2 text-xs uppercase tracking-widest"
                >
                  <Plus size={18} strokeWidth={3} /> New Entry
                </Link>
              </>
            )}
          </div>
        </div>

        {/* ── SKELETON or CONTENT ── */}
        {isLoading ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* GLASSMORPHISM STAT CARDS */}
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <GlassStatCard
                title="Total Assets"
                count={stats.total}
                total={stats.total}
                icon={<Laptop size={22} />}
                gradient="from-slate-700 to-slate-500"
                accentColor="text-slate-700"
                trend="up"
                onClick={() => setStatusFilter(null)}
                active={!statusFilter}
              />
              <GlassStatCard
                title="Active"
                count={stats.active}
                total={stats.total}
                icon={<CheckCircle size={22} />}
                gradient="from-emerald-500 to-teal-400"
                accentColor="text-emerald-600"
                trend="up"
                onClick={() => setStatusFilter('Active')}
                active={statusFilter === 'Active'}
              />
              <GlassStatCard
                title="Under Maintenance"
                count={stats.maintenance}
                total={stats.total}
                icon={<Wrench size={22} />}
                gradient="from-orange-500 to-amber-400"
                accentColor="text-orange-600"
                trend="down"
                onClick={() => setStatusFilter('Maintenance')}
                active={statusFilter === 'Maintenance'}
              />
              <GlassStatCard
                title="Broken / Stock"
                count={stats.broken + stats.stock}
                total={stats.total}
                icon={<AlertTriangle size={22} />}
                gradient="from-red-500 to-pink-400"
                accentColor="text-red-600"
                trend="down"
                onClick={() => setStatusFilter('Broken')}
                active={statusFilter === 'Broken'}
              />
            </motion.div>

            {/* CHARTS */}
            <AnimatePresence>
              {showCharts && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <StatsChart assets={localAssets} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* SMART SEARCH */}
            <SmartSearch assets={localAssets} onFilter={handleFilter} />

            {/* ASSET GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              <AnimatePresence mode="popLayout">
                {filteredAssets.map((asset) => (
                  <motion.div
                    key={asset.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="relative group"
                  >
                    {/* Hover border glow */}
                    <div className="absolute -inset-[1px] bg-gradient-to-br from-orange-500 to-amber-400 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-400 overflow-hidden pointer-events-none">
                      <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-[100%] group-hover:animate-shimmer-fast pointer-events-none" />
                    </div>

                    <div
                      className="relative bg-white border border-slate-200 rounded-[2rem] group-hover:border-transparent transition-all overflow-hidden cursor-pointer h-full shadow-card group-hover:shadow-card-hover"
                      onClick={() => setSelectedAsset(asset)}
                    >
                      <AssetCard asset={asset} />
                    </div>

                    {/* Delete (admin only) */}
                    {isAdmin && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setAssetToDelete(asset.id);
                          setDeletePassword('');
                          setDeleteModalOpen(true);
                        }}
                        className="absolute -top-2 -right-2 p-3 bg-white border border-red-50 text-red-600 rounded-2xl opacity-0 group-hover:opacity-100 transition-all z-20 shadow-xl hover:bg-red-600 hover:text-white transform group-hover:scale-110 active:scale-90"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Global empty when no filters active */}
            {filteredAssets.length === 0 && localAssets.length === 0 && (
              <div className="text-center py-24 text-slate-400">
                <Box size={64} className="mx-auto mb-4 opacity-20" />
                <p className="text-xl font-black uppercase tracking-widest text-slate-400">No assets in database</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* ASSET DETAIL MODAL */}
      <AnimatePresence>
        {selectedAsset && (
          <AssetModal asset={selectedAsset} onClose={() => setSelectedAsset(null)} />
        )}
      </AnimatePresence>

      {/* DELETE CONFIRM MODAL */}
      <AnimatePresence>
        {deleteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-800/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white border border-slate-100 w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-red-50 rounded-[1.5rem] flex items-center justify-center mb-6 text-red-600 mx-auto shadow-inner">
                <Lock size={32} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase">Admin Security</h3>
              <p className="text-slate-400 text-xs font-bold mb-8 tracking-widest uppercase">Admin clearance required to purge</p>
              <input
                type="password"
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-5 text-slate-900 text-center text-3xl tracking-[1em] focus:border-orange-600 focus:bg-white outline-none mb-8 transition-all"
                placeholder="••••••"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && confirmDelete()}
                autoFocus
              />
              <div className="flex gap-4">
                <button
                  onClick={() => setDeleteModalOpen(false)}
                  className="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-500 font-bold hover:bg-slate-200 transition-colors"
                >
                  ABORT
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-4 rounded-2xl bg-red-600 text-white font-bold shadow-xl shadow-red-600/20 hover:bg-red-700 transition-all uppercase text-xs tracking-widest"
                >
                  Confirm Purge
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
