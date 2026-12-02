import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { catalogApi, pricesApi } from '../../services';
import { errMsg, fieldErrors } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatLKR } from '../../utils/format';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import ConfirmationDialog from '../../components/ConfirmationDialog';

const today = () => new Date().toISOString().slice(0, 10);

export default function PriceManage() {
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [cropId, setCropId] = useState('');
  const [marketId, setMarketId] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);

  const crops = useQuery({ queryKey: ['crop-types'], queryFn: catalogApi.cropTypes });
  const markets = useQuery({ queryKey: ['markets'], queryFn: catalogApi.markets });
  const list = useQuery({ queryKey: ['prices-manage', page, cropId, marketId], queryFn: () => pricesApi.list({ page, limit: 12, cropId, marketId }), placeholderData: (p) => p });
  const refresh = () => ['prices-manage', 'prices-latest', 'trend', 'compare', 'home-prices'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));

  const save = useMutation({
    mutationFn: () => {
      const body = { cropId: Number(form.cropId), marketId: Number(form.marketId), pricePerKg: Number(form.pricePerKg), unit: 'kg', source: form.source, recordedDate: form.recordedDate };
      return editing === 'new' ? pricesApi.create(body) : pricesApi.update(editing.id, body);
    },
    onSuccess: () => { toast.success('Price saved'); refresh(); setEditing(null); },
    onError: (e) => { setErrors(fieldErrors(e)); toast.error(errMsg(e)); },
  });
  const remove = useMutation({
    mutationFn: () => pricesApi.remove(deleting.id),
    onSuccess: () => { toast.success('Price deleted'); refresh(); setDeleting(null); },
    onError: (e) => { toast.error(errMsg(e)); setDeleting(null); },
  });

  const openNew = () => {
    setForm({ cropId: crops.data?.data?.[0]?.id || '', marketId: markets.data?.data?.[0]?.id || '', pricePerKg: '', recordedDate: today(), source: user.role === 'ADMIN' ? 'Administrator entry' : 'Agricultural officer entry' });
    setErrors({}); setEditing('new');
  };
  const openEdit = (r) => {
    setForm({ cropId: r.cropId, marketId: r.marketId, pricePerKg: r.pricePerKg, recordedDate: r.recordedDate.slice(0, 10), source: r.source });
    setErrors({}); setEditing(r);
  };
  const on = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const opt = (arr, label) => [{ value: '', label }, ...(arr || []).map((x) => ({ value: x.id, label: x.name }))];

  const columns = [
    { key: 'crop', header: 'Crop', render: (r) => <span className="font-medium">{r.crop.name}</span> },
    { key: 'market', header: 'Market', render: (r) => r.market.name },
    { key: 'price', header: 'Price / kg', render: (r) => formatLKR(r.pricePerKg) },
    { key: 'date', header: 'Date', render: (r) => formatDate(r.recordedDate) },
    { key: 'source', header: 'Source', render: (r) => <span className="text-xs text-gray-500">{r.source}</span> },
    { key: 'by', header: 'Entered by', render: (r) => r.recordedBy?.name || '-' },
    { key: 'actions', header: 'Actions', render: (r) => (
      <div className="flex gap-1">
        <button className="rounded p-1.5 hover:bg-green-100" aria-label="Edit price" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></button>
        <button className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label="Delete price" onClick={() => setDeleting(r)}><Trash2 className="h-4 w-4" /></button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader title="Market Price Management" subtitle="Internal price service: records you add here appear on the public Market Prices page" action={<button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" /> Add price</button>} />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <FormInput as="select" name="fc" aria-label="Crop" value={cropId} onChange={(e) => { setCropId(e.target.value); setPage(1); }} options={opt(crops.data?.data, 'All crops')} />
        <FormInput as="select" name="fm" aria-label="Market" value={marketId} onChange={(e) => { setMarketId(e.target.value); setPage(1); }} options={opt(markets.data?.data, 'All markets')} />
      </div>
      <DataTable columns={columns} rows={list.data?.data} loading={list.isLoading} error={list.isError ? errMsg(list.error) : null} onRetry={list.refetch} emptyTitle="No price records" />
      <Pagination meta={list.data?.meta} onPage={setPage} />

      <Modal open={!!editing} title={editing === 'new' ? 'Add price' : 'Edit price'} onClose={() => setEditing(null)}>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
          <FormInput as="select" label="Crop" name="cropId" value={form.cropId} onChange={on} error={errors.cropId} options={opt(crops.data?.data, 'Select crop').slice(1)} />
          <FormInput as="select" label="Market" name="marketId" value={form.marketId} onChange={on} error={errors.marketId} options={opt(markets.data?.data, 'Select market').slice(1)} />
          <FormInput label="Price (LKR per kg)" name="pricePerKg" type="number" min="0" step="0.01" value={form.pricePerKg} onChange={on} error={errors.pricePerKg} />
          <FormInput label="Recorded date" name="recordedDate" type="date" max={today()} value={form.recordedDate} onChange={on} error={errors.recordedDate} hint="One price per crop, market and date" />
          <FormInput label="Source" name="source" value={form.source} onChange={on} error={errors.source} hint="Where did this price come from?" />
          <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" disabled={save.isPending}>{save.isPending ? 'Saving...' : 'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmationDialog open={!!deleting} message="Delete this price record?" loading={remove.isPending} onConfirm={() => remove.mutate()} onCancel={() => setDeleting(null)} />
    </div>
  );
}
