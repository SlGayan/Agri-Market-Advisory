import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Store, BookOpen, CloudSun, Megaphone } from 'lucide-react';
import { announcementsApi, pricesApi } from '../../services';
import { formatLKR, formatDate } from '../../utils/format';
import LoadingSpinner from '../../components/LoadingSpinner';

const features = [
  { icon: LineChart, title: 'Market Prices', text: 'Compare crop prices across Dambulla, Colombo, Kandy and more.', to: '/market-prices' },
  { icon: Store, title: 'Crop Marketplace', text: 'Farmers list crops and buyers send inquiries directly.', to: '/marketplace' },
  { icon: BookOpen, title: 'Crop Advisory', text: 'Guides from agricultural officers on pests, soil and seasons.', to: '/advisories' },
  { icon: CloudSun, title: 'Weather', text: 'Current weather and 5-day forecast for Sri Lankan districts.', to: '/weather' },
];

export default function Home() {
  const prices = useQuery({ queryKey: ['home-prices'], queryFn: () => pricesApi.latest({ limit: 6 }) });
  const news = useQuery({ queryKey: ['announcements'], queryFn: announcementsApi.list });

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-gradient-to-br from-dark to-primary p-8 text-white md:p-14">
        <h1 className="max-w-2xl text-3xl font-bold !text-white md:text-5xl">Fair prices and trusted advice for Sri Lankan farmers</h1>
        <p className="mt-4 max-w-xl text-green-100">One place to check market prices, sell your harvest, read officer advice and plan around the weather.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/register" className="btn bg-white text-dark hover:bg-green-100">Get started</Link>
          <Link to="/marketplace" className="btn border border-white text-white hover:bg-white/10">Browse crops</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text, to }) => (
          <Link key={to} to={to} className="card transition hover:-translate-y-0.5 hover:shadow-md">
            <Icon className="mb-3 h-8 w-8 text-primary" />
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-gray-600">{text}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Latest recorded prices</h2>
            <Link to="/market-prices" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          {prices.isLoading ? <LoadingSpinner /> : prices.isError ? <p className="text-sm text-red-600">Could not load prices.</p> : (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-gray-500"><th className="py-1">Crop</th><th>Market</th><th>Date</th><th className="text-right">Price / kg</th></tr></thead>
              <tbody>
                {prices.data.data.map((p) => (
                  <tr key={p.id} className="border-t"><td className="py-2">{p.crop.name}</td><td>{p.market.name}</td><td>{formatDate(p.recordedDate)}</td><td className="text-right font-medium">{formatLKR(p.pricePerKg)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="mt-3 text-xs text-gray-500">Prices are entered by administrators/officers. Check the source column on the prices page.</p>
        </div>
        <div className="card">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><Megaphone className="h-5 w-5 text-primary" /> Announcements</h2>
          {news.isLoading ? <LoadingSpinner /> : news.data?.data?.length ? (
            <ul className="space-y-3">
              {news.data.data.slice(0, 4).map((a) => (
                <li key={a.id}><p className="text-sm font-medium">{a.title}</p><p className="text-xs text-gray-500">{a.content}</p></li>
              ))}
            </ul>
          ) : <p className="text-sm text-gray-500">No announcements yet.</p>}
        </div>
      </section>
    </div>
  );
}
