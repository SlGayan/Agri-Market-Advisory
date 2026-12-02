import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bell, LogOut, Menu } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { notificationsApi } from '../services';
import { ROLE_LABEL } from '../utils/constants';

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { data } = useQuery({ queryKey: ['notifications'], queryFn: notificationsApi.list, refetchInterval: 60000 });
  const unread = data?.meta?.unread || 0;

  return (
    <div className="flex min-h-screen">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-green-100 bg-white px-4 py-3">
          <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
          <div className="hidden text-sm text-gray-500 lg:block">Signed in as <b className="text-dark">{user.name}</b> ({ROLE_LABEL[user.role]})</div>
          <div className="flex items-center gap-3">
            <Link to="/app/notifications" className="relative rounded p-2 hover:bg-green-50" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute -right-0.5 -top-0.5 rounded-full bg-red-600 px-1.5 text-[10px] text-white">{unread}</span>}
            </Link>
            <button className="btn-ghost" onClick={() => { logout(); navigate('/'); }}><LogOut className="h-4 w-4" /> Logout</button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
