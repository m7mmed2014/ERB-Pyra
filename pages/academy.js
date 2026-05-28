import Layout from '@/components/Layout';
import { getAcademyAssets, getAcademyBySchool } from '@/utils/notion';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './api/auth/[...nextauth]';
import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, CheckCircle, Wrench, AlertTriangle,
  FileText, Search, ChevronDown, ChevronRight,
  Printer, X, Box, ExternalLink, Download, Edit2,
  Save, XCircle, RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import Head from 'next/head';
import { generateAcademyPDF } from '@/utils/generatePDF';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

/* ------------------------------------------------------------------ */
/* Server-side data fetching                                             */
/* ------------------------------------------------------------------ */
export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (!session) return { redirect: { destination: '/login', permanent: false } };
  if (session.user.role === 'employee') return { redirect: { destination: '/my-assets', permanent: false } };

  try {
    const [assets, schools] = await Promise.all([
      getAcademyAssets(),
      getAcademyBySchool(),
    ]);
    return { props: { assets: assets || [], schools: schools || [] } };
  } catch (e) {
    console.error('Academy SSR error:', e);
    return { props: { assets: [], schools: [] } };
  }
}

/* ------------------------------------------------------------------ */
/* Helpers                                                               */
/* ------------------------------------------------------------------ */
const statusStyle = (status) => {
  if (!status) return 'bg-slate-100 text-slate-400 border-slate-200';
  const s = status.toLowerCase();
  if (s.includes('active'))                            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s.includes('maint') || s.includes('under'))      return 'bg-amber-50 text-amber-700 border-amber-200';
  if (s.includes('broken'))                            return 'bg-red-50 text-red-700 border-red-200';
  if (s.includes('stock'))                             return 'bg-slate-50 text-slate-600 border-slate-200';
  return 'bg-blue-50 text-blue-700 border-blue-200';
};

/* ------------------------------------------------------------------ */
/* Animation variants                                                    */
/* ------------------------------------------------------------------ */
const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};
const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

