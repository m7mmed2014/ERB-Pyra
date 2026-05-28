import Link from 'next/link';
import { useRouter } from 'next/router';
import { LayoutDashboard, PlusCircle, Wrench, LogOut, Network, User, GraduationCap } from 'lucide-react';
import { LOGO_PATH } from '@/utils/constants';
import { useSession, signOut } from 'next-auth/react';

export default function Sidebar() {
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const role = session?.user?.role;

  let menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
    { name: 'Maintenance', icon: <Wrench size={20} />, path: '/maintenance' },
    { name: 'Network Map', icon: <Network size={20} />, path: '/network' },
    { name: 'Academy 26/27', icon: <GraduationCap size={20} />, path: '/academy' },
    { name: 'Register Asset', icon: <PlusCircle size={20} />, path: '/add', adminOnly: true },
  ];

  if (role === 'employee') {
    menuItems = [
      { name: 'My Assets', icon: <User size={20} />, path: '/my-assets' },
      { name: 'IT Support', icon: <Wrench size={20} />, path: '/maintenance' }
    ];
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-100 flex flex-col z-50 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      {/* Logo */}
      <div className="h-24 flex items-center justify-center border-b border-slate-50">
        <div className="flex items-center gap-3">
          <img
            src={LOGO_PATH}
            alt="Logo"
            className="h-10 w-10 object-contain p-1 border border-slate-100 rounded-lg shadow-sm"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          <h1 className="text-slate-900 font-black text-xl tracking-tighter uppercase italic">
            IT <span className="text-orange-600">Unit</span>
          </h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-8 space-y-2">
        <p className="px-5 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 italic">
          Core Operations
        </p>
        {menuItems.map((item) => {
          if (item.adminOnly && !isAdmin) return null;
          const isActive = router.pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${
                isActive
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20'
                  : 'text-slate-500 hover:bg-orange-50 hover:text-orange-600'
              }`}
            >
              <span className={`transition-colors ${isActive ? 'text-white' : 'group-hover:text-orange-600'}`}>
                {item.icon}
              </span>
              <span className="font-bold text-sm tracking-tight">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User info + logout */}
      <div className="p-6 border-t border-slate-50 space-y-3">
        {session ? (
          <>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white font-bold shadow-md">
                {session.user.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs text-slate-900 font-bold truncate">{session.user.name}</p>
                <p className="text-[10px] text-orange-600 font-black uppercase">{session.user.role}</p>
              </div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all text-xs font-bold"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </>
        ) : (
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white font-bold shadow-md">
              IT
            </div>
            <div>
              <p className="text-xs text-slate-900 font-bold">Pro Pyramakerz</p>
              <p className="text-[10px] text-slate-400 font-medium">Global Access</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
