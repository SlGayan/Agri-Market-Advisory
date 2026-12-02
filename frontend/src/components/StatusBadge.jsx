import { LISTING_STATUS } from '../utils/constants';

const MAP = {
  ...LISTING_STATUS,
  PUBLISHED: { label: 'Published', cls: 'bg-green-100 text-green-800' },
  DRAFT: { label: 'Draft', cls: 'bg-gray-200 text-gray-700' },
  PENDING: { label: 'Pending', cls: 'bg-amber-100 text-amber-800' },
  RESPONDED: { label: 'Responded', cls: 'bg-green-100 text-green-800' },
  CLOSED: { label: 'Closed', cls: 'bg-gray-200 text-gray-700' },
  ACTIVE: { label: 'Active', cls: 'bg-green-100 text-green-800' },
  SUSPENDED: { label: 'Suspended', cls: 'bg-red-100 text-red-700' },
  REJECTED: { label: 'Rejected', cls: 'bg-red-100 text-red-700' },
};

export default function StatusBadge({ status }) {
  const s = MAP[status] || { label: status, cls: 'bg-gray-100 text-gray-700' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}
