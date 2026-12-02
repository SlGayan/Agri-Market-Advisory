import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 bg-dark text-green-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 font-semibold"><Sprout className="h-5 w-5" /> Agri Market &amp; Advisory</div>
          <p className="mt-2 text-sm text-green-200">Connecting farmers, buyers and agricultural officers across Sri Lanka.</p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold">Explore</p>
          <ul className="space-y-1 text-green-200">
            <li><Link to="/market-prices" className="hover:text-white">Market Prices</Link></li>
            <li><Link to="/marketplace" className="hover:text-white">Crop Marketplace</Link></li>
            <li><Link to="/advisories" className="hover:text-white">Crop Advisory</Link></li>
            <li><Link to="/weather" className="hover:text-white">Weather</Link></li>
          </ul>
        </div>
        <p className="text-sm text-green-200">IS 7108 Web Service Technology<br />Sabaragamuwa University of Sri Lanka<br />University group project</p>
      </div>
      <div className="border-t border-green-900 py-3 text-center text-xs text-green-300">Weather data: OpenWeatherMap. Market prices are entered by administrators and officers.</div>
    </footer>
  );
}
