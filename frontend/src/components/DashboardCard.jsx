export default function DashboardCard({ title, value, icon: Icon, hint }) {
  return (
    <div className="card flex items-center gap-4 transition hover:shadow-md">
      {Icon && <div className="rounded-lg bg-green-100 p-3 text-primary"><Icon className="h-6 w-6" /></div>}
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-dark">{value ?? '-'}</p>
        {hint && <p className="text-xs text-gray-400">{hint}</p>}
      </div>
    </div>
  );
}
