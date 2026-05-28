import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/router';

import Head from 'next/head';
import QRCode from 'react-qr-code';
import { getAssets, getAcademyAssets } from '@/utils/notion';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './api/auth/[...nextauth]';
import {
  Printer, Search, CheckSquare, Square,
  Tag, X, Settings, AlignJustify, Grid3X3, LayoutGrid,
  ChevronLeft,
} from 'lucide-react';
import Link from 'next/link';

// Import logos from src/logo (Next.js resolves these at build time)
import logoPyra from '../src/logo/logo-pyra.png';
import logoIcon from '../src/logo/logo.png';

/* ─── Auth ─── */
export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (!session) return { redirect: { destination: '/login', permanent: false } };
  if (session.user.role === 'employee')
    return { redirect: { destination: '/my-assets', permanent: false } };
  
  const [mainAssets, academyAssets] = await Promise.all([
    getAssets(),
    getAcademyAssets()
  ]);
  
  // Merge both lists
  const assetsMap = new Map();
  (mainAssets || []).forEach(a => assetsMap.set(a.id, a));
  (academyAssets || []).forEach(a => assetsMap.set(a.id, a));
  
  return { props: { assets: Array.from(assetsMap.values()) } };
}

/* ─── Constants ─── */
const PYRA_ORANGE = '#E8510A';

const SIZES = {
  small: { label: 'صغير  62×40mm', w: 62, h: 40, qr: 100, font: 7 },
  medium: { label: 'وسط   80×55mm', w: 80, h: 55, qr: 130, font: 8 },
  large: { label: 'كبير  95×65mm', w: 95, h: 65, qr: 155, font: 9 },
};

const STATUS_COLORS = {
  Active: '#16a34a',
  Maintenance: '#d97706',
  Broken: '#dc2626',
  Stock: '#64748b',
};

