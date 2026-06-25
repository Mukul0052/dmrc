'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, Users, Box, Train, FileText, 
  Settings, LogOut, Menu, Bell, HelpCircle, Search 
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/manpower', icon: Users, label: 'Manpower' },
  { href: '/dashboard/resources', icon: Box, label: 'Resources' },
  { href: '/dashboard/station', icon: Train, label: 'Station View' },
  { href: '/dashboard/reports', icon: FileText, label: 'Reports' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const userData = localStorage.getItem('dmrc_user');
    if (!userData) {
      router.push('/login');
    } else {
      setUser(JSON.parse(userData));
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('dmrc_user');
    router.push('/login');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#f8fafc] font-[Inter] antialiased overflow-hidden text-slate-800">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-[260px] bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 border-b border-slate-100 flex flex-col items-center pt-8 pb-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 shadow-sm">
            <FileText size={24} strokeWidth={2.5} />
          </div>
          <h2 className="text-[15px] font-bold text-indigo-700 tracking-tight leading-tight w-full truncate">
            {user?.role === 'admin' ? 'DMRC Admin' : user?.type === 'station' ? user?.name : `DMRC ${user?.role?.toUpperCase() || 'Staff'}`}
          </h2>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
            {user?.type === 'station' ? 'Station Portal' : user?.role === 'fin' ? 'Finance Department' : 'Housekeeping MS'}
          </p>
        </div>

        <nav className="flex-1 py-6 space-y-1.5 overflow-y-auto">
          {navItems.filter(item => {
            const role = user?.role;
            const type = user?.type;
            if (role === 'admin') return true;
            if (role === 'fin') {
              return ['/dashboard', '/dashboard/manpower', '/dashboard/resources'].includes(item.href);
            }
            if (type === 'station' || role === 'sc' || role === 'sm') {
              return ['/dashboard', '/dashboard/station', '/dashboard/reports'].includes(item.href);
            }
            if (role === 'rc' || role === 'ra') {
              return ['/dashboard', '/dashboard/station'].includes(item.href);
            }
            return item.href === '/dashboard';
          }).map(item => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 px-6 py-3 text-sm font-medium transition-all duration-150
                  ${isActive
                    ? 'text-indigo-700 bg-indigo-50/50 border-l-4 border-indigo-600'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 border-l-4 border-transparent'
                  }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-indigo-600' : 'text-slate-400'} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-1">
          <button className="flex items-center gap-3 w-full px-6 py-3 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all duration-150 border-l-4 border-transparent">
            <Settings size={20} className="text-slate-400" />
            Settings
          </button>
          <button onClick={handleLogout}
            className="flex items-center gap-3 w-full px-6 py-3 text-sm font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all duration-150 border-l-4 border-transparent">
            <LogOut size={20} className="text-slate-400 group-hover:text-red-500" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#f8fafc]">
        {/* Header */}
        <header className="h-[72px] bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <button className="lg:hidden p-1 text-slate-500" onClick={() => setSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            
            {/* Search Bar */}
            <div className="hidden md:flex items-center bg-slate-100/80 rounded-full px-4 py-2 w-96 border border-slate-200/50 focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
              <Search size={18} className="text-slate-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search stations, staff..." 
                className="bg-transparent border-none focus:outline-none text-sm w-full text-slate-700 placeholder:text-slate-400"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 text-slate-400">
              <button className="relative hover:text-slate-600 transition-colors">
                <Bell size={20} />
                <span className="absolute 0 0 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className="hover:text-slate-600 transition-colors">
                <HelpCircle size={20} />
              </button>
            </div>
            
            <div className="h-8 w-px bg-slate-200"></div>
            
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-semibold text-slate-800">Welcome, {user.name || 'User'}</div>
                <div className="text-[11px] text-slate-500 font-medium">
                  {user.role === 'admin' ? 'Super Administrator' : user.type === 'station' ? 'Station Account' : `DMRC ${user.role?.toUpperCase() || 'Staff'}`}
                </div>
              </div>
              <img 
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=32&h=32&q=80" 
                alt="User profile" 
                className="w-9 h-9 rounded-full object-cover border border-slate-200"
              />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-x-hidden overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
