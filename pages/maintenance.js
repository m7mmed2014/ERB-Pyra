import Layout from '@/components/Layout';
import { useState } from 'react';
import { getAssets, getMaintenanceTickets, getMyAssetsByEmail } from '@/utils/notion';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './api/auth/[...nextauth]';
import { useRouter } from 'next/router';
import {
  Wrench, Send, RefreshCcw, CheckCircle, FileText, User, MapPin, 
  Mail, Laptop, Tag, Plus, X, Search, Activity, Archive, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (!session) return { redirect: { destination: '/login', permanent: false } };

  const isAdmin = session.user.role === 'admin';
  const email = session.user.email;
  
  const assets = isAdmin ? await getAssets() : await getMyAssetsByEmail(email);
  const tickets = await getMaintenanceTickets(isAdmin ? null : email);

  return { props: { assets, tickets, isAdmin, sessionUser: JSON.parse(JSON.stringify(session.user)) } };
}

export default function Maintenance({ assets, tickets: initialTickets, isAdmin, sessionUser }) {
  const [tickets, setTickets] = useState(initialTickets);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();
  
  const defaultForm = {
    id: null,
    employeeName: isAdmin ? '' : sessionUser?.name || '',
    email: isAdmin ? '' : sessionUser?.email || '',
    assetCode: '',
    requestType: 'Hardware Issue',
    city: 'Alexandria (Head Office)',
    department: '',
    status: 'Not started',
  };

  const [form, setForm] = useState(defaultForm);

  const stats = {
    total: tickets.length,
    pending: tickets.filter(t => t.status?.toLowerCase().includes('started') || t.status?.toLowerCase().includes('open')).length,
    active: tickets.filter(t => t.status?.toLowerCase().includes('progress')).length,
    done: tickets.filter(t => t.status?.toLowerCase().includes('done') || t.status?.toLowerCase().includes('resolv')).length,
  };

  const filteredTickets = tickets.filter(t => 
    t.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.issueId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const method = form.id ? 'PUT' : 'POST';
    
    const res = await fetch('/api/maintenance-tickets', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    
    if (res.ok) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setModalOpen(false);
        setForm(defaultForm);
        router.replace(router.asPath, undefined, { scroll: false });
      }, 1500);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Failed to submit ticket. Ensure NOTION_MAINTENANCE_DB_ID is set.');
    }
    setLoading(false);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleEditTicket = (t) => {
    let assetCode = '';
    let name = t.employeeName;
    const assetMatch = t.employeeName.match(/\[Asset: (.*?)\]/);
    if (assetMatch) {
      assetCode = assetMatch[1];
      name = t.employeeName.replace(assetMatch[0], '').trim();
    }

    setForm({
      id: t.id,
      assetCode,
      employeeName: name,
      email: t.email,
      requestType: t.requestType,
      city: t.city,
      department: t.department,
      status: t.status,
    });
    setModalOpen(true);
  };

  const openNewModal = () => {
    setForm(defaultForm);
    setError('');
    setSubmitted(false);
    setModalOpen(true);
  };

  const getStatusStyle = (status) => {
    if (status?.toLowerCase() === 'done') return 'bg-emerald-50 text-emerald-600 border-emerald-200';
    if (status?.toLowerCase() === 'in progress') return 'bg-blue-50 text-blue-600 border-blue-200';
    return 'bg-slate-50 text-slate-600 border-slate-200';
  };

  return (
    <Layout>
      <div className="space-y-10 relative z-10 pb-20">
        
        {/* Header & Button */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-700 rounded-[1.5rem] flex items-center justify-center shadow-xl shadow-orange-600/30 text-white transform -rotate-3 hover:rotate-0 transition-transform cursor-default">
              <Wrench size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">
                IT <span className="text-orange-600">Ticketing</span>
              </h1>
              <p className="text-slate-400 text-[10px] font-black tracking-[0.4em] uppercase mt-1">
                Pro Pyramakerz Global
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative group flex-1 md:w-64">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-orange-600 transition-colors" size={18} />
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-100 rounded-2xl py-4 pl-12 pr-6 text-slate-900 font-bold text-sm focus:border-orange-500 outline-none shadow-sm transition-all"
              />
            </div>
            <button
              onClick={openNewModal}
              className="shrink-0 px-8 py-4 bg-orange-600 text-white font-black rounded-2xl shadow-xl shadow-orange-600/20 hover:scale-105 transition-all flex items-center gap-3 text-xs uppercase tracking-widest active:scale-95"
            >
              <Plus strokeWidth={3} size={18} /> New Ticket
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Tickets" count={stats.total} icon={<Archive size={24} />} color="text-slate-700 bg-slate-50 border-slate-200" />
          <StatCard title="Not Started" count={stats.pending} icon={<Clock size={24} />} color="text-slate-500 bg-white border-slate-200" />
          <StatCard title="In Progress" count={stats.active} icon={<Activity size={24} />} color="text-blue-600 bg-blue-50 border-blue-200" />
          <StatCard title="Done/Resolved" count={stats.done} icon={<CheckCircle size={24} />} color="text-emerald-600 bg-emerald-50 border-emerald-200" />
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredTickets.map((t) => (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={() => handleEditTicket(t)}
                className="relative group cursor-pointer"
              >
                {/* Hover Glow */}
                <div className="absolute -inset-[1px] bg-gradient-to-r from-orange-400 to-orange-600 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-xl shadow-orange-600/10 pointer-events-none" />
                
                <div className="relative bg-white border border-slate-100 rounded-[2rem] p-8 shadow-sm group-hover:shadow-2xl transition-all h-full flex flex-col z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center font-black text-slate-400 text-xs shadow-inner">
                        <User size={20} className="text-slate-300" />
                      </div>
                      <div className="min-w-0 pr-4">
                        <h3 className="text-slate-900 font-black text-lg truncate group-hover:text-orange-600 transition-colors">
                          {t.employeeName || 'Untitled User'}
                        </h3>
                        <p className="text-slate-400 text-[10px] uppercase font-black tracking-widest truncate">
                          ID: {t.issueId || 'Pending'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-4 mb-6">
                    {t.department && (
                      <div className="flex items-center gap-3 text-slate-600 font-bold text-sm bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <Tag size={14} className="text-slate-400" />
                        <span className="truncate">{t.department}</span>
                      </div>
                    )}
                    {t.requestType && (
                      <div className="flex items-center gap-3 text-slate-600 font-bold text-xs">
                        <FileText size={14} className="text-slate-400" />
                        <span className="truncate">{t.requestType}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-5 border-t border-slate-50">
                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-inner ${getStatusStyle(t.status)}`}>
                      {t.status}
                    </span>
                    <span className="text-[10px] text-slate-300 font-black uppercase tracking-widest">
                      {new Date(t.createdTime).toLocaleDateString('en-GB')}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredTickets.length === 0 && (
          <div className="text-center py-32 text-slate-300">
            <Archive size={64} className="mx-auto mb-6 opacity-30" />
            <p className="text-2xl font-black uppercase tracking-widest italic">No Tickets Found</p>
          </div>
        )}
      </div>

      {/* Ticket Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex items-center justify-between p-8 border-b border-slate-50 bg-white z-10 shrink-0">
                <h2 className="text-2xl font-black text-slate-900 italic uppercase flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                    <FileText size={20} />
                  </div>
                  {form.id ? 'Edit Ticket' : 'Create New Ticket'}
                </h2>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-3 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 overflow-y-auto custom-scrollbar">
                {error && <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 font-bold text-sm flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"/> {error}</div>}
                
                <form id="ticket-form" onSubmit={handleSubmit} className="space-y-8">
                  
                  {/* Asset Registration */}
                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2 mb-3">
                      <Laptop size={14} className="text-orange-500" /> LINKED DEVICE / ASSET
                    </label>
                    <select
                      name="assetCode"
                      value={form.assetCode}
                      onChange={(e) => {
                        const code = e.target.value;
                        const asset = assets.find(a => a.code === code);
                        const newForm = { ...form, assetCode: code };
                        if (asset && asset.employee && !form.employeeName) {
                          newForm.employeeName = asset.employee;
                        }
                        setForm(newForm);
                      }}
                      className="w-full bg-white border border-slate-200/60 rounded-2xl py-4 px-5 text-slate-900 font-bold text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-50 transition-all appearance-none cursor-pointer shadow-sm"
                    >
                      <option value="">— Link an Asset (Optional) —</option>
                      {assets.map((a) => (
                        <option key={a.id} value={a.code}>
                          [{a.code}] {a.model} {a.employee ? `— ${a.employee}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2 mb-2">
                        <User size={14} className="text-orange-400"/> Employee Name
                      </label>
                      <input 
                        name="employeeName" 
                        disabled={!isAdmin}
                        value={form.employeeName} 
                        onChange={(e) => setForm({...form, employeeName: e.target.value})} 
                        required 
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm font-bold text-slate-900 outline-none focus:border-orange-500 disabled:opacity-70 disabled:bg-slate-100" 
                        placeholder="John Doe" 
                      />
                    </div>
                    <InputField icon={<MapPin size={14}/>} label="Department" name="department" value={form.department} onChange={handleChange} placeholder="Sales, B2C, IT" />
                    <div>
                      <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2 mb-2">
                        <Mail size={14} className="text-orange-400"/> Email Address
                      </label>
                      <input 
                        name="email" 
                        type="email" 
                        disabled={!isAdmin}
                        value={form.email} 
                        onChange={(e) => setForm({...form, email: e.target.value})} 
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm text-slate-900 outline-none focus:border-orange-500 disabled:opacity-70 disabled:bg-slate-100" 
                        placeholder="user@example.com" 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2 mb-2">
                        <MapPin size={14} className="text-orange-400" /> City
                      </label>
                      <select
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold text-sm outline-none focus:border-orange-500 focus:bg-white transition-all appearance-none"
                      >
                        <option value="Alexandria (Head Office)">Alexandria (Head Office)</option>
                        <option value="Cairo Branch">Cairo Branch</option>
                        <option value="Giza Branch">Giza Branch</option>
                        <option value="Remote">Remote</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2 mb-2">
                        <Tag size={14} className="text-orange-400" /> Request Type
                      </label>
                      <select
                        name="requestType"
                        value={form.requestType}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold text-sm outline-none focus:border-orange-500 focus:bg-white transition-all appearance-none"
                      >
                        <option value="Hardware Issue">Hardware Issue</option>
                        <option value="Software Issue">Software Issue</option>
                        <option value="Network Issue">Network Issue</option>
                        <option value="Access/Permission Request">Access/Permission Request</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2 mb-2">
                        <Activity size={12} className="text-orange-400" /> Ticket Status
                      </label>
                      <select
                        name="status"
                        disabled={!isAdmin}
                        value={form.status}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold text-sm outline-none focus:border-orange-500 focus:bg-white transition-all appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <option value="Not started">Not started</option>
                        <option value="In progress">In progress</option>
                        <option value="Done">Done</option>
                      </select>
                    </div>
                  </div>
                </form>
              </div>

              <div className="p-8 border-t border-slate-50 bg-slate-50/50 shrink-0">
                <button
                  form="ticket-form"
                  type="submit"
                  disabled={loading || submitted}
                  className={`w-full font-black text-xs tracking-[0.4em] py-6 rounded-[2rem] shadow-xl transition-all uppercase italic flex justify-center items-center gap-3 ${
                    submitted
                      ? 'bg-emerald-600 text-white shadow-emerald-600/30 cursor-not-allowed'
                      : 'bg-orange-600 text-white shadow-orange-600/30 hover:bg-orange-700 active:scale-95 hover:-translate-y-1'
                  }`}
                >
                  {loading ? (
                    <RefreshCcw className="animate-spin" size={18} />
                  ) : submitted ? (
                    <><CheckCircle size={18} /> SAVED SUCCESSFULLY</>
                  ) : (
                    <><Send size={18} /> {form.id ? 'UPDATE TICKET' : 'SUBMIT NEW TICKET'}</>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

const StatCard = ({ title, count, icon, color }) => (
  <div className={`p-6 rounded-[2rem] border transition-all duration-300 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-xl hover:scale-105 ${color}`}>
    <div className="mb-4 opacity-80">{icon}</div>
    <p className="text-4xl font-black italic tracking-tighter mb-1">{count}</p>
    <p className="text-[10px] uppercase font-black tracking-widest opacity-60">{title}</p>
  </div>
);

const InputField = ({ icon, label, name, value, onChange, placeholder, required, type = "text" }) => (
  <div>
    <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2 mb-2">
      <span className="text-orange-400">{icon}</span> {label}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold text-sm outline-none focus:border-orange-500 focus:bg-white transition-all shadow-inner placeholder:text-slate-300"
    />
  </div>
);