/* ═══════════════════════════════════════════════
   LABEL COMPONENT — clean, print-ready sticker
═══════════════════════════════════════════════ */
function AssetLabel({ asset, size }) {
  const sz = SIZES[size];

  // Professional QR payload — formatted text card style
  const place = asset.place ? `\nSITE    : ${asset.place}` : '';
  const qrData = [
    '╔══════════════════════════╗',
    '║  PRO PYRAMAKERZ GLOBAL   ║',
    '║     IT Asset Record      ║',
    '╚══════════════════════════╝',
    '',
    `ASSET   : ${asset.code || 'N/A'}`,
    `MODEL   : ${asset.model || 'N/A'}`,
    `USER    : ${asset.employee || 'STOCK'}`,
    `BRANCH  : ${asset.location || 'N/A'}${place}`,
    '',
    `CPU     : ${asset.cpu || 'N/A'}`,
    `RAM     : ${asset.ram || 'N/A'}`,
    `STORAGE : ${asset.ssd || asset.hdd || 'N/A'}`,
    `OS      : ${asset.os || 'N/A'}`,
    `MAC     : ${asset.mac || 'N/A'}`,
    '',
    `STATUS  : ${asset.status || 'N/A'}`,
    '──────────────────────────',
    'IT Unit | Pyramakerz Global',
  ].join('\n');

  // Determine display place label
  const displayPlace = asset.place || asset.location || '';

  return (
    <div className="sticker" style={{ width: `${sz.w}mm` }}>

      {/* ─── TOP STRIPE ─── */}
      <div className="sticker-top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoPyra.src || logoPyra} alt="Pro Pyramakerz Global" className="sticker-logo" />
      </div>

      {/* ─── BODY ─── */}
      <div className="sticker-body">

        {/* QR — centered */}
        <div className="sticker-qr">
          <QRCode
            value={qrData}
            size={sz.qr}
            fgColor={PYRA_ORANGE}
            bgColor="#ffffff"
            level="H"
            style={{ display: 'block', width: '100%', height: 'auto', maxWidth: '100%' }}
          />
        </div>

        {/* Code + Model */}
        <div className="sticker-code">{asset.code || '—'}</div>
        <div className="sticker-model">{asset.model || '—'}</div>

        {/* Place / Branch hint */}
        {displayPlace && (
          <div className="sticker-place">{displayPlace}</div>
        )}

      </div>

      {/* ─── LEGAL WARNING FOOTER ─── */}
      <div className="sticker-warn">
        <span className="sticker-warn-txt">
          ⚠️ يُحظر إزالة هذه البطاقة أو إتلافها — يُعرّض مرتكبها للمساءلة القانونية
        </span>
      </div>

    </div>
  );
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════ */
export default function LabelsPage({ assets }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all'); // location filter
  const [selected, setSelected] = useState(new Set());
  const [copies, setCopiesMap] = useState(new Map()); // id → count
  const [defaultCopies, setDefaultCopies] = useState(1); // global default
  const [size, setSize] = useState('medium');
  const [cols, setCols] = useState(3);
  const [showSettings, setShowSettings] = useState(false);

  // Pre-fill search/location from URL query params (e.g. from Academy page)
  useEffect(() => {
    if (router.query.search) setSearch(String(router.query.search));
    if (router.query.location) setLocationFilter(String(router.query.location));
  }, [router.query]);

  // Build unique location list from actual assets data
  const locationOptions = useMemo(() => {
    const locs = new Set();
    assets.forEach(a => { if (a.location) locs.add(a.location); });
    return ['all', ...Array.from(locs).sort()];
  }, [assets]);

  /* ── Filtering ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return assets.filter(a => {
      const matchSearch = !q ||
        (a.code || '').toLowerCase().includes(q) ||
        (a.model || '').toLowerCase().includes(q) ||
        (a.employee || '').toLowerCase().includes(q) ||
        (a.place || '').toLowerCase().includes(q);
      const matchLocation = locationFilter === 'all' || a.location === locationFilter;
      return matchSearch && matchLocation;
    });
  }, [assets, search, locationFilter]);

  const selectedAssets = assets.filter(a => selected.has(a.id));
  const getCopies = id => copies.get(id) ?? defaultCopies;
  const totalLabels = selectedAssets.reduce((s, a) => s + getCopies(a.id), 0);

  const toggle = id => setSelected(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const selectAll = () => setSelected(new Set(filtered.map(a => a.id)));
  const clearAll = () => setSelected(new Set());

  // Apply a copies value to ALL currently selected assets
  const applyDefaultToAll = (val) => {
    setCopiesMap(prev => {
      const next = new Map(prev);
      assets.forEach(a => next.set(a.id, val));
      return next;
    });
  };

  const changeCopies = (id, delta) => {
    setCopiesMap(prev => {
      const next = new Map(prev);
      const cur = next.get(id) ?? 1;
      const val = Math.min(10, Math.max(1, cur + delta));
      next.set(id, val);
      return next;
    });
  };

  /* ── status color helper ── */
  const statusDot = asset => {
    const c = Object.entries(STATUS_COLORS).find(([k]) => asset.status?.includes(k))?.[1] ?? '#94a3b8';
    return c;
  };

  return (
    <>
      <Head>
        <title>Labels — Pro Pyramakerz IT</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Cairo:wght@600;700;800;900&display=swap" rel="stylesheet" />
      </Head>

      {/* ════════════════════════════════════════
          SCREEN UI
      ════════════════════════════════════════ */}
      <div className="pg-wrap no-print">

        {/* ── NAV BAR ── */}
        <header className="pg-nav">
          <Link href="/" className="nav-back">
            <ChevronLeft size={16} strokeWidth={2.5} />
            Dashboard
          </Link>

          <div className="nav-title-row">
            <div className="nav-icon-box">
              <Tag size={18} color={PYRA_ORANGE} />
            </div>
            <div>
              <h1 className="nav-title">Asset Labels</h1>
              <p className="nav-sub">طباعة بطاقات QR للأجهزة</p>
            </div>
          </div>

          <div className="nav-actions">
            <button
              className={`btn-icon ${showSettings ? 'active' : ''}`}
              onClick={() => setShowSettings(s => !s)}
            >
              <Settings size={16} />
              <span>Settings</span>
            </button>

            <button
              className="btn-print"
              onClick={() => window.print()}
              disabled={selected.size === 0}
            >
              <Printer size={16} strokeWidth={2.5} />
              Print {selected.size > 0 && <span className="btn-badge">{selected.size}</span>}
            </button>
          </div>
        </header>

        {/* ── SETTINGS DRAWER ── */}
        {showSettings && (
          <div className="settings-bar">
            <div className="setting-item">
              <span className="setting-lbl">Label Size</span>
              <div className="btn-group">
                {Object.entries(SIZES).map(([k, v]) => (
                  <button
                    key={k}
                    className={`seg-btn ${size === k ? 'on' : ''}`}
                    onClick={() => setSize(k)}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-item">
              <span className="setting-lbl">Columns</span>
              <div className="btn-group">
                {[
                  { n: 2, Icon: AlignJustify },
                  { n: 3, Icon: Grid3X3 },
                  { n: 4, Icon: LayoutGrid },
                ].map(({ n, Icon }) => (
                  <button
                    key={n}
                    className={`seg-btn ${cols === n ? 'on' : ''}`}
                    onClick={() => setCols(n)}
                  >
                    <Icon size={13} /> {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Global copies default */}
            <div className="setting-item">
              <span className="setting-lbl">Default Copies</span>
              <div className="default-copies-ctrl">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    className={`seg-btn ${defaultCopies === n ? 'on' : ''}`}
                    onClick={() => {
                      setDefaultCopies(n);
                      applyDefaultToAll(n);
                    }}
                  >
                    ×{n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── MAIN LAYOUT ── */}
        <div className="pg-body">

          {/* ── LEFT PANEL: Asset selector ── */}
          <aside className="side-panel">

            {/* Search */}
            <div className="side-search">
              <Search size={14} className="side-search-ico" />
              <input
                className="side-search-inp"
                placeholder="Search assets..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button className="side-search-clr" onClick={() => setSearch('')}>
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Location Filter Chips */}
            <div className="loc-filter-bar">
              {locationOptions.map(loc => {
                const count = loc === 'all'
                  ? assets.length
                  : assets.filter(a => a.location === loc).length;
                const shortLoc = loc === 'all' ? 'الكل' : loc.split('(')[0].trim();
                return (
                  <button
                    key={loc}
                    className={`loc-chip ${locationFilter === loc ? 'loc-chip--on' : ''}`}
                    onClick={() => setLocationFilter(loc)}
                    title={loc === 'all' ? 'All Locations' : loc}
                  >
                    {shortLoc}
                    <span className="loc-chip-count">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Actions */}
            <div className="side-actions">
              <button className="side-btn" onClick={selectAll}>Select All</button>
              <button className="side-btn danger" onClick={clearAll}>Clear</button>
              <span className="side-count">
                <span style={{ color: PYRA_ORANGE, fontWeight: 900 }}>{selected.size}</span>
                /{filtered.length}
              </span>
            </div>

            {/* List */}
            <div className="asset-list">
              {filtered.map(asset => {
                const on = selected.has(asset.id);
                const dot = statusDot(asset);
                const count = getCopies(asset.id);
                return (
                  <div key={asset.id} className={`asset-item ${on ? 'asset-item--on' : ''}`}>
                    <button
                      className="asset-item-main"
                      onClick={() => toggle(asset.id)}
                    >
                      <span className="asset-chk">
                        {on
                          ? <CheckSquare size={16} color={PYRA_ORANGE} strokeWidth={2.5} />
                          : <Square size={16} color="#d1d5db" strokeWidth={2} />
                        }
                      </span>
                      <span className="asset-dot" style={{ background: dot }} />
                      <span className="asset-txt">
                        <span className="asset-code">{asset.code || '—'}</span>
                        <span className="asset-model">{asset.model || '—'}</span>
                      </span>
                    </button>
                    {/* Copies counter — only show when selected */}
                    {on && (
                      <div className="copies-ctrl" onClick={e => e.stopPropagation()}>
                        <button className="copies-btn" onClick={() => changeCopies(asset.id, -1)} disabled={count <= 1}>−</button>
                        <span className="copies-num">{count}</span>
                        <button className="copies-btn" onClick={() => changeCopies(asset.id, 1)} disabled={count >= 10}>+</button>
                      </div>
                    )}
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="empty-msg">No assets found</div>
              )}
            </div>
          </aside>

          {/* ── RIGHT PANEL: Preview ── */}
          <main className="preview-panel">
            {selectedAssets.length === 0 ? (
              <div className="preview-empty">
                <div className="preview-empty-qr">
                  <QRCode
                    value="Pro Pyramakerz Global IT Unit"
                    size={80}
                    fgColor="#e2e8f0"
                    bgColor="transparent"
                    level="M"
                    style={{ display: 'block' }}
                  />
                </div>
                <p className="preview-empty-t">اختر جهاز من القائمة</p>
                <p className="preview-empty-s">Select assets from the left panel to preview labels</p>
              </div>
            ) : (
              <>
                <div className="preview-header">
                  <span className="preview-title">Label Preview</span>
                  <span className="preview-chip">{totalLabels} label{totalLabels !== 1 ? 's' : ''} to print</span>
                </div>
                <div
                  className="preview-grid"
                  style={{ gridTemplateColumns: `repeat(${Math.min(cols, totalLabels)}, auto)` }}
                >
                  {selectedAssets.flatMap(a =>
                    Array.from({ length: getCopies(a.id) }, (_, i) => (
                      <div key={`${a.id}-${i}`} className="preview-item">
                        <AssetLabel asset={a} size={size} />
                        {i === 0 && (
                          <button
                            className="preview-rm"
                            onClick={() => toggle(a.id)}
                            title="Remove"
                          >
                            <X size={11} strokeWidth={3} />
                          </button>
                        )}
                        {getCopies(a.id) > 1 && (
                          <span className="copy-badge">×{i + 1}</span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </main>

        </div>
      </div>

      {/* ════════════════════════════════════════
          PRINT ZONE — only this shows on print
      ════════════════════════════════════════ */}
      <div
        className="print-zone"
        style={{ gridTemplateColumns: `repeat(${cols}, ${SIZES[size].w}mm)` }}
      >
        {selectedAssets.flatMap(a =>
          Array.from({ length: getCopies(a.id) }, (_, i) => (
            <AssetLabel key={`${a.id}-print-${i}`} asset={a} size={size} />
          ))
        )}
      </div>

      {/* ════════════════════════════════════════
          STYLES
      ════════════════════════════════════════ */}
      <style jsx global>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Inter', 'Cairo', sans-serif; background: #f8fafc; color: #1e293b; }

        /* ─── PAGE LAYOUT ─── */
        .pg-wrap { display: flex; flex-direction: column; height: 100vh; overflow: hidden; background: #f1f5f9; }

        /* ─── NAV BAR ─── */
        .pg-nav {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 28px; height: 66px; flex-shrink: 0;
          background: white; border-bottom: 1px solid #f1f5f9;
          box-shadow: 0 1px 12px rgba(0,0,0,0.05);
          gap: 20px;
        }
        .nav-back {
          display: flex; align-items: center; gap: 5px;
          color: #64748b; text-decoration: none;
          font-size: 13px; font-weight: 600;
          padding: 7px 14px; border-radius: 10px;
          border: 1.5px solid #e2e8f0; transition: all .18s;
          white-space: nowrap;
        }
        .nav-back:hover { background: #f8fafc; color: #334155; border-color: #cbd5e1; }
        .nav-title-row { display: flex; align-items: center; gap: 12px; }
        .nav-icon-box {
          width: 40px; height: 40px; border-radius: 12px;
          background: #fff7ed; border: 1.5px solid #fed7aa;
          display: flex; align-items: center; justify-content: center;
        }
        .nav-title { font-size: 17px; font-weight: 800; color: #1e293b; letter-spacing: -.3px; }
        .nav-sub { font-size: 11px; font-weight: 600; color: #94a3b8; font-family: 'Cairo', sans-serif; }
        .nav-actions { display: flex; align-items: center; gap: 10px; }
        .btn-icon {
          display: flex; align-items: center; gap: 6px;
          padding: 8px 16px; border-radius: 10px;
          border: 1.5px solid #e2e8f0; background: white;
          color: #64748b; font-size: 13px; font-weight: 600;
          cursor: pointer; transition: all .18s; font-family: inherit;
          white-space: nowrap;
        }
        .btn-icon:hover, .btn-icon.active { background: #f8fafc; border-color: #cbd5e1; color: #334155; }
        .btn-print {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 22px; border-radius: 12px; border: none;
          background: linear-gradient(135deg, #c2410c, #ea580c);
          color: white; font-size: 14px; font-weight: 700;
          cursor: pointer; font-family: inherit;
          box-shadow: 0 3px 12px rgba(234,88,12,.3);
          transition: all .18s; white-space: nowrap;
        }
        .btn-print:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(234,88,12,.4); }
        .btn-print:disabled { opacity: .4; cursor: not-allowed; transform: none; box-shadow: none; }
        .btn-badge {
          display: inline-flex; align-items: center; justify-content: center;
          background: rgba(255,255,255,.25); min-width: 20px; height: 20px;
          border-radius: 10px; font-size: 11px; font-weight: 800; padding: 0 5px;
        }

        /* ─── SETTINGS BAR ─── */
        .settings-bar {
          display: flex; align-items: center; gap: 40px; flex-wrap: wrap;
          padding: 12px 28px; background: white;
          border-bottom: 1px solid #f1f5f9;
          animation: slideDown .2s ease;
        }
        @keyframes slideDown { from { opacity:0; transform: translateY(-8px); } to { opacity:1; transform: none; } }
        .setting-item { display: flex; align-items: center; gap: 12px; }
        .setting-lbl { font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: .6px; white-space: nowrap; }
        .btn-group { display: flex; gap: 4px; }
        .seg-btn {
          display: flex; align-items: center; gap: 5px;
          padding: 6px 14px; border-radius: 8px;
          border: 1.5px solid #e2e8f0; background: #f8fafc;
          font-size: 12px; font-weight: 600; color: #64748b;
          cursor: pointer; transition: all .15s; font-family: inherit; white-space: nowrap;
        }
        .seg-btn:hover { background: #f1f5f9; }
        .seg-btn.on { border-color: #ea580c; background: #fff7ed; color: #ea580c; font-weight: 700; }

        /* ─── BODY LAYOUT ─── */
        .pg-body { display: flex; flex: 1; overflow: hidden; }

        /* ─── SIDE PANEL ─── */
        .side-panel {
          width: 300px; flex-shrink: 0; display: flex; flex-direction: column;
          background: white; border-right: 1px solid #f1f5f9;
          overflow: hidden;
        }
        .side-search {
          position: relative; padding: 14px 14px 10px;
          border-bottom: 1px solid #f8fafc;
        }
        .side-search-ico { position: absolute; left: 26px; top: 50%; transform: translateY(-60%); color: #94a3b8; }
        .side-search-inp {
          width: 100%; padding: 9px 36px;
          border: 1.5px solid #e2e8f0; border-radius: 10px;
          font-size: 13px; font-weight: 500; color: #1e293b;
          background: #f8fafc; outline: none; font-family: inherit;
          transition: border-color .18s;
        }
        .side-search-inp:focus { border-color: #ea580c; background: white; }
        .side-search-clr {
          position: absolute; right: 26px; top: 50%; transform: translateY(-60%);
          background: none; border: none; color: #94a3b8; cursor: pointer;
          display: flex; align-items: center;
        }
        .side-actions {
          display: flex; align-items: center; gap: 6px;
          padding: 8px 14px; border-bottom: 1px solid #f8fafc;
        }
        .side-btn {
          padding: 5px 12px; border-radius: 7px; border: 1.5px solid #e2e8f0;
          background: #f8fafc; font-size: 11px; font-weight: 700;
          color: #64748b; cursor: pointer; font-family: inherit; transition: all .15s;
        }
        .side-btn:hover { background: #f1f5f9; }
        .side-btn.danger:hover { background: #fef2f2; color: #ef4444; border-color: #fecaca; }
        .side-count { font-size: 12px; font-weight: 600; color: #94a3b8; margin-left: auto; }
        .asset-list { flex: 1; overflow-y: auto; padding: 8px 10px; }
        .asset-list::-webkit-scrollbar { width: 3px; }
        .asset-list::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 3px; }
        .asset-item {
          width: 100%; display: flex; align-items: center;
          padding: 6px 6px 6px 10px; border-radius: 10px; border: 1.5px solid transparent;
          background: none; text-align: left;
          font-family: inherit; transition: all .12s; margin-bottom: 3px; gap: 6px;
        }
        .asset-item:hover { background: #f8fafc; border-color: #f1f5f9; }
        .asset-item-main {
          flex: 1; display: flex; align-items: center; gap: 9px;
          background: none; border: none; cursor: pointer; font-family: inherit;
          text-align: left; min-width: 0;
        }
        /* Copies counter */
        .copies-ctrl {
          display: flex; align-items: center; gap: 3px; flex-shrink: 0;
          background: #f1f5f9; border-radius: 8px; padding: 2px;
        }
        .copies-btn {
          width: 22px; height: 22px; border-radius: 6px; border: none;
          background: white; font-size: 14px; font-weight: 700; line-height: 1;
          color: #475569; cursor: pointer; display: flex; align-items: center;
          justify-content: center; box-shadow: 0 1px 3px rgba(0,0,0,.08);
          transition: all .12s; font-family: inherit;
        }
        .copies-btn:hover:not(:disabled) { background: ${PYRA_ORANGE}; color: white; }
        .copies-btn:disabled { opacity: .3; cursor: not-allowed; }
        .copies-num {
          min-width: 18px; text-align: center; font-size: 12px; font-weight: 800;
          color: ${PYRA_ORANGE};
        }
        /* Copy badge in preview */
        .copy-badge {
          position: absolute; bottom: -6px; left: 50%; transform: translateX(-50%);
          background: ${PYRA_ORANGE}; color: white; font-size: 9px; font-weight: 800;
          padding: 1px 6px; border-radius: 100px; white-space: nowrap;
          border: 1.5px solid white;
        }
        .asset-item--on { background: #fff7ed; border-color: #fed7aa; }
        .asset-chk { flex-shrink: 0; display: flex; }
        .asset-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
        .asset-txt { display: flex; flex-direction: column; gap: 1px; flex: 1; overflow: hidden; }
        .asset-code { font-size: 13px; font-weight: 700; color: #1e293b; }
        .asset-model { font-size: 11px; font-weight: 500; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .empty-msg { text-align: center; color: #94a3b8; font-size: 13px; padding: 40px 0; }

        /* ─── LOCATION FILTER BAR ─── */
        .loc-filter-bar {
          display: flex; gap: 5px; flex-wrap: wrap;
          padding: 8px 10px; border-bottom: 1px solid #f1f5f9;
          background: #fafafa;
        }
        .loc-chip {
          display: flex; align-items: center; gap: 4px;
          padding: 4px 10px; border-radius: 20px;
          border: 1.5px solid #e2e8f0; background: white;
          font-size: 11px; font-weight: 600; color: #64748b;
          cursor: pointer; transition: all .15s; font-family: inherit;
          white-space: nowrap;
        }
        .loc-chip:hover { border-color: #fbd2b0; background: #fff7ed; color: #c2410c; }
        .loc-chip--on { border-color: ${PYRA_ORANGE}; background: ${PYRA_ORANGE}; color: white; font-weight: 700; }
        .loc-chip--on:hover { background: #c2410c; border-color: #c2410c; }
        .loc-chip-count {
          background: rgba(0,0,0,.1); border-radius: 10px;
          padding: 0 5px; font-size: 10px; font-weight: 700; line-height: 1.6;
        }
        .loc-chip--on .loc-chip-count { background: rgba(255,255,255,.3); }

        /* ─── PREVIEW PANEL ─── */
        .preview-panel {
          flex: 1; overflow-y: auto; padding: 28px; background: #f1f5f9;
        }
        .preview-empty {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          height: 100%; gap: 12px; min-height: 300px;
        }
        .preview-empty-qr { opacity: .3; }
        .preview-empty-t { font-size: 16px; font-weight: 700; color: #94a3b8; font-family: 'Cairo', sans-serif; }
        .preview-empty-s { font-size: 12px; color: #cbd5e1; font-weight: 500; }
        .preview-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .preview-title { font-size: 15px; font-weight: 800; color: #1e293b; }
        .preview-chip {
          font-size: 11px; font-weight: 700; color: #ea580c;
          background: #fff7ed; padding: 5px 14px; border-radius: 100px;
          border: 1.5px solid #fed7aa;
        }
        .preview-grid { display: grid; gap: 18px; width: fit-content; align-items: start; }
        .preview-item { position: relative; }
        .preview-rm {
          position: absolute; top: -8px; right: -8px;
          width: 22px; height: 22px; border-radius: 50%;
          background: #ef4444; border: 2px solid white;
          color: white; display: flex; align-items: center; justify-content: center;
          cursor: pointer; box-shadow: 0 2px 8px rgba(239,68,68,.4);
          transition: transform .12s; z-index: 10;
        }
        .preview-rm:hover { transform: scale(1.15); }

        /* ══════════════════════════════════════════════════
                        STICKER / LABEL
        ══════════════════════════════════════════════════ */
        .sticker {
          background: #ffffff;
          border: 1.5px solid #e5e7eb;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 2px 12px rgba(0,0,0,0.10);
          font-family: 'Inter', 'Cairo', sans-serif;
          page-break-inside: avoid;
          break-inside: avoid;
        }

        /* Top stripe */
        .sticker-top {
          background: ${PYRA_ORANGE};
          padding: 6px 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .sticker-logo {
          height: 18px;
          width: auto;
          object-fit: contain;
          filter: brightness(0) invert(1);
        }

        /* Body */
        .sticker-body {
          padding: 12px 10px 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          flex: 1;
        }
        .sticker-qr {
          background: white;
          padding: 6px;
          border-radius: 6px;
          border: 1.5px solid #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .sticker-code {
          font-size: 1em;
          font-weight: 800;
          color: #1e293b;
          letter-spacing: .5px;
          text-align: center;
          margin-top: 2px;
        }
        .sticker-model {
          font-size: .78em;
          font-weight: 600;
          color: #64748b;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          max-width: 100%;
          text-overflow: ellipsis;
        }
        .sticker-status {
          font-size: .65em;
          font-weight: 800;
          padding: 2px 10px;
          border-radius: 100px;
          border: 1.5px solid;
          white-space: nowrap;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .sticker-place {
          font-size: .62em;
          font-weight: 700;
          color: #94a3b8;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          max-width: 100%;
          text-overflow: ellipsis;
          padding: 0 4px;
        }

        /* Warning strip — Arabic legal style */
        .sticker-warn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px 8px;
          background: #1e293b;
          direction: rtl;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .sticker-warn-txt {
          font-size: .62em;
          font-weight: 700;
          color: #fcd34d;
          text-align: center;
          font-family: 'Cairo', sans-serif;
          line-height: 1.4;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        /* Default copies control in settings */
        .default-copies-ctrl { display: flex; gap: 4px; align-items: center; }

        /* ══════════════════════════════════════════════════
                           PRINT
        ══════════════════════════════════════════════════ */
        .print-zone { display: none; }

        @media print {
          @page { size: A4 portrait; margin: 8mm; }
          html, body {
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          .no-print { display: none !important; }
          .print-zone {
            display: grid !important;
            gap: 5mm;
            align-items: start;
          }
          .sticker {
            box-shadow: none !important;
            border: 1px solid #d1d5db !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .sticker-top {
            background: ${PYRA_ORANGE} !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .sticker-warn {
            background: #0f172a !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .sticker-warn-bar { color: ${PYRA_ORANGE} !important; }
          .sticker-warn-txt  { color: #94a3b8 !important; }
          .sticker-status {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
    </>
  );
}
