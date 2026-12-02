import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationsApi } from '../../services';
import { errMsg } from '../../services/api';
import { formatDateTime } from '../../utils/format';
import PageHeader from '../../components/PageHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';

export default function Notifications() {
  const qc = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['notifications'], queryFn: notificationsApi.list });
  const refresh = () => qc.invalidateQueries({ queryKey: ['notifications'] });
  const read = useMutation({ mutationFn: notificationsApi.read, onSuccess: refresh });
  const readAll = useMutation({ mutationFn: notificationsApi.readAll, onSuccess: refresh });

  return (
    <div className="max-w-3xl">
      <PageHeader title="Notifications" action={<button className="btn-outline" onClick={() => readAll.mutate()} disabled={!data?.meta?.unread || readAll.isPending}><CheckCheck className="h-4 w-4" /> Mark all as read</button>} />
      {isLoading ? <LoadingSpinner /> : isError ? <ErrorMessage message={errMsg(error)} onRetry={refetch} /> : !data.data.length ? <EmptyState title="No notifications" /> : (
        <ul className="space-y-2">
          {data.data.map((n) => (
            <li key={n.id} className={`card flex items-start gap-3 !p-4 ${n.isRead ? 'opacity-70' : 'border-primary/40'}`}>
              <Bell className={`mt-0.5 h-4 w-4 ${n.isRead ? 'text-gray-400' : 'text-primary'}`} />
              <div className="flex-1"><p className="text-sm font-medium">{n.title}</p><p className="text-sm text-gray-600">{n.message}</p><p className="mt-1 text-xs text-gray-400">{formatDateTime(n.createdAt)}</p></div>
              {!n.isRead && <button className="text-xs text-primary hover:underline" onClick={() => read.mutate(n.id)}>Mark read</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
