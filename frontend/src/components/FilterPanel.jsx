import { SlidersHorizontal } from 'lucide-react';

export default function FilterPanel({ children, onReset }) {
  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal className="h-4 w-4" /> Filters</h3>
        {onReset && <button className="text-xs text-primary hover:underline" onClick={onReset}>Reset</button>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">{children}</div>
    </div>
  );
}
