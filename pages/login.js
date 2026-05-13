import { signIn, getSession } from 'next-auth/react';
import { useState } from 'react';
import { Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { LOGO_PATH } from '@/utils/constants';

export async function getServerSideProps(context) {
  const session = await getSession(context);
  if (session) return { redirect: { destination: '/', permanent: false } };
  return { props: {} };
}

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await signIn('credentials', { ...form, redirect: false });
    if (res?.error) setError('Invalid username or password');
    else window.location.href = '/';
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50/30 flex items-center justify-center p-4">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-100/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-orange-50/60 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-white w-full max-w-md rounded-[2.5rem] border border-slate-100 shadow-2xl p-12"
      >
        {/* Logo */}
        <div className="text-center mb-10 border-b border-slate-50 pb-8">
          <motion.img
            src={LOGO_PATH}
            alt="Pro Pyramakerz Global Logo"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
            className="h-16 object-contain mx-auto mb-6"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          <h1 className="text-4xl font-black text-slate-900 italic tracking-tighter mt-4">
            IT <span className="text-orange-600">Unit</span>
          </h1>
          <p className="text-slate-400 text-[10px] font-black tracking-[0.3em] uppercase mt-2">
            Pro Pyramakerz Global
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username */}
          <div className="relative">
            <User size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-6 font-bold text-sm outline-none focus:border-orange-500 focus:bg-white transition-all"
              required
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-12 font-bold text-sm outline-none focus:border-orange-500 focus:bg-white transition-all"
              required
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {/* Error */}
          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-red-500 text-xs font-black text-center bg-red-50 py-3 rounded-2xl border border-red-100"
            >
              {error}
            </motion.p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 text-white font-black text-xs tracking-widest py-5 rounded-2xl shadow-xl shadow-orange-600/20 flex items-center justify-center gap-3 uppercase hover:bg-orange-700 transition-all active:scale-95 disabled:opacity-70"
          >
            {loading ? (
              <span className="animate-spin">⟳</span>
            ) : (
              <><ArrowRight size={16} /> ENTER SYSTEM</>
            )}
          </button>
        </form>

        {/* Roles hint */}
        <div className="mt-8 pt-8 border-t border-slate-50 grid grid-cols-3 gap-3">
          <div className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100 shadow-sm">
            <p className="text-[9px] text-orange-400 font-black uppercase tracking-widest mb-1">Admin</p>
            <p className="text-xs text-slate-600 font-bold">All Branches</p>
          </div>
          <div className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100 shadow-sm">
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">Supervisor</p>
            <p className="text-xs text-slate-600 font-bold">Branch Only</p>
          </div>
          <div className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100 shadow-sm">
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">User</p>
            <p className="text-xs text-slate-600 font-bold">Branch Only</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
