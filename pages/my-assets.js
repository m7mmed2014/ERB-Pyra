import Layout from '@/components/Layout';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './api/auth/[...nextauth]';
import { getMyAssetsByEmail, getMaintenanceTickets } from '@/utils/notion';
import { Laptop, Shield, Key, Eye, EyeOff, FileText, ChevronRight, Activity, Clock, CheckCircle } from 'lucide-react';
import { useState } from 'react';

export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  
  if (!session) {
    return { redirect: { destination: '/login', permanent: false } };
  }

  // Fetch their specific data based on the securely stored email from login matching Notion
  const email = session.user.email;
  const myAssets = await getMyAssetsByEmail(email);
  const myTickets = await getMaintenanceTickets(email);

  return {
    props: {
      assets: myAssets || [],
      tickets: myTickets || [],
      user: JSON.parse(JSON.stringify(session.user))
    }
  };
}

export default function MyAssets({ assets, tickets, user }) {
  const [showPassMap, setShowPassMap] = useState({});

  const togglePassword = (id) => {
    setShowPassMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-12 pb-20">
        
        {/* HERO SECTION */}
        <div className="bg-gradient-to-br from-orange-600 to-orange-500 rounded-[2.5rem] p-12 text-white shadow-xl shadow-orange-500/25 relative overflow-hidden">
          {/* Decorative gradients */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 shadow-xl shrink-0">
              <span className="text-4xl font-black text-white uppercase">
                {user.name?.substring(0,2)}
              </span>
            </div>
            <div>
              <p className="text-orange-100 font-bold uppercase tracking-widest text-sm mb-2">Employee Portal</p>
              <h1 className="text-5xl font-black tracking-tight mb-2">Welcome Back, {user.name}</h1>
              <p className="text-orange-200">{user.email || 'No email registered'}</p>
            </div>
          </div>
        </div>

        {/* ASSETS SECTION */}
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-widest flex items-center gap-3 mb-8">
            <Laptop className="text-orange-600" /> My Assigned Devices <span className="text-xs bg-orange-100 text-orange-600 px-3 py-1 rounded-full">{assets.length}</span>
          </h2>
          
          {assets.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
              <Shield size={48} className="mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-bold text-slate-700">No Devices Found</h3>
              <p className="text-slate-500 mt-2">You currently have no IT assets assigned to you in the system.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {assets.map(asset => (
                <div key={asset.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col hover:border-orange-200 transition-colors">
                  {/* Card Header */}
                  <div className="p-8 pb-4 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
                    <div>
                      <h3 className="font-black text-slate-900 text-xl">{asset.model || 'Unknown Device'}</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Asset Tag: {asset.code}</p>
                    </div>
                    <span className="px-4 py-2 bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl uppercase tracking-widest">
                      {asset.status || 'Active'}
                    </span>
                  </div>

                  {/* Device Specs Grid */}
                  <div className="p-8 grid grid-cols-2 gap-y-6 gap-x-4">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Processor / CPU</p>
                      <p className="text-sm font-bold text-slate-700">{asset.cpu || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Memory / RAM</p>
                      <p className="text-sm font-bold text-slate-700">{asset.ram || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Storage</p>
                      <p className="text-sm font-bold text-slate-700">{asset.ssd || asset.hdd || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Operating System</p>
                      <p className="text-sm font-bold text-slate-700">{asset.os || 'N/A'}</p>
                    </div>
                  </div>

                  {/* Internet Credentials & Custody */}
                  <div className="px-8 pb-8 mt-auto space-y-4">
                    
                    {/* Credentials Box */}
                    {(asset.internetUser || asset.internetPass) && (
                      <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-5 flex flex-col gap-3">
                        <div className="flex items-center gap-2 text-orange-800 font-bold text-sm mb-1 uppercase tracking-widest">
                          <Key size={16} /> Access Credentials
                        </div>
                        <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-orange-100">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Username</span>
                          <span className="text-sm font-mono text-slate-800 font-bold">{asset.internetUser || '—'}</span>
                        </div>
                        <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-orange-100">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Password</span>
                          <div className="flex items-center gap-3">
                            <span className={`text-sm font-mono font-bold ${showPassMap[asset.id] ? 'text-slate-800' : 'text-slate-400 filter blur-sm select-none'}`}>
                              {asset.internetPass || '—'}
                            </span>
                            <button onClick={() => togglePassword(asset.id)} className="text-orange-500 hover:text-orange-700">
                              {showPassMap[asset.id] ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Custody Document Download */}
                    {asset.custodyDoc && (
                      <a 
                        href={asset.custodyDoc} 
                        target="_blank" 
                        rel="noreferrer"
                        className="w-full flex items-center justify-between p-4 bg-slate-800 hover:bg-slate-700 rounded-2xl text-white transition-all group hover:-translate-y-0.5"
                      >
                        <div className="flex items-center gap-3 font-bold text-sm uppercase tracking-widest">
                          <FileText size={18} className="text-orange-400" />
                          View Custody Document (إقرار الإستلام)
                        </div>
                        <ChevronRight size={18} className="text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
                      </a>
                    )}
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* MAINTENANCE TIMELINE SECTION */}
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-widest flex items-center gap-3 mb-8 pt-8 border-t border-slate-200">
            <Activity className="text-orange-600" /> My Maintenance History
          </h2>

          {tickets.length === 0 ? (
            <div className="bg-slate-50 rounded-3xl p-8 text-center border border-slate-100 border-dashed">
              <p className="text-slate-500 font-bold">No maintenance tickets found for your devices. You're all good! 🎉</p>
            </div>
          ) : (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-8 md:p-12 shadow-sm">
              <div className="relative border-l-2 border-slate-100 pl-8 space-y-12 my-2">
                {tickets.map((ticket, index) => {
                  const isDone = ticket.status.toLowerCase() === 'done';
                  const isPending = ticket.status.toLowerCase() === 'pending' || ticket.status.toLowerCase() === 'not started';
                  
                  return (
                    <div key={ticket.id} className="relative">
                      {/* Timeline Dot */}
                      <div className={`absolute -left-[41px] w-5 h-5 rounded-full border-4 border-white ${isDone ? 'bg-emerald-500' : isPending ? 'bg-orange-500' : 'bg-blue-500'}`}></div>
                      
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-black text-slate-400 tracking-widest uppercase mb-1 flex items-center gap-2">
                            <Clock size={12} /> {new Date(ticket.createdTime).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                          <h4 className="text-lg font-bold text-slate-800">
                            {ticket.requestType || 'General Maintenance'} <span className="text-slate-400 text-sm ml-2">#{ticket.issueId}</span>
                          </h4>
                          {ticket.employeeName && ticket.employeeName.includes('[Asset:') && (
                            <p className="text-sm text-slate-500 font-mono mt-2 bg-slate-50 inline-block px-3 py-1 rounded-lg">
                              {ticket.employeeName.match(/\[(.*?)\]/)[0]}
                            </p>
                          )}
                        </div>
                        
                        <div className={`px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2 shrink-0
                          ${isDone ? 'bg-emerald-50 text-emerald-700' : isPending ? 'bg-orange-50 text-orange-700' : 'bg-blue-50 text-blue-700'}
                        `}>
                          {isDone ? <CheckCircle size={14} /> : <Activity size={14} />}
                          {ticket.status}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
}
