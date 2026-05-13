import Layout from '@/components/Layout';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { Save, Cpu, Monitor, User, MapPin, HardDrive, Wifi, Lock, FileText, Tag, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { LOCATIONS, STATUSES } from '@/utils/constants';
import Link from 'next/link';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './api/auth/[...nextauth]';

export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (!session || session.user.role !== 'admin') {
    return { redirect: { destination: '/', permanent: false } };
  }
  return { props: {} };
}

export default function AddAsset() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    code: '', model: '', employee: '', monitor: '',
    cpu: '', ram: '', ssd: '', hdd: '', mac: '',
    os: '', vega: '', location: '', status: 'Stock (Available)',
    password: '', notes: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setSuccess(true);
      setTimeout(() => router.push('/'), 1200);
    } else {
      alert('❌ Error saving asset. Check your Notion config.');
    }
    setLoading(false);
  };

  const Field = ({ label, name, icon, type = 'text', placeholder = '' }) => (
    <div className="space-y-2">
      <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2">
        <span className="text-orange-400">{icon}</span> {label}
      </label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-slate-900 font-bold text-sm focus:border-orange-500 focus:bg-white outline-none transition-all shadow-inner placeholder:text-slate-300"
      />
    </div>
  );

  const SelectField = ({ label, name, icon, options }) => (
    <div className="space-y-2">
      <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2">
        <span className="text-orange-400">{icon}</span> {label}
      </label>
      <select
        name={name}
        value={form[name]}
        onChange={handleChange}
        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 font-black text-xs text-slate-900 outline-none focus:border-orange-500 focus:bg-white transition-all appearance-none shadow-inner"
      >
        <option value="">Select {label}...</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <Layout>
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center gap-6 mb-10">
          <Link href="/" className="p-3 rounded-2xl bg-white border border-slate-100 text-slate-400 hover:text-orange-600 hover:border-orange-200 transition-all shadow-sm">
            <ChevronLeft size={20} />
          </Link>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">
              Register <span className="text-orange-600">New Asset</span>
            </h1>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">
              Add hardware to fleet database
            </p>
          </div>
        </div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-12 space-y-10"
        >
          {/* Section: Identity */}
          <div>
            <p className="text-[10px] text-orange-600 font-black uppercase tracking-[0.4em] mb-6 flex items-center gap-2">
              <span className="w-6 h-6 bg-orange-600 text-white rounded-lg flex items-center justify-center text-xs font-black">1</span>
              Asset Identity
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Asset Code *" name="code" icon={<Tag size={12}/>} placeholder="e.g. IT-2024-001" />
              <Field label="Model *" name="model" icon={<Monitor size={12}/>} placeholder="e.g. Dell Latitude 5520" />
            </div>
          </div>

          {/* Section: Assignment */}
          <div>
            <p className="text-[10px] text-orange-600 font-black uppercase tracking-[0.4em] mb-6 flex items-center gap-2">
              <span className="w-6 h-6 bg-orange-600 text-white rounded-lg flex items-center justify-center text-xs font-black">2</span>
              Assignment
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Employee" name="employee" icon={<User size={12}/>} placeholder="Full name or leave empty" />
              <Field label="Monitor" name="monitor" icon={<Monitor size={12}/>} placeholder="e.g. 24 Dell P2419H" />
              <SelectField label="Location" name="location" icon={<MapPin size={12}/>} options={LOCATIONS} />
              <SelectField label="Status" name="status" icon={<Tag size={12}/>} options={STATUSES} />
            </div>
          </div>

          {/* Section: Hardware Specs */}
          <div>
            <p className="text-[10px] text-orange-600 font-black uppercase tracking-[0.4em] mb-6 flex items-center gap-2">
              <span className="w-6 h-6 bg-orange-600 text-white rounded-lg flex items-center justify-center text-xs font-black">3</span>
              Hardware Specs
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="CPU" name="cpu" icon={<Cpu size={12}/>} placeholder="e.g. Intel i5-1135G7" />
              <Field label="RAM" name="ram" icon={<HardDrive size={12}/>} placeholder="e.g. 16GB DDR4" />
              <Field label="SSD" name="ssd" icon={<HardDrive size={12}/>} placeholder="e.g. 512GB NVMe" />
              <Field label="HDD" name="hdd" icon={<HardDrive size={12}/>} placeholder="e.g. 1TB HDD" />
              <Field label="MAC Address" name="mac" icon={<Wifi size={12}/>} placeholder="e.g. AA:BB:CC:DD:EE:FF" />
              <Field label="OS" name="os" icon={<Cpu size={12}/>} placeholder="e.g. Windows 11 Pro" />
              <Field label="VEGA" name="vega" icon={<Cpu size={12}/>} placeholder="VEGA code if applicable" />
              <Field label="Password" name="password" type="password" icon={<Lock size={12}/>} placeholder="Device password" />
            </div>
          </div>

          {/* Section: Notes */}
          <div>
            <p className="text-[10px] text-orange-600 font-black uppercase tracking-[0.4em] mb-6 flex items-center gap-2">
              <span className="w-6 h-6 bg-orange-600 text-white rounded-lg flex items-center justify-center text-xs font-black">4</span>
              Additional Notes
            </p>
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-2">
                <FileText size={12} className="text-orange-400" /> Notes
              </label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-slate-900 font-bold h-32 focus:border-orange-600 focus:bg-white outline-none resize-none shadow-inner placeholder:text-slate-300"
                placeholder="Any initial notes about this asset..."
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || success}
            className={`w-full font-black text-xs tracking-[0.5em] py-7 rounded-[2rem] shadow-2xl transition-all uppercase italic flex justify-center items-center gap-4 ${
              success
                ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                : 'bg-orange-600 text-white shadow-orange-600/30 hover:bg-orange-700 active:scale-98'
            }`}
          >
            {success ? (
              '✓ ASSET REGISTERED — REDIRECTING...'
            ) : loading ? (
              <><span className="animate-spin">⟳</span> SAVING TO DATABASE...</>
            ) : (
              <><Save size={20} /> REGISTER ASSET</>
            )}
          </button>
        </motion.form>
      </div>
    </Layout>
  );
}
