'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../../stores/auth-store';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/dashboard/stocks', label: 'Stocks', icon: '📈' },
  { href: '/dashboard/watchlists', label: 'Watchlists', icon: '⭐' },
  { href: '/dashboard/recommendations', label: 'Recommendations', icon: '🎯' },
  { href: '/dashboard/screener', label: 'Screener', icon: '🔍' },
  { href: '/dashboard/events', label: 'Events', icon: '📅' },
  { href: '/dashboard/portfolio', label: 'Portfolio', icon: '💼' },
  { href: '/dashboard/orders', label: 'Orders', icon: '📋' },
  { href: '/dashboard/alerts', label: 'Alerts', icon: '🔔' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuthStore();

  function handleLogout() {
    logout();
    router.push('/login');
  }

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-5 border-b border-slate-100">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">TQ</div>
          <div>
            <div className="text-lg font-bold text-slate-900">TradeIQ<span className="text-brand-600">Pro</span></div>
            <div className="text-2xs text-slate-400 -mt-0.5">Smart Trading</div>
          </div>
        </Link>
      </div>

      {/* Market Status */}
      <div className="px-5 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-green-700 font-medium">Market Open</span>
        </div>
        <div className="text-2xs text-slate-400 mt-0.5">NSE: 9:15 AM — 3:30 PM IST</div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
                isActive
                  ? 'bg-brand-50 text-brand-700 font-semibold border-l-[3px] border-brand-600 pl-[9px]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
              {item.label === 'Recommendations' && (
                <span className="ml-auto text-2xs bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded-full font-semibold">NEW</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Card */}
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm">
            {user?.fullName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-slate-800 truncate">{user?.fullName || 'User'}</div>
            <div className="text-2xs text-slate-400 truncate">{user?.email || ''}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 py-2 rounded-lg transition-colors font-medium">
          Sign Out
        </button>
      </div>
    </aside>
  );
}
