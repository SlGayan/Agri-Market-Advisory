import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
      <input type="search" aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} className="input !pl-9" />
    </div>
  );
}
