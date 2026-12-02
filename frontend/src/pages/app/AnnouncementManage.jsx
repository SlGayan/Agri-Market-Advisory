import { announcementsApi } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';
import SimpleCrud from '../../components/SimpleCrud';
import StatusBadge from '../../components/StatusBadge';

export default function AnnouncementManage() {
  const { user } = useAuth();
  return (
    <SimpleCrud
      title="Announcements" subtitle="Notices shown on the public home page" noun="Announcement"
      queryKey={['announcements-manage']} fetcher={announcementsApi.manage}
      createFn={announcementsApi.create} updateFn={announcementsApi.update} deleteFn={announcementsApi.remove}
      canEdit={(r) => user.role === 'ADMIN' || r.authorId === user.id}
      fields={[
        { name: 'title', label: 'Title' },
        { name: 'content', label: 'Content', type: 'textarea' },
        { name: 'isActive', label: 'Visible to the public', type: 'checkbox' },
      ]}
      columns={[
        { key: 'title', header: 'Title', render: (r) => <div><p className="font-medium">{r.title}</p><p className="max-w-md text-xs text-gray-500">{r.content}</p></div> },
        { key: 'author', header: 'Author', render: (r) => r.author?.name || '-' },
        { key: 'active', header: 'Status', render: (r) => <StatusBadge status={r.isActive ? 'ACTIVE' : 'CLOSED'} /> },
        { key: 'date', header: 'Created', render: (r) => formatDate(r.createdAt) },
      ]}
    />
  );
}
