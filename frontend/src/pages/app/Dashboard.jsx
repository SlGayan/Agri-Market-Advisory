import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, ClipboardList, FileEdit, Layers, MessageSquare, Package, ShoppingBasket, Sprout, Users, UserCheck, Store, Megaphone } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { dashboardApi } from '../../services';
import { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatDateTime, formatLKR } from '../../utils/format';
import { PIE_COLORS } from '../../utils/constants';
import DashboardCard from '../../components/DashboardCard';
import PageHeader from '../../components/PageHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { WeatherPanel } from '../public/Weather';
import { Change } from '../public/MarketPrices';

export function Pie1({ data, title }) {
  return (
    <div className="card">
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      {!data?.length ? <p className="py-10 text-center text-sm text-gray-500">No data yet.</p> : (
        <div className="h-64">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" outerRadius={80} label>
                {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function Bar1({ data, title }) {
  return (
    <div className="card">
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      {!data?.length ? <p className="py-10 text-center text-sm text-gray-500">No data yet.</p> : (
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip />
              <Bar dataKey="value" fill="#2E7D32" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function Admin({ d }) {
  const s = d.stats;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard title="Total users" value={s.totalUsers} icon={Users} />
        <DashboardCard title="Farmers" value={s.farmers} icon={Sprout} />
        <DashboardCard title="Buyers" value={s.buyers} icon={ShoppingBasket} />
        <DashboardCard title="Officers" value={s.officers} icon={UserCheck} />
        <DashboardCard title="Crop listings" value={s.listings} icon={Package} />
        <DashboardCard title="Published advisories" value={s.publishedAdvisories} icon={BookOpen} />
        <DashboardCard title="Inquiries" value={s.inquiries} icon={MessageSquare} />
        <DashboardCard title="Administrators" value={s.admins} icon={Layers} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Pie1 title="Users by role" data={d.usersByRole} />
        <Bar1 title="Listings by crop category" data={d.listingsByCategory} />
      </div>
      <div className="card">
        <h3 className="mb-3 font-semibold">Recent activity</h3>
        {!d.recentActivity.length ? <p className="text-sm text-gray-500">No activity yet.</p> : (
          <ul className="divide-y text-sm">
            {d.recentActivity.map((a) => (
              <li key={a.id} className="flex justify-between gap-3 py-2">
                <span><b>{a.user?.name || 'System'}</b> {a.action.toLowerCase()} {a.entity}{a.entityId ? ` #${a.entityId}` : ''}</span>
                <span className="text-gray-400">{formatDateTime(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Farmer({ d, user }) {
  const s = d.stats;
  const loc = user.farmerProfile?.district || 'Colombo';
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard title="Total listings" value={s.listings} icon={Package} />
        <DashboardCard title="Active listings" value={s.activeListings} icon={Store} />
        <DashboardCard title="Total inquiries" value={s.inquiries} icon={MessageSquare} />
        <DashboardCard title="Pending inquiries" value={s.pendingInquiries} icon={ClipboardList} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="mb-3 flex justify-between"><h3 className="font-semibold">Recent market prices</h3><Link to="/market-prices" className="text-sm text-primary hover:underline">All prices</Link></div>
          <table className="w-full text-sm"><tbody>
            {d.recentPrices.map((p) => <tr key={p.id} className="border-t"><td className="py-2">{p.crop.name} <span className="text-xs text-gray-400">{p.market.name}</span></td><td className="font-medium">{formatLKR(p.pricePerKg)}</td><td><Change row={p} /></td></tr>)}
          </tbody></table>
        </div>
        <div className="card">
          <div className="mb-3 flex justify-between"><h3 className="font-semibold">Recent advisories</h3><Link to="/advisories" className="text-sm text-primary hover:underline">All advisories</Link></div>
          {!d.recentAdvisories.length ? <p className="text-sm text-gray-500">No advisories yet.</p> : (
            <ul className="space-y-3">{d.recentAdvisories.map((a) => <li key={a.id}><Link to={`/advisories/${a.id}`} className="text-sm font-medium hover:text-primary">{a.title}</Link><p className="text-xs text-gray-500">{a.advisoryCategory.name} &middot; {formatDate(a.publishedAt)}</p></li>)}</ul>
          )}
        </div>
      </div>
      <div>
        <h3 className="mb-2 font-semibold">Weather near you ({loc})</h3>
        <WeatherPanel location={loc} compact />
      </div>
    </div>
  );
}

function Buyer({ d }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <DashboardCard title="Available products" value={d.stats.availableProducts} icon={Store} />
        <DashboardCard title="My inquiries" value={d.stats.inquiries} icon={MessageSquare} />
      </div>
      <div className="card">
        <div className="mb-3 flex justify-between"><h3 className="font-semibold">Recent crop listings</h3><Link to="/marketplace" className="text-sm text-primary hover:underline">Browse all</Link></div>
        {!d.recentListings.length ? <EmptyState title="No listings yet" /> : (
          <ul className="divide-y text-sm">{d.recentListings.map((l) => <li key={l.id} className="flex justify-between py-2"><Link to={`/marketplace/${l.id}`} className="hover:text-primary">{l.title} <span className="text-xs text-gray-400">by {l.farmer.name}</span></Link><span className="font-medium">{formatLKR(l.pricePerKg)}/kg</span></li>)}</ul>
        )}
      </div>
      <div className="card">
        <div className="mb-3 flex justify-between"><h3 className="font-semibold">Recent activity</h3><Link to="/app/inquiries" className="text-sm text-primary hover:underline">All inquiries</Link></div>
        {!d.recentInquiries.length ? <p className="text-sm text-gray-500">You have not sent any inquiries yet.</p> : (
          <ul className="divide-y text-sm">{d.recentInquiries.map((i) => <li key={i.id} className="flex justify-between py-2"><span>{i.listing.title}</span><StatusBadge status={i.status} /></li>)}</ul>
        )}
      </div>
    </div>
  );
}

function Officer({ d }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardCard title="Published advisories" value={d.stats.published} icon={BookOpen} />
        <DashboardCard title="Draft advisories" value={d.stats.drafts} icon={FileEdit} />
        <DashboardCard title="Recent announcements" value={d.stats.announcements} icon={Megaphone} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Bar1 title="Advisories by category" data={d.advisoriesByCategory} />
        <div className="card">
          <div className="mb-3 flex justify-between"><h3 className="font-semibold">Recent announcements</h3><Link to="/app/announcements" className="text-sm text-primary hover:underline">Manage</Link></div>
          {!d.recentAnnouncements.length ? <p className="text-sm text-gray-500">None yet.</p> : (
            <ul className="space-y-3">{d.recentAnnouncements.map((a) => <li key={a.id}><p className="text-sm font-medium">{a.title}</p><p className="text-xs text-gray-500">{formatDate(a.createdAt)}</p></li>)}</ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.get });
  return (
    <div>
      <PageHeader title={`Welcome, ${user.name}`} subtitle="Your dashboard" />
      {isLoading ? <LoadingSpinner /> : isError ? <ErrorMessage message={errMsg(error)} onRetry={refetch} /> : (
        { ADMIN: <Admin d={data.data} />, FARMER: <Farmer d={data.data} user={user} />, BUYER: <Buyer d={data.data} />, OFFICER: <Officer d={data.data} /> }[user.role]
      )}
    </div>
  );
}
