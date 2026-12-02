import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Trash2 } from 'lucide-react';
import { inquiriesApi } from '../../services';
import { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/format';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import StatusBadge from '../../components/StatusBadge';

export default function Inquiries() {
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [replying, setReplying] = useState(null);
  const [reply, setReply] = useState('');
  const [deleting, setDeleting] = useState(null);
  const canReply = user.role === 'FARMER' || user.role === 'ADMIN';
  const canDelete = user.role === 'BUYER' || user.role === 'ADMIN';

  const list = useQuery({ queryKey: ['inquiries', page, status], queryFn: () => inquiriesApi.list({ page, limit: 10, status }), placeholderData: (p) => p });
  const refresh = () => { qc.invalidateQueries({ queryKey: ['inquiries'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); };

  const send = useMutation({
    mutationFn: () => inquiriesApi.update(replying.id, { reply }),
    onSuccess: () => { toast.success('Reply sent'); refresh(); setReplying(null); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const close = useMutation({
    mutationFn: (id) => inquiriesApi.update(id, { status: 'CLOSED' }),
    onSuccess: () => { toast.success('Inquiry closed'); refresh(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({
    mutationFn: () => inquiriesApi.remove(deleting.id),
    onSuccess: () => { toast.success('Inquiry deleted'); refresh(); setDeleting(null); },
    onError: (e) => { toast.error(errMsg(e)); setDeleting(null); },
  });

  const columns = [
    { key: 'listing', header: 'Listing', render: (i) => <div><p className="font-medium">{i.listing.title}</p><p className="text-xs text-gray-500">{i.listing.crop.name}</p></div> },
    { key: 'who', header: user.role === 'BUYER' ? 'Farmer' : 'Buyer', render: (i) => user.role === 'BUYER' ? i.farmer.name : <div>{i.buyer.name}<p className="text-xs text-gray-500">{i.buyer.phone || i.buyer.email}</p></div> },
    { key: 'message', header: 'Message', render: (i) => (
      <div className="max-w-xs">
        <p>{i.message}</p>{i.quantityKg && <p className="text-xs text-gray-500">Quantity: {i.quantityKg} kg</p>}
        {i.reply && <p className="mt-1 rounded bg-green-50 p-2 text-xs"><b>Reply:</b> {i.reply}</p>}
      </div>
    ) },
    { key: 'status', header: 'Status', render: (i) => <StatusBadge status={i.status} /> },
    { key: 'date', header: 'Date', render: (i) => formatDateTime(i.createdAt) },
    { key: 'actions', header: 'Actions', render: (i) => (
      <div className="flex gap-1">
        {canReply && i.status !== 'CLOSED' && <button className="btn-outline !px-2 !py-1 !text-xs" onClick={() => { setReplying(i); setReply(i.reply || ''); }}><MessageSquare className="h-3 w-3" /> Reply</button>}
        {canReply && i.status === 'RESPONDED' && <button className="btn-ghost !px-2 !py-1 !text-xs" onClick={() => close.mutate(i.id)}>Close</button>}
        {canDelete && <button className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label="Delete inquiry" onClick={() => setDeleting(i)}><Trash2 className="h-4 w-4" /></button>}
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader title={user.role === 'BUYER' ? 'My Inquiries' : 'Buyer Inquiries'} subtitle={user.role === 'BUYER' ? 'Your inquiry history' : 'Inquiries from buyers about your crops'} />
      <div className="mb-4 max-w-xs">
        <FormInput as="select" name="status" aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          options={[{ value: '', label: 'All statuses' }, { value: 'PENDING', label: 'Pending' }, { value: 'RESPONDED', label: 'Responded' }, { value: 'CLOSED', label: 'Closed' }]} />
      </div>
      <DataTable columns={columns} rows={list.data?.data} loading={list.isLoading} error={list.isError ? errMsg(list.error) : null} onRetry={list.refetch} emptyTitle="No inquiries" />
      <Pagination meta={list.data?.meta} onPage={setPage} />

      <Modal open={!!replying} title="Reply to buyer" onClose={() => setReplying(null)}>
        <p className="mb-2 rounded bg-gray-50 p-2 text-sm">{replying?.message}</p>
        <FormInput as="textarea" label="Your reply" name="reply" value={reply} onChange={(e) => setReply(e.target.value)} />
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setReplying(null)}>Cancel</button>
          <button className="btn-primary" disabled={send.isPending || reply.trim().length < 2} onClick={() => send.mutate()}>{send.isPending ? 'Sending...' : 'Send reply'}</button>
        </div>
      </Modal>
      <ConfirmationDialog open={!!deleting} message="Delete this inquiry?" loading={remove.isPending} onConfirm={() => remove.mutate()} onCancel={() => setDeleting(null)} />
    </div>
  );
}
