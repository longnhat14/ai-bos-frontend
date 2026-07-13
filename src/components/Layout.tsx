import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  Users,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/', active: true },
  { label: 'Ticket', icon: Ticket, to: '/tickets', active: true },
  { label: 'Khách hàng', icon: Users, to: '/customers', active: true },
  { label: 'Kho', icon: Package, to: '/warehouse', active: true },
  { label: 'Hóa đơn', icon: Receipt, to: '/invoices', active: true },
  { label: 'Bảo hành', icon: ShieldCheck, to: '/warranties', active: true },
  { label: 'Cửa hàng', icon: ShoppingCart, to: '/shop', active: true },
];

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-paper">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-ink-900 text-ink-300 flex flex-col">
        <div className="px-5 py-5 border-b border-ink-700">
          <div className="text-white font-semibold tracking-tight">AI BOS</div>
          <div className="text-xs text-ink-500 mt-0.5">Business Operating System</div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isCurrent =
              item.to === '/' ? location.pathname === '/' : item.to && location.pathname.startsWith(item.to);

            if (!item.active || !item.to) {
              return (
                <button
                  key={item.label}
                  disabled
                  title="Sắp ra mắt"
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-ink-500 cursor-not-allowed opacity-50"
                >
                  <Icon size={17} strokeWidth={2} />
                  {item.label}
                </button>
              );
            }

            return (
              <Link
                key={item.label}
                to={item.to}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isCurrent ? 'bg-ink-800 text-white' : 'text-ink-300 hover:bg-ink-800/60 hover:text-white'
                }`}
              >
                <Icon size={17} strokeWidth={2} />
                {item.label}
                {isCurrent && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-500" />}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-ink-700">
          <div className="px-3 py-2 mb-1">
            <div className="text-sm text-white font-medium truncate">{user?.fullName}</div>
            <div className="text-xs text-ink-500 capitalize">{user?.role}</div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-ink-300 hover:bg-ink-800 hover:text-white transition-colors"
          >
            <LogOut size={17} strokeWidth={2} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
