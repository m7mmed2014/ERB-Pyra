import Layout from '@/components/Layout';
import { useState, useEffect, useRef } from 'react';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './api/auth/[...nextauth]';
import { Network, Activity, Settings, Download, Printer, Plus, X, Server, Trash2, Edit2, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { motion, AnimatePresence } from 'framer-motion';

const PORT_TYPES = [
  { id: 'uplink', label: 'Uplink / Trunk', color: '#3b82f6', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  { id: 'server', label: 'Server', color: '#ea580c', bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200' },
  { id: 'device', label: 'Workstation', color: '#16a34a', bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
  { id: 'ap', label: 'Access Point/WiFi', color: '#0d9488', bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200' },
  { id: 'switch', label: 'Sub-Switch', color: '#9333ea', bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
  { id: 'network', label: 'Outlet/Wall', color: '#d97706', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
  { id: 'empty', label: 'Empty', color: '#94a3b8', bg: 'bg-slate-50', text: 'text-slate-500', border: 'border-slate-200' },
];

const b = (count, overrides) => {
  const arr = Array.from({length:count}, (_,i) => ({type:'empty', label:'Available/Unpatched', ip:'', mac:'', notes:''}));
  overrides.forEach(o => { arr[o.i] = {...arr[o.i], ...o}; });
  return arr;
};

const defaultData = () => ({
  companyName: 'Pro Pyramakerz Global',
  docRev: '2.0',
  showEmptyPorts: false,
  switches: [
    {
      id: 'sw_core', name: 'MAIN CORE SWITCH (48-Port)', unitId: 'SW-CORE-G',
      portCount: 48, location: 'Ground Floor Server Room', brand: 'Cisco Catalyst', status: 'online',
      ports: b(48, [
        {i:0, type:'server', label:'Main DC Server'}, {i:1, type:'server', label:'Backup NAS'},
        {i:24, type:'uplink', label:'Uplink to Floor 1'},
        {i:25, type:'uplink', label:'Uplink to Floor 2'},
        {i:26, type:'uplink', label:'Uplink to Floor 3'},
      ])
    },
    {
      id: 'sw_f1', name: 'ACCESS SWITCH F1 (24-Port)', unitId: 'SW-ACC-1',
      portCount: 24, location: '1st Floor IT Cabinet', brand: 'Cisco Access', status: 'online',
      ports: b(24, [
        {i:0, type:'ap', label:'F1 WiFi AP-Main'}, {i:1, type:'device', label:'Reception PC'},
        {i:2, type:'device', label:'HR PC 01'}, {i:3, type:'device', label:'HR PC 02'},
        {i:23, type:'uplink', label:'Link to Core (Port 25)'}
      ])
    },
    {
      id: 'sw_f2', name: 'ACCESS SWITCH F2 (24-Port)', unitId: 'SW-ACC-2',
      portCount: 24, location: '2nd Floor Sales', brand: 'Cisco Access', status: 'online',
      ports: b(24, [
        {i:0, type:'ap', label:'F2 WiFi AP-Left'}, {i:1, type:'ap', label:'F2 WiFi AP-Right'}, 
        {i:2, type:'device', label:'Sales PC 01'}, {i:3, type:'device', label:'Sales PC 02'},
        {i:4, type:'device', label:'Sales PC 03'},
        {i:23, type:'uplink', label:'Link to Core (Port 26)'}
      ])
    },
    {
      id: 'sw_f3', name: 'ACCESS SWITCH F3 (24-Port)', unitId: 'SW-ACC-3',
      portCount: 24, location: '3rd Floor Dev', brand: 'Mikrotik Cloud', status: 'online',
      ports: b(24, [
        {i:0, type:'device', label:'Developer PC 1'}, {i:1, type:'device', label:'Developer PC 2'},
        {i:2, type:'device', label:'Developer PC 3'}, {i:5, type:'ap', label:'F3 WiFi AP-Center'},
        {i:23, type:'uplink', label:'Link to Core (Port 27)'}
      ])
    }
  ],
  activities: [
    {time:'09:00', event:'System Initialized', device:'System', status:'ok'}
  ]
});

export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (!session) return { redirect: { destination: '/login', permanent: false } };
  
  if (session.user.role === 'employee') {
    return { redirect: { destination: '/my-assets', permanent: false } };
  }

  return { props: { isAdmin: session.user.role === 'admin' } };
}

export default function NetworkMap({ isAdmin }) {
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Modals
  const [swModal, setSwModal] = useState({ open: false, data: null });
  const [portModal, setPortModal] = useState({ open: false, swId: '', idx: 0, data: null });
  const [portTypeUI, setPortTypeUI] = useState('empty');

  const canvasRef = useRef(null);
  const topoRef = useRef({ scale: 1, offX: 0, offY: 0, dragging: false, last: {x:0, y:0}, nodes: [] });

  useEffect(() => {
    const saved = localStorage.getItem('pyra_network_state');
    if (saved) {
      try { setState(JSON.parse(saved)); } catch(e) { setState(defaultData()); }
    } else {
      setState(defaultData());
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (state && mounted) {
      localStorage.setItem('pyra_network_state', JSON.stringify(state));
    }
  }, [state, mounted]);

  useEffect(() => {
    if (activeTab === 'topology' && state) {
      setTimeout(layoutTopology, 50); // wait for render
    }
  }, [activeTab]);

  if (!mounted || !state) return null;

  const logActivity = (event, device) => {
    const now = new Date();
    const time = now.getHours().toString().padStart(2,'0')+':'+now.getMinutes().toString().padStart(2,'0');
    setState(s => {
      const activities = [{time, event, device, status:'ok'}, ...s.activities].slice(0, 50);
      return { ...s, activities };
    });
  };

  const layoutTopology = () => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    const W = canvas.parentElement.clientWidth;
    const H = 500;
    canvas.width = W; canvas.height = H;
    
    const n = state.switches.length;
    topoRef.current.nodes = state.switches.map((sw, i) => {
      // Circular layout
      const angle = (i / Math.max(n,1)) * Math.PI * 2 - Math.PI/2;
      const r = Math.min(W,H) * 0.35;
      return { sw, x: W/2 + r*Math.cos(angle) - 100, y: H/2 + r*Math.sin(angle) - 40, w: 200, h: 80 };
    });
    if(n===1) { topoRef.current.nodes[0].x = W/2 - 100; topoRef.current.nodes[0].y = H/2 - 40; }
    drawTopology();
  };

  const drawTopology = () => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);
    
    const tr = topoRef.current;
    ctx.save();
    ctx.translate(tr.offX, tr.offY);
    ctx.scale(tr.scale, tr.scale);

    // Draw Links
    tr.nodes.forEach((node, i) => {
      node.sw.ports.forEach(p => {
        if(p.type === 'uplink') {
          // Draw line to core or other nodes (simplification: draw to center)
          const isCore = node.sw.unitId.includes('CORE');
          tr.nodes.forEach((tnode, j) => {
            if (i !== j && (tnode.sw.unitId.includes('CORE') || isCore)) {
              ctx.beginPath();
              ctx.moveTo(node.x+node.w/2, node.y+node.h/2);
              ctx.lineTo(tnode.x+tnode.w/2, tnode.y+tnode.h/2);
              ctx.strokeStyle = '#3b82f6';
              ctx.lineWidth = 2;
              ctx.setLineDash([8,4]);
              ctx.stroke();
              ctx.setLineDash([]);
            }
          });
        }
      });
    });

    // Draw Nodes
    tr.nodes.forEach(node => {
      const sw = node.sw;
      const x=node.x, y=node.y, w=node.w, h=node.h;
      
      const isOnline = sw.status === 'online';
      
      // shadow & bg
      ctx.shadowColor = 'rgba(0,0,0,0.1)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = isOnline ? '#3b82f6' : '#ef4444';
      ctx.lineWidth = 2;
      
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 12);
      ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;

      // header
      ctx.fillStyle = isOnline ? '#eff6ff' : '#fef2f2';
      ctx.beginPath();
      ctx.roundRect(x, y, w, 24, [12, 12, 0, 0]);
      ctx.fill();

      // Text
      ctx.fillStyle = isOnline ? '#2563eb' : '#dc2626';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(sw.unitId, x+12, y+16);

      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 12px sans-serif';
      const nameShort = sw.name.length>22 ? sw.name.slice(0,20)+'…' : sw.name;
      ctx.fillText(nameShort, x+12, y+42);

      ctx.fillStyle = '#64748b';
      ctx.font = '10px monospace';
      ctx.fillText(sw.location, x+12, y+56);

      // Usage bar
      const used = sw.ports.filter(p=>p.type!=='empty').length;
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(x+12, y+64, w-24, 6);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(x+12, y+64, (used/Math.max(1, sw.portCount))*(w-24), 6);
    });
    ctx.restore();
  };

  const handleTopoMousedown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left - topoRef.current.offX) / topoRef.current.scale;
    const my = (e.clientY - rect.top - topoRef.current.offY) / topoRef.current.scale;
    const node = topoRef.current.nodes.find(n => mx>=n.x && mx<=n.x+n.w && my>=n.y && my<=n.y+n.h);
    topoRef.current.dragging = true;
    topoRef.current.dragNode = node || null;
    topoRef.current.last = { x: e.clientX, y: e.clientY };
  };

  const handleTopoMousemove = (e) => {
    if(!topoRef.current.dragging) return;
    const dx = e.clientX - topoRef.current.last.x;
    const dy = e.clientY - topoRef.current.last.y;
    if(topoRef.current.dragNode) {
      topoRef.current.dragNode.x += dx / topoRef.current.scale;
      topoRef.current.dragNode.y += dy / topoRef.current.scale;
    } else {
      topoRef.current.offX += dx;
      topoRef.current.offY += dy;
    }
    topoRef.current.last = { x: e.clientX, y: e.clientY };
    drawTopology();
  };

  const exportExcel = () => {
    const data = [];
    state.switches.forEach(sw => {
      sw.ports.forEach((p, i) => {
        data.push({
          'Switch Unit ID': sw.unitId,
          'Switch Name': sw.name,
          'Location': sw.location,
          'Port Number': i + 1,
          'Connection Type': PORT_TYPES.find(t=>t.id===p.type).label,
          'Device / Label': p.label,
          'IP Address': p.ip || '',
          'MAC Address': p.mac || '',
          'Notes': p.notes || ''
        });
      });
    });
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Network Ports");
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buf]), `Network_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Switch Modal Logic
  const handleSaveSwitch = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const d = Object.fromEntries(fd);
    
    setState(s => {
      let sws = [...s.switches];
      if (swModal.data) {
        // Find and update
        const idx = sws.findIndex(x => x.id === swModal.data.id);
        const oldSw = sws[idx];
        let newPorts = oldSw.ports;
        if (oldSw.portCount !== parseInt(d.portCount)) {
          newPorts = Array.from({length: parseInt(d.portCount)}, (_,i) => oldSw.ports[i] || {type:'empty',label:'Available/Unpatched',ip:'',mac:'',notes:''});
        }
        sws[idx] = { ...oldSw, ...d, portCount: parseInt(d.portCount), ports: newPorts };
        logActivity(`Updated switch ${d.unitId}`, d.unitId);
      } else {
        sws.push({
          id: 'sw_' + Date.now(),
          ...d,
          portCount: parseInt(d.portCount),
          ports: b(parseInt(d.portCount), [])
        });
        logActivity(`Added new switch ${d.unitId}`, d.unitId);
      }
      return { ...s, switches: sws };
    });
    setSwModal({ open: false, data: null });
  };

  const handleSavePort = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const d = Object.fromEntries(fd);
    
    setState(s => {
      let sws = [...s.switches];
      const swIdx = sws.findIndex(x => x.id === portModal.swId);
      const sw = { ...sws[swIdx] };
      sw.ports = [...sw.ports];
      
      // Keep base fields + specific dynamic fields inside `notes` or as unique properties
      // Actually, since we parse d, we can just save `d` inside the port object.
      sw.ports[portModal.idx] = {
        type: portTypeUI,
        label: d.label || 'Available/Unpatched',
        ip: d.ip || '',
        mac: d.mac || '',
        notes: d.notes || '',
        ...d // spreads dynamic fields like ssid, apPassword, serverOS, etc.
      };
      
      sws[swIdx] = sw;
      logActivity(`Modified Port ${portModal.idx+1} on ${sw.unitId}`, sw.unitId);
      return { ...s, switches: sws };
    });
    setPortModal({ open: false });
  };

  // KPIs
  const totalSw = state.switches.length;
  let usedPorts = 0, totalPorts = 0, devCount = 0;
  state.switches.forEach(sw => {
    totalPorts += sw.portCount;
    sw.ports.forEach(p => {
      if(p.type !== 'empty') usedPorts++;
      if(p.type === 'device' || p.type === 'server' || p.type === 'ap') devCount++;
    });
  });

  return (
    <Layout>
      <div className="space-y-8 relative z-10 pb-20 print:p-0 print:space-y-4">
        
        {/* Header - Hidden in print */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 print:hidden">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-700 rounded-[1.5rem] flex items-center justify-center shadow-xl shadow-orange-600/30 text-white transform -rotate-3">
              <Network size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">
                Network <span className="text-orange-600">Map</span>
              </h1>
              <p className="text-slate-400 text-[10px] font-black tracking-[0.4em] uppercase mt-1">
                {state.companyName} IT Center
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={exportExcel} className="p-3 bg-white text-emerald-600 font-bold rounded-2xl border border-slate-100 shadow-sm hover:border-emerald-200 hover:shadow-emerald-50 transition-all flex items-center gap-2 text-xs uppercase tracking-widest">
              <Download size={16} /> Excel Extract
            </button>
            <button onClick={() => window.print()} className="p-3 bg-white text-blue-600 font-bold rounded-2xl border border-slate-100 shadow-sm hover:border-blue-200 hover:shadow-blue-50 transition-all flex items-center gap-2 text-xs uppercase tracking-widest">
              <Printer size={16} /> Export PDF
            </button>
            {isAdmin && (
              <button onClick={() => setSwModal({ open: true, data: null })} className="px-6 py-3 bg-orange-600 text-white font-black rounded-2xl shadow-xl shadow-orange-600/20 hover:scale-105 transition-all flex items-center gap-2 text-xs uppercase tracking-widest">
                <Plus size={16} /> Add Switch
              </button>
            )}
          </div>
        </div>

        {/* Tabs - Hidden in print */}
        <div className="flex flex-wrap gap-2 py-2 border-b border-slate-200 print:hidden">
          {[
            { id: 'overview', label: 'Dashboard', icon: Activity },
            { id: 'topology', label: 'Topology Map', icon: Network },
            { id: 'switches', label: 'Switches', icon: Server },
            { id: 'report', label: 'Inventory Report', icon: FileText }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold text-sm transition-all ${activeTab === t.id ? 'bg-white text-orange-600 border-t-2 border-orange-600 shadow-[0_-4px_10px_rgba(0,0,0,0.02)]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        {/* --- TAB: OVERVIEW --- */}
        {activeTab === 'overview' && (
          <div className="space-y-8 print:hidden">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-4">Total Switches</p>
                <div className="text-4xl font-black text-slate-900 italic mb-2">{totalSw}</div>
                <p className="text-xs text-emerald-500 font-bold">{state.switches.filter(s=>s.status==='online').length} Online</p>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-4">Used Ports</p>
                <div className="text-4xl font-black text-blue-600 italic mb-2">{usedPorts}</div>
                <p className="text-xs text-slate-500 font-bold">out of {totalPorts} ports</p>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-4">Active Devices & APs</p>
                <div className="text-4xl font-black text-orange-600 italic mb-2">{devCount}</div>
                <p className="text-xs text-slate-500 font-bold">Connected across floors</p>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-4">Port Utilization</p>
                <div className="text-4xl font-black text-purple-600 italic mb-2">{totalPorts ? Math.round((usedPorts/totalPorts)*100) : 0}%</div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div className="bg-purple-500 h-full" style={{ width: `${totalPorts ? (usedPorts/totalPorts)*100 : 0}%` }}></div>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
              <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                <Activity size={18} className="text-orange-500" /> Recent Activity Log
              </h3>
              <div className="space-y-4">
                {state.activities.slice(0, 10).map((a, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 text-sm">{a.event}</span>
                      <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{a.time} - {a.device}</span>
                    </div>
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 font-bold text-xs rounded-lg">{a.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- TAB: TOPOLOGY --- */}
        <div className={activeTab === 'topology' ? 'block print:hidden' : 'hidden'}>
          <div className="bg-white border border-slate-100 p-2 rounded-[2rem] shadow-sm relative">
            <div className="absolute top-6 left-6 z-10 flex flex-col gap-2">
              <button onClick={() => { topoRef.current.scale *= 1.2; drawTopology(); }} className="w-10 h-10 bg-white shadow border border-slate-100 rounded-xl font-bold flex items-center justify-center text-slate-500 hover:text-orange-600 transition-colors">+</button>
              <button onClick={() => { topoRef.current.scale *= 0.8; drawTopology(); }} className="w-10 h-10 bg-white shadow border border-slate-100 rounded-xl font-bold flex items-center justify-center text-slate-500 hover:text-orange-600 transition-colors">-</button>
              <button onClick={() => { topoRef.current.scale = 1; topoRef.current.offX=0; topoRef.current.offY=0; drawTopology(); }} className="w-10 h-10 bg-white shadow border border-slate-100 rounded-xl font-bold flex items-center justify-center text-slate-500 hover:text-orange-600 transition-colors">↺</button>
            </div>
            <div className="overflow-hidden rounded-[1.5rem] bg-slate-50/50">
              <canvas 
                ref={canvasRef} 
                onMouseDown={handleTopoMousedown}
                onMouseMove={handleTopoMousemove}
                onMouseUp={() => topoRef.current.dragging = false}
                onMouseLeave={() => topoRef.current.dragging = false}
                className="w-full cursor-grab active:cursor-grabbing"
              />
            </div>
          </div>
        </div>

        {/* --- TAB: SWITCHES --- */}
        <div className={activeTab === 'switches' ? 'block print:hidden' : 'hidden'}>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {state.switches.map((sw) => (
              <div key={sw.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                {/* Switch Header */}
                <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-start">
                  <div>
                    <h3 className="font-black text-slate-900 text-lg tracking-tight uppercase flex items-center gap-3">
                      <Server size={20} className="text-orange-600" /> {sw.name}
                    </h3>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">
                      {sw.unitId} • {sw.location} • {sw.brand}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {isAdmin && (
                      <>
                        <button onClick={() => setSwModal({ open: true, data: sw })} className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-blue-600"><Edit2 size={16}/></button>
                        <button onClick={() => {
                          if(confirm('Delete this switch?')) {
                            setState(s => ({...s, switches: s.switches.filter(x=>x.id!==sw.id) }));
                          }
                        }} className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-red-600"><Trash2 size={16}/></button>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Ports Map */}
                <div className="p-6">
                  <div className="flex flex-wrap gap-2">
                    {sw.ports.map((p, i) => {
                      const t = PORT_TYPES.find(x => x.id === p.type);
                      return (
                        <div key={i} className="group relative">
                          <button 
                            onClick={() => {
                              if (isAdmin) {
                                setPortTypeUI(p.type || 'empty');
                                setPortModal({ open: true, swId: sw.id, idx: i, data: p });
                              }
                            }}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-[11px] border-2 transition-transform hover:scale-110 shadow-sm ${t.bg} ${t.text} ${t.border}`}
                          >
                            {i+1}
                          </button>
                          
                          {/* Tooltip */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-slate-900 text-white text-xs rounded-xl p-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                            <p className="font-bold text-orange-400 mb-1">Port {i+1} - {t.label}</p>
                            <p className="break-words">{p.label}</p>
                            {p.ip && <p className="text-emerald-400 font-mono mt-1">{p.ip}</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {/* Legends */}
                <div className="p-4 bg-slate-50 mt-auto border-t border-slate-100 flex flex-wrap gap-x-4 gap-y-2 justify-center">
                  {PORT_TYPES.filter(t => t.id !== 'empty').map(t => (
                    <div key={t.id} className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-500 tracking-wider">
                      <span className={`w-3 h-3 rounded bg-white border-2 ${t.border}`}></span> {t.label}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* --- TAB: REPORT (PRINT FRIENDLY) --- */}
        <div className={activeTab === 'report' ? 'block' : 'hidden print:block'}>
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden print:border-none print:shadow-none print:rounded-none">
            <div className="p-10 border-b border-slate-100 print:text-center print:border-b-2 print:border-slate-800">
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">{state.companyName}</h2>
              <p className="text-sm font-black text-slate-400 tracking-[0.4em] uppercase mt-2">Network Infrastructure Report - Rev {state.docRev}</p>
              <p className="text-xs text-slate-400 mt-1">Generated: {new Date().toLocaleDateString('en-GB')}</p>
            </div>
            
            <div className="p-10 space-y-12">
              {state.switches.map(sw => (
                <div key={sw.id} className="print:break-inside-avoid">
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-widest flex items-center gap-2 mb-4 border-l-4 border-orange-500 pl-4">
                    {sw.name} <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded ml-2">{sw.unitId}</span> - {sw.location}
                  </h3>
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-black uppercase tracking-widest text-[10px]">
                        <th className="p-3 rounded-tl-xl border-b">Port #</th>
                        <th className="p-3 border-b">Type</th>
                        <th className="p-3 border-b">Connected Device / Label</th>
                        <th className="p-3 border-b">IP Address</th>
                        <th className="p-3 border-b">MAC Address</th>
                        <th className="p-3 rounded-tr-xl border-b">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sw.ports.filter(p => state.showEmptyPorts || p.type !== 'empty').map((p, i) => {
                        const t = PORT_TYPES.find(x => x.id === p.type);
                        return (
                          <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                            <td className="p-3 font-bold text-slate-900">P{i+1}</td>
                            <td className="p-3">
                              <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${t.bg} ${t.text}`}>
                                {t.label}
                              </span>
                            </td>
                            <td className="p-3 ">{p.label}</td>
                            <td className="p-3 font-mono text-xs">{p.ip || '-'}</td>
                            <td className="p-3 font-mono text-xs">{p.mac || '-'}</td>
                            <td className="p-3 text-xs text-slate-500">{p.notes || '-'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* MODAL: ADD/EDIT SWITCH */}
      <AnimatePresence>
        {swModal.open && isAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSwModal({ open: false, data: null })} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-black text-slate-900 uppercase tracking-widest text-lg">{swModal.data ? 'Edit Switch' : 'Add New Switch'}</h3>
                <button onClick={() => setSwModal({ open: false, data: null })} className="p-2 hover:bg-slate-200 rounded-xl"><X size={20}/></button>
              </div>
              <form onSubmit={handleSaveSwitch} className="p-6 space-y-4">
                <input type="hidden" name="id" value={swModal.data?.id || ''} />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Label / Name</label>
                    <input name="name" defaultValue={swModal.data?.name || ''} required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-orange-500" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Unit ID</label>
                    <input name="unitId" defaultValue={swModal.data?.unitId || ''} required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-orange-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Port Count</label>
                    <select name="portCount" defaultValue={swModal.data?.portCount || '24'} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-orange-500">
                      <option value="8">8 Ports</option>
                      <option value="16">16 Ports</option>
                      <option value="24">24 Ports</option>
                      <option value="48">48 Ports</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Location</label>
                    <input name="location" defaultValue={swModal.data?.location || ''} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-orange-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Brand</label>
                    <input name="brand" defaultValue={swModal.data?.brand || ''} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-orange-500" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Status</label>
                    <select name="status" defaultValue={swModal.data?.status || 'online'} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-orange-500">
                      <option value="online">Online</option>
                      <option value="offline">Offline</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="w-full mt-4 py-4 rounded-xl bg-orange-600 text-white font-black uppercase tracking-widest text-xs hover:bg-orange-700 transition-colors">Save Switch</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {portModal.open && isAdmin && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 print:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPortModal({ open: false })} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
                <h3 className="font-black text-slate-900 uppercase tracking-widest text-lg">Port #{portModal.idx + 1} Settings</h3>
                <button onClick={() => setPortModal({ open: false })} className="p-2 hover:bg-slate-200 rounded-xl"><X size={20}/></button>
              </div>
              <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="port-form" onSubmit={handleSavePort} className="space-y-6">
                  
                  {/* Port Type */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 flex items-center gap-2">🕹️ Connection Type</label>
                    <select 
                      name="type" 
                      value={portTypeUI}
                      onChange={(e) => setPortTypeUI(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-orange-500 shadow-sm"
                    >
                      {PORT_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                    </select>
                  </div>

                  {/* Universal Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Device Model / Label</label>
                      <input name="label" defaultValue={portModal.data?.label || ''} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-orange-500" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Static IP (Optional)</label>
                      <input name="ip" defaultValue={portModal.data?.ip || ''} placeholder="192.168..." className="w-full font-mono bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-orange-500" />
                    </div>
                  </div>

                  {/* --- DYNAMIC IT FIELDS --- */}
                  
                  {/* 1. Access Point (WiFi) Fields */}
                  {portTypeUI === 'ap' && (
                    <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} className="bg-teal-50 p-4 rounded-2xl border border-teal-100 space-y-4">
                      <h4 className="font-black text-teal-800 text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">📡 WiFi Configuration</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-bold text-teal-600 block mb-1">SSID Number/Name</label><input name="ssid" defaultValue={portModal.data?.ssid||''} placeholder="Pyramakerz-WIFI" className="w-full bg-white border border-teal-200 rounded-xl p-2.5 text-xs font-bold outline-none" /></div>
                        <div><label className="text-[10px] font-bold text-teal-600 block mb-1">Access Password</label><input name="apPassword" type="text" defaultValue={portModal.data?.apPassword||''} placeholder="Admin@123" className="w-full bg-white border border-teal-200 rounded-xl p-2.5 text-xs font-mono outline-none" /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-bold text-teal-600 block mb-1">Frequency</label><select name="frequency" defaultValue={portModal.data?.frequency||'2.4/5GHz'} className="w-full bg-white border border-teal-200 rounded-xl p-2.5 text-xs outline-none"><option>2.4GHz Only</option><option>5GHz Only</option><option>Dual (2.4/5GHz)</option></select></div>
                        <div><label className="text-[10px] font-bold text-teal-600 block mb-1">VLAN ID</label><input name="vlan" type="number" defaultValue={portModal.data?.vlan||'1'} className="w-full bg-white border border-teal-200 rounded-xl p-2.5 text-xs font-mono outline-none" /></div>
                      </div>
                    </motion.div>
                  )}

                  {/* 2. Uplink / Switch Fields */}
                  {portTypeUI === 'uplink' && (
                    <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} className="bg-blue-50 p-4 rounded-2xl border border-blue-100 space-y-4">
                      <h4 className="font-black text-blue-800 text-[10px] uppercase tracking-widest mb-2">🔌 Trunk & Fiber Details</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-bold text-blue-600 block mb-1">Terminating Switch</label><input name="targetSwitch" defaultValue={portModal.data?.targetSwitch||''} placeholder="SW-CORE-01" className="w-full bg-white border border-blue-200 rounded-xl p-2.5 text-xs font-mono outline-none" /></div>
                        <div><label className="text-[10px] font-bold text-blue-600 block mb-1">Uplink Speed</label><select name="speed" defaultValue={portModal.data?.speed||'1G'} className="w-full bg-white border border-blue-200 rounded-xl p-2.5 text-xs font-bold outline-none"><option value="1G">1 Gbps</option><option value="10G">10 Gbps (Fiber)</option><option value="40G">40 Gbps (QSFP)</option></select></div>
                      </div>
                    </motion.div>
                  )}

                  {/* 3. Server Fields */}
                  {portTypeUI === 'server' && (
                    <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} className="bg-orange-50 p-4 rounded-2xl border border-orange-100 space-y-4">
                      <h4 className="font-black text-orange-800 text-[10px] uppercase tracking-widest mb-2">🗄️ Server/NAS Config</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-bold text-orange-600 block mb-1">Server Role</label><select name="serverRole" defaultValue={portModal.data?.serverRole||'General'} className="w-full bg-white border border-orange-200 rounded-xl p-2.5 text-xs font-bold outline-none"><option>Domain Controller</option><option>Database</option><option>Storage/NAS</option><option>Virtualization Host</option><option>General</option></select></div>
                        <div><label className="text-[10px] font-bold text-orange-600 block mb-1">OS Environment</label><select name="serverOS" defaultValue={portModal.data?.serverOS||'Windows'} className="w-full bg-white border border-orange-200 rounded-xl p-2.5 text-xs font-bold outline-none"><option>Windows Server</option><option>Linux Ubuntu/Debian</option><option>VMware ESXi</option><option>Disk Station / Synology</option></select></div>
                      </div>
                    </motion.div>
                  )}

                  {/* 4. Workstation / Outlets */}
                  {(portTypeUI === 'device' || portTypeUI === 'network') && (
                    <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-bold text-slate-500 block mb-1">MAC Address</label><input name="mac" defaultValue={portModal.data?.mac||''} placeholder="00:1A:..." className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs font-mono outline-none" /></div>
                        <div><label className="text-[10px] font-bold text-slate-500 block mb-1">AnyDesk ID</label><input name="anydesk" defaultValue={portModal.data?.anydesk||''} placeholder="123 456 789" className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs font-mono outline-none" /></div>
                      </div>
                    </motion.div>
                  )}

                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">General Notes</label>
                    <textarea name="notes" defaultValue={portModal.data?.notes || ''} placeholder="Any manual cabling notes..." className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-orange-500 min-h-[80px] resize-none"></textarea>
                  </div>

                </form>
              </div>
              <div className="p-6 border-t border-slate-100 shrink-0 bg-white">
                <button type="submit" form="port-form" className="w-full py-4 rounded-xl bg-orange-600 text-white font-black uppercase tracking-widest text-xs hover:bg-orange-700 transition-colors">
                  Save Port Data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </Layout>
  );
}