/* ------------------------------------------------------------------ */
/* Stat Summary Card                                                     */
/* ------------------------------------------------------------------ */
const StatCard = ({ title, count, total, icon, gradient, onClick, active }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <motion.button
      variants={cardVariants}
      onClick={onClick}
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`relative text-left w-full rounded-[1.75rem] p-5 overflow-hidden transition-all duration-300 group
        ${active ? 'ring-2 ring-orange-500/40 border-orange-400/60 shadow-lg shadow-orange-100' : 'hover:shadow-xl border-slate-100'}
        bg-white shadow-sm border`}
    >
      <div className={`absolute -top-4 -right-4 w-24 h-24 rounded-full blur-2xl opacity-10 group-hover:opacity-30 transition-opacity bg-gradient-to-br ${gradient}`} />
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${active ? 'bg-orange-100 text-orange-600' : `bg-gradient-to-br ${gradient} text-white`}`}>
        {icon}
      </div>
      <p className="text-slate-400 text-[10px] uppercase font-black tracking-widest mb-1">{title}</p>
      <p className={`text-3xl font-black italic tracking-tighter mb-2 ${active ? 'text-orange-600' : 'text-slate-800'}`}>{count}</p>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ delay: 0.3, duration: 0.6, ease: 'easeOut' }}
          />
        </div>
        <span className="text-[10px] font-black text-slate-400">{pct}%</span>
      </div>
    </motion.button>
  );
};

/* ------------------------------------------------------------------ */
/* Inline editable cell                                                  */
/* ------------------------------------------------------------------ */
const EditableCell = ({ value, field, assetId, onSave, mono }) => {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (val === (value || '')) { setEditing(false); return; }
    setSaving(true);
    try {
      await fetch(`/api/assets/${assetId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: val }),
      });
      onSave && onSave(assetId, field, val);
    } catch (e) {
      console.error(e);
    }
    setSaving(false);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1 min-w-[100px]">
        <input
          autoFocus
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false); }}
          className="w-full border border-orange-400 rounded-lg px-2 py-1 text-xs font-medium outline-none bg-orange-50 text-slate-800"
        />
        <button onClick={save} disabled={saving} className="text-emerald-600 hover:text-emerald-700 flex-shrink-0">
          {saving ? <RefreshCw size={12} className="animate-spin" /> : <Save size={12} />}
        </button>
        <button onClick={() => setEditing(false)} className="text-slate-400 hover:text-red-500 flex-shrink-0">
          <XCircle size={12} />
        </button>
      </div>
    );
  }

  return (
    <span
      onClick={() => setEditing(true)}
      title="Click to edit"
      className={`group/cell flex items-center gap-1 cursor-pointer hover:text-orange-600 transition-colors
        ${mono ? 'font-mono text-[11px] text-slate-500' : 'text-slate-700 text-xs font-medium'}`}
    >
      {value}
      <Edit2 size={10} className="opacity-0 group-hover/cell:opacity-40 transition-opacity flex-shrink-0" />
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* School Card                                                           */
/* ------------------------------------------------------------------ */
const COLUMNS = [
  { key: 'code',     label: 'Code',            width: 'min-w-[90px]',  editable: true },
  { key: 'employee', label: 'Employee',         width: 'min-w-[120px]', editable: true },
  { key: 'status',   label: 'Status',           width: 'min-w-[110px]', isStatus: true },
  { key: 'kind',     label: 'Kind',             width: 'min-w-[80px]',  editable: true },
  { key: 'model',    label: 'Model',            width: 'min-w-[150px]', editable: true },
  { key: 'os',       label: 'OS',               width: 'min-w-[120px]', editable: true },
  { key: 'cpu',      label: 'CPU',              width: 'min-w-[150px]', editable: true },
  { key: 'ram',      label: 'RAM',              width: 'min-w-[70px]',  editable: true },
  { key: 'vega',     label: 'VEGA',             width: 'min-w-[70px]',  editable: true },
  { key: 'monitor',  label: 'Monitor',          width: 'min-w-[110px]', editable: true },
  { key: 'hdd',      label: 'HDD',              width: 'min-w-[90px]',  editable: true },
  { key: 'ssd',      label: 'SSD',              width: 'min-w-[90px]',  editable: true },
  { key: 'mac',      label: 'MAC',              width: 'min-w-[140px]', editable: true, mono: true },
  { key: 'notes',    label: 'Notes',            width: 'min-w-[160px]', editable: true },
  { key: 'tracker',  label: 'Tracker',          width: 'min-w-[80px]',  isLink: true },
  { key: 'label',    label: 'Label',            width: 'min-w-[80px]',  isLabel: true },
  { key: 'pdf',      label: 'PDF',              width: 'min-w-[70px]',  isPDF: true },
];

const SchoolCard = ({ school, expanded, onToggle, onCellSave, onSchoolPDF }) => {
  const healthPct = school.stats.total > 0
    ? Math.round((school.stats.active / school.stats.total) * 100) : 0;

  return (
    <motion.div
      variants={cardVariants}
      className="bg-white border border-slate-100 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
    >
      {/* ── School Header ── */}
      <div className="flex items-center gap-4 px-6 py-5">
        {/* Clickable area */}
        <button
          onClick={onToggle}
          className="flex items-center gap-4 flex-1 text-left hover:opacity-80 transition-opacity min-w-0"
        >
          <div className="w-12 h-12 rounded-[1rem] bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center text-white shadow-lg shadow-orange-500/20 flex-shrink-0">
            <GraduationCap size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-black text-slate-900 text-lg tracking-tight truncate">
              {school.school}
            </h3>
            <div className="flex items-center gap-4 mt-1 flex-wrap">
              <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">
                {school.stats.total} Devices
              </span>
              <div className="flex items-center gap-2">
                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" style={{ width: `${healthPct}%` }} />
                </div>
                <span className="text-[10px] font-black text-emerald-600">{healthPct}% Active</span>
              </div>
            </div>
          </div>
        </button>

        {/* Quick stats */}
        <div className="hidden md:flex items-center gap-5 flex-shrink-0">
          <div className="text-center">
            <p className="text-xl font-black text-emerald-600">{school.stats.active}</p>
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Active</p>
          </div>
          {school.stats.maintenance > 0 && (
            <div className="text-center">
              <p className="text-xl font-black text-amber-500">{school.stats.maintenance}</p>
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Maint.</p>
            </div>
          )}
          {school.stats.broken > 0 && (
            <div className="text-center">
              <p className="text-xl font-black text-red-500">{school.stats.broken}</p>
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Broken</p>
            </div>
          )}
        </div>

        {/* School actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Print PDF for this school */}
          <button
            onClick={(e) => { e.stopPropagation(); onSchoolPDF(school); }}
            className="flex items-center gap-1 px-3 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-xl text-[10px] font-black hover:bg-blue-100 transition-colors"
            title="Download PDF for this school"
          >
            <FileText size={12} /> PDF
          </button>
          {/* Labels page for this school */}
          <Link
            href={`/labels?search=${encodeURIComponent(school.school)}`}
            className="flex items-center gap-1 px-3 py-2 bg-purple-50 text-purple-600 border border-purple-200 rounded-xl text-[10px] font-black hover:bg-purple-100 transition-colors"
            title="Print labels for all devices in this school"
          >
            <Printer size={12} /> Labels
          </Link>
          {/* Expand chevron */}
          <button onClick={onToggle} className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${expanded ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>
      </div>

      {/* ── Expanded Assets Table ── */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-slate-100">
              {school.assets.length === 0 ? (
                <div className="py-10 text-center">
                  <Box size={32} className="mx-auto mb-2 text-slate-200" />
                  <p className="text-sm font-bold text-slate-300">No devices registered</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-100">
                        <th className="text-left text-[10px] font-black uppercase tracking-widest text-slate-400 py-3 px-3 sticky left-0 bg-slate-50 z-10 min-w-[36px]">#</th>
                        {COLUMNS.map(col => (
                          <th
                            key={col.key}
                            className={`text-left text-[10px] font-black uppercase tracking-widest text-slate-400 py-3 px-3 whitespace-nowrap ${col.width}`}
                          >
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {school.assets.map((asset, i) => (
                        <tr
                          key={asset.id}
                          className={`border-b border-slate-50 hover:bg-orange-50/20 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'}`}
                        >
                          <td className="py-2.5 px-3 text-[11px] font-black text-slate-300 sticky left-0 bg-inherit">{i + 1}</td>

                          {COLUMNS.map(col => (
                            <td key={col.key} className="py-2.5 px-3 whitespace-nowrap">
                              {col.isStatus ? (
                                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide border ${statusStyle(asset.status)}`}>
                                  {asset.status || 'N/A'}
                                </span>
                              ) : col.isLink ? (
                                asset.tracker ? (
                                  <a href={asset.tracker} target="_blank" rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-blue-500 hover:text-blue-700 font-bold text-xs"
                                    onClick={e => e.stopPropagation()}>
                                    <ExternalLink size={11} /> Link
                                  </a>
                                ) : <span className="text-slate-300 text-xs">—</span>
                              ) : col.isLabel ? (
                                <Link
                                  href={`/labels?search=${encodeURIComponent(asset.code || asset.model || '')}`}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-purple-50 text-purple-600 border border-purple-200 rounded-lg text-[10px] font-black hover:bg-purple-100 transition-colors"
                                >
                                  <Printer size={10} /> Label
                                </Link>
                              ) : col.isPDF ? (
                                <button
                                  onClick={() => generateAcademyPDF([{ school: school.school, assets: [asset], stats: { total: 1, active: asset.status?.includes('Active') ? 1 : 0, maintenance: 0, broken: 0, stock: 0 } }])}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-[10px] font-black hover:bg-blue-100 transition-colors"
                                >
                                  <FileText size={10} /> PDF
                                </button>
                              ) : col.editable ? (
                                <EditableCell
                                  value={asset[col.key]}
                                  field={col.key}
                                  assetId={asset.id}
                                  onSave={onCellSave}
                                  mono={col.mono}
                                />
                              ) : (
                                <span className="text-slate-700 text-xs font-medium">
                                  {asset[col.key]}
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/* Main Page                                                             */
/* ------------------------------------------------------------------ */
export default function AcademyPage({ assets: initAssets, schools: initSchools }) {
  const [schools, setSchools]       = useState(initSchools);
  const [assets,  setAssets]        = useState(initAssets);
  const [search,  setSearch]        = useState('');
  const [expandedSchools, setExpandedSchools] = useState(new Set(initSchools.map(s => s.school)));
  const [statusFilter, setStatusFilter]       = useState(null);
  const [generatingPDF, setGeneratingPDF]     = useState(false);

  /* ── Inline edit saves to Notion via PATCH ── */
  const handleCellSave = useCallback((assetId, field, newVal) => {
    setSchools(prev => prev.map(sc => ({
      ...sc,
      assets: sc.assets.map(a => a.id === assetId ? { ...a, [field]: newVal } : a),
    })));
  }, []);

  /* ── Stats ── */
  const totalStats = useMemo(() => ({
    schools:     schools.length,
    total:       assets.length,
    active:      assets.filter(a => (a.status || '').toLowerCase().includes('active')).length,
    maintenance: assets.filter(a => (a.status || '').toLowerCase().includes('maint') || (a.status || '').toLowerCase().includes('under')).length,
    broken:      assets.filter(a => (a.status || '').toLowerCase().includes('broken')).length,
    stock:       assets.filter(a => (a.status || '').toLowerCase().includes('stock')).length,
  }), [assets, schools]);

  /* ── Filter ── */
  const filteredSchools = useMemo(() => {
    const q = search.toLowerCase();
    const calcStats = list => ({
      total:       list.length,
      active:      list.filter(a => (a.status || '').toLowerCase().includes('active')).length,
      maintenance: list.filter(a => (a.status || '').toLowerCase().includes('maint') || (a.status || '').toLowerCase().includes('under')).length,
      broken:      list.filter(a => (a.status || '').toLowerCase().includes('broken')).length,
      stock:       list.filter(a => (a.status || '').toLowerCase().includes('stock')).length,
    });
    return schools
      .map(sc => {
        let list = sc.assets;
        if (statusFilter) list = list.filter(a => (a.status || '').toLowerCase().includes(statusFilter));
        if (q) {
          const schoolMatch = sc.school.toLowerCase().includes(q);
          if (!schoolMatch) {
            list = list.filter(a =>
              (a.code     || '').toLowerCase().includes(q) ||
              (a.model    || '').toLowerCase().includes(q) ||
              (a.employee || '').toLowerCase().includes(q) ||
              (a.name     || '').toLowerCase().includes(q) ||
              (a.mac      || '').toLowerCase().includes(q) ||
              (a.cpu      || '').toLowerCase().includes(q)
            );
          }
        }
        return { ...sc, assets: list, stats: calcStats(list) };
      })
      .filter(sc => sc.assets.length > 0);
  }, [schools, search, statusFilter]);

  const toggleSchool  = name => setExpandedSchools(prev => { const n = new Set(prev); n.has(name) ? n.delete(name) : n.add(name); return n; });
  const expandAll     = ()   => setExpandedSchools(new Set(filteredSchools.map(s => s.school)));
  const collapseAll   = ()   => setExpandedSchools(new Set());

  /* ── PDF (all schools) ── */
  const handleExportPDF = () => {
    setGeneratingPDF(true);
    setTimeout(() => { generateAcademyPDF(filteredSchools); setGeneratingPDF(false); }, 100);
  };

  /* ── PDF (one school) ── */
  const handleSchoolPDF = (school) => {
    generateAcademyPDF([school]);
  };

  /* ── Excel ── */
  const handleExportExcel = () => {
    const rows = [];
    filteredSchools.forEach(sc =>
      sc.assets.forEach(a => rows.push({
        'School':          sc.school,
        'Code':            a.code     || '',
        'Employee':        a.employee || '',
        'Status':          a.status   || '',
        'Kind':            a.kind     || '',
        'Model':           a.model    || '',
        'OS':              a.os       || '',
        'CPU':             a.cpu      || '',
        'RAM':             a.ram      || '',
        'VEGA':            a.vega     || '',
        'Monitor':         a.monitor  || '',
        'Storage (HDD)':   a.hdd      || '',
        'Storage (SSD)':   a.ssd      || '',
        'MAC':             a.mac      || '',
        'Notes':           a.notes    || '',
        'Tracker':         a.tracker  || '',
      }))
    );
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Academy 26-27');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buf]), `Academy_26-27_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.xlsx`);
  };

  /* ── JSX ── */
  return (
    <Layout>
      <Head>
        <title>Academy 26/27 — Pro Pyramakerz IT</title>
        <meta name="description" content="Academy 26/27 IT asset management — schools report" />
      </Head>

      <div className="space-y-7 relative z-10">

        {/* ── HEADER ── */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-5"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-700 rounded-[1.5rem] flex items-center justify-center shadow-xl shadow-orange-600/30 text-white -rotate-3 hover:rotate-0 transition-transform cursor-default">
              <GraduationCap size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">
                Academy <span className="text-orange-600">26/27</span>
              </h1>
              <p className="text-slate-400 text-[10px] font-black tracking-[0.4em] uppercase mt-1">
                {totalStats.schools} Schools · {totalStats.total} Devices · 2026/2027
              </p>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <div className="flex gap-2 flex-wrap">
            <Link
              href="/labels"
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-black bg-purple-50 text-purple-600 border border-purple-200 rounded-2xl hover:bg-purple-100 transition-all"
            >
              <Printer size={14} /> ALL LABELS
            </Link>
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-black bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-2xl hover:bg-emerald-100 transition-all"
            >
              <Download size={14} /> EXCEL
            </button>
            <button
              onClick={handleExportPDF}
              disabled={generatingPDF || filteredSchools.length === 0}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-black bg-blue-50 text-blue-600 border border-blue-200 rounded-2xl hover:bg-blue-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileText size={14} /> {generatingPDF ? 'GENERATING...' : 'PDF REPORT'}
            </button>
          </div>
        </div>

        {/* ── STAT CARDS ── */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <StatCard title="Total Schools" count={totalStats.schools} total={totalStats.schools}
            icon={<GraduationCap size={18} />} gradient="from-slate-700 to-slate-500"
            onClick={() => setStatusFilter(null)} active={!statusFilter} />
          <StatCard title="Active" count={totalStats.active} total={totalStats.total}
            icon={<CheckCircle size={18} />} gradient="from-emerald-500 to-teal-400"
            onClick={() => setStatusFilter('active')} active={statusFilter === 'active'} />
          <StatCard title="Maintenance" count={totalStats.maintenance} total={totalStats.total}
            icon={<Wrench size={18} />} gradient="from-amber-500 to-orange-400"
            onClick={() => setStatusFilter('maint')} active={statusFilter === 'maint'} />
          <StatCard title="Broken / Stock" count={totalStats.broken + totalStats.stock} total={totalStats.total}
            icon={<AlertTriangle size={18} />} gradient="from-red-500 to-pink-400"
            onClick={() => setStatusFilter('broken')} active={statusFilter === 'broken'} />
        </motion.div>

        {/* ── SEARCH + CONTROLS ── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 group">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-orange-500 transition-colors" />
            <input
              type="text"
              placeholder="Search schools, code, employee, model, MAC..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-11 pr-10 text-slate-900 font-bold text-sm focus:border-orange-500 outline-none shadow-sm transition-all"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors">
                <X size={15} />
              </button>
            )}
          </div>
          {statusFilter && (
            <button onClick={() => setStatusFilter(null)}
              className="flex items-center gap-2 px-4 py-2.5 bg-orange-50 border border-orange-200 text-orange-600 rounded-2xl text-xs font-black hover:bg-orange-100 transition-all">
              <X size={12} /> Clear Filter
            </button>
          )}
          <div className="flex gap-2">
            <button onClick={expandAll}   className="px-4 py-2.5 text-xs font-black text-slate-500 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors whitespace-nowrap">Expand All</button>
            <button onClick={collapseAll} className="px-4 py-2.5 text-xs font-black text-slate-500 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors whitespace-nowrap">Collapse</button>
          </div>
        </div>

        {/* ── SUMMARY BAR ── */}
        <div className="flex items-center gap-4 px-5 py-3 bg-white border border-slate-100 rounded-2xl text-xs font-black text-slate-400 shadow-sm flex-wrap">
          <GraduationCap size={14} className="text-orange-500" />
          <span><span className="text-orange-600 text-sm">{filteredSchools.length}</span> Schools</span>
          <span className="text-slate-200">|</span>
          <span><span className="text-slate-700 text-sm">{filteredSchools.reduce((s, sc) => s + sc.assets.length, 0)}</span> Devices</span>
          <span className="text-slate-200">|</span>
          <span className="flex items-center gap-1.5">
            <Edit2 size={11} className="text-orange-400" />
            <span className="text-slate-400 normal-case font-semibold">Click any cell to edit</span>
          </span>
        </div>

        {/* ── SCHOOL CARDS ── */}
        {filteredSchools.length === 0 ? (
          <div className="text-center py-32">
            <GraduationCap size={64} className="mx-auto mb-6 text-slate-200" />
            <p className="text-2xl font-black uppercase tracking-widest italic text-slate-300">No Academy Assets Found</p>
            <p className="text-sm font-bold mt-2 text-slate-400">
              {search || statusFilter
                ? 'Try adjusting your search or filter.'
                : 'Ensure NOTION_ACADEMY_DB_ID is set in .env and the database is shared with the integration.'}
            </p>
          </div>
        ) : (
          <motion.div
            className="space-y-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {filteredSchools.map(school => (
              <SchoolCard
                key={school.school}
                school={school}
                expanded={expandedSchools.has(school.school)}
                onToggle={() => toggleSchool(school.school)}
                onCellSave={handleCellSave}
                onSchoolPDF={handleSchoolPDF}
              />
            ))}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
