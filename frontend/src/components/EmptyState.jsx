import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', message, action }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-green-200 bg-white py-12 text-center">
      <Inbox className="mb-3 h-10 w-10 text-green-300" />
      <h3 className="font-semibold">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-gray-500">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
