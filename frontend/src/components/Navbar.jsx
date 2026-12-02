import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  ['/', 'Home'], ['/market-prices', 'Market Prices'], ['/marketplace', 'Marketplace'],
  ['/advisories', 'Advisory'], ['/weather', 'Weather'], ['/about', 'About'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const cls = ({ isActive }) => `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-green-100 text-dark' : 'text-ink hover:bg-green-50'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-green-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold text-dark"><Sprout className="h-6 w-6 text-primary" /> AgriPortal</Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link to="/app/dashboard" className="btn-primary">Dashboard</Link>
              <button className="btn-ghost" onClick={() => { logout(); navigate('/'); }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Login</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </>
          )}
        </div>
        <button className="md:hidden" aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="border-t border-green-100 bg-white px-4 pb-4 md:hidden">
          <nav className="flex flex-col py-2" onClick={() => setOpen(false)}>
            {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{label}</NavLink>)}
          </nav>
          <div className="flex gap-2" onClick={() => setOpen(false)}>
            {user ? (
              <>
                <Link to="/app/dashboard" className="btn-primary flex-1">Dashboard</Link>
                <button className="btn-outline flex-1" onClick={() => { logout(); navigate('/'); }}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-outline flex-1">Login</Link>
                <Link to="/register" className="btn-primary flex-1">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
