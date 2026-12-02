import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';
import ErrorMessage from './ErrorMessage';

// columns: [{ key, header, render?(row), className? }]
export default function DataTable({ columns, rows, loading, error, onRetry, emptyTitle, emptyMessage }) {
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={onRetry} />;
  if (!rows?.length) return <EmptyState title={emptyTitle} message={emptyMessage} />;
  return (
    <div className="overflow-x-auto rounded-xl border border-green-100 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-green-50 text-xs uppercase tracking-wide text-dark">
          <tr>{columns.map((c) => <th key={c.key} className={`px-4 py-3 font-semibold ${c.className || ''}`}>{c.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((row, i) => (
            <tr key={row.id ?? i} className="hover:bg-green-50/40">
              {columns.map((c) => <td key={c.key} className={`px-4 py-3 align-top ${c.className || ''}`}>{c.render ? c.render(row) : row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
