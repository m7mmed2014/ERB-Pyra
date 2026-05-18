import {
  X, Save, User, MapPin, Cpu, HardDrive, Monitor, Wifi, Lock, FileText, Tag, Receipt, Send
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import QRCode from 'react-qr-code';
import { LOCATIONS, STATUSES } from '@/utils/constants';
import { useSession } from 'next-auth/react';
import { generateHandoverPDF, generateTransferPDF } from '@/utils/generatePDF';

export default function AssetModal({ asset, onClose }) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(asset);
  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [transferDetails, setTransferDetails] = useState({
    fromLocation: asset.location || '',
    toLocation: '',
    fromEmployee: asset.employee || '',
    toEmployee: '',
  });

  // Lock body scroll and snap viewport to top when modal opens
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Scroll the main content area to top so modal is fully visible
    const main = document.querySelector('main');
    if (main) main.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handleSave = async () => {
    setLoading(true);
    await fetch('/api/assets', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setEditing(false);
    window.location.reload();
  };

  const Row = ({ icon, label, field, type = 'text', select }) => (
    <div className="flex items-start gap-4 py-4 border-b border-slate-50 last:border-0">
      <div className="text-orange-500 mt-1 shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">{label}</p>
        {editing && isAdmin ? (
          select ? (
            <select
              value={form[field] || ''}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2 px-4 text-slate-900 font-bold text-sm outline-none focus:border-orange-500 transition-all appearance-none"
            >
              <option value="">Select...</option>
              {select.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : (
            <input
              type={type}
              value={form[field] || ''}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2 px-4 text-slate-900 font-bold text-sm outline-none focus:border-orange-500 transition-all"
            />
          )
        ) : (
          <p className="text-slate-800 font-bold text-sm truncate">{asset[field] || '—'}</p>
        )}
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-start justify-center p-4 pt-6 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: -20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: -20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl border border-slate-100 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-50 p-8 flex items-center justify-between rounded-t-[2.5rem] z-10">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter italic">#{asset.code}</h2>
            <p className="text-orange-600 font-bold text-sm">{asset.model}</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => setShowQR(!showQR)}
              className="px-4 py-3 rounded-2xl bg-slate-50 text-slate-500 font-black text-xs tracking-widest uppercase hover:bg-slate-100 transition-all"
            >
              QR
            </button>
            {/* Generate Handover Receipt */}
            {isAdmin && asset.employee && (
              <button
                onClick={() =>
                  generateHandoverPDF(asset, {
                    name: asset.employee,
                    department: asset.location || 'N/A',
                  })
                }
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-50 text-blue-600 font-black text-xs tracking-widest uppercase hover:bg-blue-100 transition-all"
              >
                <Receipt size={14} /> RECEIPT
              </button>
            )}
            {isAdmin && (
              <button
                onClick={() => {
                  setTransferring(!transferring);
                  setEditing(false);
                }}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-xs tracking-widest uppercase transition-all ${
                  transferring ? 'bg-slate-100 text-slate-600' : 'bg-purple-50 text-purple-600 hover:bg-purple-100'
                }`}
              >
                <Send size={14} /> {transferring ? 'CANCEL' : 'TRANSFER'}
              </button>
            )}
            {isAdmin && (
              <button
                onClick={() => {
                  setEditing(!editing);
                  setTransferring(false);
                }}
                className={`px-6 py-3 rounded-2xl font-black text-xs tracking-widest uppercase transition-all ${
                  editing ? 'bg-slate-100 text-slate-600' : 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                }`}
              >
                {editing ? 'CANCEL' : 'EDIT'}
              </button>
            )}
            {editing && isAdmin && (
              <button
                onClick={handleSave}
                disabled={loading}
                className="px-6 py-3 rounded-2xl bg-orange-600 text-white font-black text-xs tracking-widest uppercase shadow-lg flex items-center gap-2"
              >
                <Save size={14} /> {loading ? 'SAVING...' : 'SAVE'}
              </button>
            )}
            <button onClick={onClose} className="p-3 rounded-2xl bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        {transferring ? (
          <div className="p-8 space-y-6">
            <h3 className="text-xl font-black text-slate-900">Transfer Asset</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1 block">From Location</label>
                <input type="text" readOnly value={transferDetails.fromLocation} className="w-full bg-slate-100 border border-slate-200 rounded-xl py-3 px-4 text-slate-500 font-bold text-sm outline-none cursor-not-allowed" />
              </div>
              <div>
                <label className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1 block">To Location</label>
                <select
                  value={transferDetails.toLocation}
                  onChange={(e) => setTransferDetails({ ...transferDetails, toLocation: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 px-4 text-slate-900 font-bold text-sm outline-none focus:border-purple-500 transition-all appearance-none"
                >
                  <option value="">Select Location...</option>
                  {LOCATIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1 block">From Employee</label>
                <input type="text" readOnly value={transferDetails.fromEmployee} className="w-full bg-slate-100 border border-slate-200 rounded-xl py-3 px-4 text-slate-500 font-bold text-sm outline-none cursor-not-allowed" />
              </div>
              <div>
                <label className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1 block">To Employee</label>
                <input
                  type="text"
                  placeholder="New Employee (Optional)"
                  value={transferDetails.toEmployee}
                  onChange={(e) => setTransferDetails({ ...transferDetails, toEmployee: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 px-4 text-slate-900 font-bold text-sm outline-none focus:border-purple-500 transition-all"
                />
              </div>
            </div>
            
            <button
              onClick={async () => {
                if (!transferDetails.toLocation) {
                  alert("Please select a destination location.");
                  return;
                }
                
                // Generate PDF First
                generateTransferPDF(asset, transferDetails);
                
                // Update Asset in DB
                setLoading(true);
                await fetch('/api/assets', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    ...asset,
                    location: transferDetails.toLocation,
                    employee: transferDetails.toEmployee,
                  }),
                });
                setLoading(false);
                window.location.reload();
              }}
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs tracking-widest uppercase shadow-lg shadow-purple-500/30 hover:shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2"
            >
              <Send size={16} /> {loading ? 'PROCESSING...' : 'CONFIRM TRANSFER & PRINT RECEIPT'}
            </button>
          </div>
        ) : (
        <div className="p-8 space-y-1">
          <Row icon={<User size={14} />} label="Employee" field="employee" />
          <Row icon={<MapPin size={14} />} label="Location" field="location" select={LOCATIONS} />
          <Row icon={<Tag size={14} />} label="Status" field="status" select={STATUSES} />
          <Row icon={<Cpu size={14} />} label="CPU" field="cpu" />
          <Row icon={<HardDrive size={14} />} label="RAM" field="ram" />
          <Row icon={<HardDrive size={14} />} label="SSD" field="ssd" />
          <Row icon={<HardDrive size={14} />} label="HDD" field="hdd" />
          <Row icon={<Monitor size={14} />} label="Monitor" field="monitor" />
          <Row icon={<Wifi size={14} />} label="MAC Address" field="mac" />
          <Row icon={<Cpu size={14} />} label="OS" field="os" />
          {isAdmin && <Row icon={<Lock size={14} />} label="Password" field="password" type="password" />}
          <Row icon={<FileText size={14} />} label="Notes" field="notes" />

          {/* QR Code Section */}
          {showQR && (
            <div className="pt-6 flex flex-col items-center gap-4 border-t border-slate-100 mt-4">
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Asset QR Code</p>
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-inner">
                <QRCode
                  value={`CODE:${asset.code}|MODEL:${asset.model}|USER:${asset.employee || 'Stock'}|LOC:${asset.location}`}
                  size={160}
                  fgColor="#ea580c"
                />
              </div>
              <p className="text-[10px] text-slate-400 font-mono text-center max-w-xs">
                {asset.code} — {asset.model}
              </p>
              <button
                onClick={() => window.print()}
                className="text-xs font-black text-orange-600 uppercase tracking-widest hover:underline"
              >
                Print QR
              </button>
            </div>
          )}
        </div>
        )}
      </motion.div>
    </motion.div>
  );
}
