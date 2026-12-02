import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, User, Bell, Package, MessageSquare, BookOpen, Megaphone, LineChart, Users, Layers,
  BarChart3, Store, CloudSun, Sprout, Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const common = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
];
const byRole = {
  FARMER: [
    { to: '/app/my-listings', label: 'My Listings', icon: Package },
    { to: '/app/inquiries', label: 'Inquiries', icon: MessageSquare },
  ],
  BUYER: [{ to: '/app/inquiries', label: 'My Inquiries', icon: MessageSquare }],
  OFFICER: [
    { to: '/app/advisories', label: 'Manage Advisories', icon: BookOpen },
    { to: '/app/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/app/market-prices', label: 'Market Prices', icon: LineChart },
  ],
  ADMIN: [
    { to: '/app/admin/users', label: 'Users', icon: Users },
    { to: '/app/market-prices', label: 'Market Prices', icon: LineChart },
    { to: '/app/admin/categories', label: 'Categories & Markets', icon: Layers },
    { to: '/app/advisories', label: 'Advisories', icon: BookOpen },
    { to: '/app/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/app/inquiries', label: 'Inquiries', icon: MessageSquare },
    { to: '/app/admin/reports', label: 'Reports', icon: BarChart3 },
  ],
};
const tail = [
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/profile', label: 'My Profile', icon: User },
];
const site = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/market-prices', label: 'Public Prices', icon: LineChart },
  { to: '/marketplace', label: 'Marketplace', icon: Store },
  { to: '/weather', label: 'Weather', icon: CloudSun },
];

function Item({ to, label, icon: Icon, onClick }) {
  return (
    <NavLink to={to} end onClick={onClick}
      className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-primary text-white' : 'text-green-50 hover:bg-white/10'}`}>
      <Icon className="h-4 w-4" /> {label}
    </NavLink>
  );
}

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const items = [...common, ...(byRole[user.role] || []), ...tail];
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto bg-dark p-4 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center gap-2 px-2 font-bold text-white"><Sprout className="h-6 w-6 text-secondary" /> AgriPortal</div>
        <nav className="space-y-1" aria-label="Dashboard">
          {items.map((i) => <Item key={i.to + i.label} {...i} onClick={onClose} />)}
        </nav>
        <p className="mb-1 mt-6 px-3 text-xs uppercase tracking-wide text-green-300">Public site</p>
        <nav className="space-y-1">
          {site.map((i) => <Item key={i.to} {...i} onClick={onClose} />)}
        </nav>
      </aside>
    </>
  );
}
