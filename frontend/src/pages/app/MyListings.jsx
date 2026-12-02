import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { catalogApi, cropsApi, uploadApi } from '../../services';
import { errMsg, fieldErrors } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { assetUrl, formatLKR } from '../../utils/format';
import { DISTRICTS } from '../../utils/constants';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import StatusBadge from '../../components/StatusBadge';
import SearchBar from '../../components/SearchBar';
import useDebounce from '../../hooks/useDebounce';

const empty = { cropId: '', title: '', description: '', pricePerKg: '', quantityKg: '', district: 'Kandy', location: '', imageUrl: '', status: 'AVAILABLE' };

export default function MyListings() {
  const toast = useToast();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const q = useDebounce(search);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const [uploading, setUploading] = useState(false);

  const crops = useQuery({ queryKey: ['crop-types'], queryFn: catalogApi.cropTypes });
  const list = useQuery({ queryKey: ['my-listings', page, q, status], queryFn: () => cropsApi.mine({ page, limit: 8, search: q, status }), placeholderData: (p) => p });
  const refresh = () => { qc.invalidateQueries({ queryKey: ['my-listings'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); };

  const save = useMutation({
    mutationFn: () => {
      const body = { ...form, cropId: Number(form.cropId), pricePerKg: Number(form.pricePerKg), quantityKg: Number(form.quantityKg) };
      return editing === 'new' ? cropsApi.create(body) : cropsApi.update(editing.id, body);
    },
    onSuccess: () => { toast.success(editing === 'new' ? 'Listing created' : 'Listing updated'); refresh(); setEditing(null); },
    onError: (e) => { setErrors(fieldErrors(e)); toast.error(errMsg(e)); },
  });
  const changeStatus = useMutation({
    mutationFn: ({ id, status: s }) => cropsApi.update(id, { status: s }),
    onSuccess: () => { toast.success('Status updated'); refresh(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({
    mutationFn: () => cropsApi.remove(deleting.id),
    onSuccess: () => { toast.success('Listing deleted'); refresh(); setDeleting(null); },
    onError: (e) => { toast.error(errMsg(e)); setDeleting(null); },
  });

  const openNew = () => { setForm({ ...empty, cropId: crops.data?.data?.[0]?.id || '' }); setErrors({}); setEditing('new'); };
  const openEdit = (l) => {
    setForm({ cropId: l.cropId, title: l.title, description: l.description || '', pricePerKg: l.pricePerKg, quantityKg: l.quantityKg, district: l.district, location: l.location || '', imageUrl: l.imageUrl || '', status: l.status });
    setErrors({}); setEditing(l);
  };
  const on = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try { setForm((f) => ({ ...f, imageUrl: '' })); const url = await uploadApi.image(file); setForm((f) => ({ ...f, imageUrl: url })); toast.success('Image uploaded'); }
    catch (err) { toast.error(errMsg(err)); } finally { setUploading(false); e.target.value = ''; }
  };

  const columns = [
    { key: 'title', header: 'Listing', render: (l) => <div className="flex items-center gap-3">{l.imageUrl ? <img src={assetUrl(l.imageUrl)} alt="" className="h-10 w-10 rounded object-cover" /> : <div className="h-10 w-10 rounded bg-green-50" />}<div><p className="font-medium">{l.title}</p><p className="text-xs text-gray-500">{l.crop.name} &middot; {l.district}</p></div></div> },
    { key: 'price', header: 'Price / kg', render: (l) => formatLKR(l.pricePerKg) },
    { key: 'qty', header: 'Quantity', render: (l) => `${l.quantityKg} kg` },
    { key: 'status', header: 'Status', render: (l) => (
      <select aria-label="Change status" className="input !py-1 !text-xs" value={l.status} onChange={(e) => changeStatus.mutate({ id: l.id, status: e.target.value })}>
        <option value="AVAILABLE">Available</option><option value="OUT_OF_STOCK">Out of Stock</option><option value="INACTIVE">Inactive</option>
      </select>
    ) },
    { key: 'actions', header: 'Actions', render: (l) => (
      <div className="flex gap-1">
        <button className="rounded p-1.5 hover:bg-green-100" aria-label="Edit listing" onClick={() => openEdit(l)}><Pencil className="h-4 w-4" /></button>
        <button className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label="Delete listing" onClick={() => setDeleting(l)}><Trash2 className="h-4 w-4" /></button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader title="My Listings" subtitle="Crops you are selling" action={<button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" /> New listing</button>} />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2"><SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search my listings" /></div>
        <FormInput as="select" name="status" aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          options={[{ value: '', label: 'All statuses' }, { value: 'AVAILABLE', label: 'Available' }, { value: 'OUT_OF_STOCK', label: 'Out of Stock' }, { value: 'INACTIVE', label: 'Inactive' }]} />
      </div>
      <DataTable columns={columns} rows={list.data?.data} loading={list.isLoading} error={list.isError ? errMsg(list.error) : null} onRetry={list.refetch}
        emptyTitle="No listings yet" emptyMessage="Create your first listing so buyers can find your crops." />
      <Pagination meta={list.data?.meta} onPage={setPage} />

      <Modal open={!!editing} wide onClose={() => setEditing(null)} title={editing === 'new' ? 'New listing' : 'Edit listing'}>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
          <FormInput as="select" label="Crop" name="cropId" value={form.cropId} onChange={on} error={errors.cropId}
            options={(crops.data?.data || []).map((c) => ({ value: c.id, label: `${c.name} (${c.category.name})` }))} />
          <FormInput label="Title" name="title" value={form.title} onChange={on} error={errors.title} />
          <FormInput label="Price per kg (LKR)" name="pricePerKg" type="number" min="0" step="0.01" value={form.pricePerKg} onChange={on} error={errors.pricePerKg} />
          <FormInput label="Available quantity (kg)" name="quantityKg" type="number" min="0" value={form.quantityKg} onChange={on} error={errors.quantityKg} />
          <FormInput as="select" label="District" name="district" value={form.district} onChange={on} error={errors.district} options={DISTRICTS.map((d) => ({ value: d, label: d }))} />
          <FormInput label="Location / town" name="location" value={form.location} onChange={on} error={errors.location} />
          <FormInput as="select" label="Status" name="status" value={form.status} onChange={on}
            options={[{ value: 'AVAILABLE', label: 'Available' }, { value: 'OUT_OF_STOCK', label: 'Out of Stock' }, { value: 'INACTIVE', label: 'Inactive' }]} />
          <div>
            <span className="label">Crop image (JPG/PNG/WEBP, max 2MB)</span>
            <label className="btn-outline cursor-pointer"><ImagePlus className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Choose image'}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} disabled={uploading} />
            </label>
            {form.imageUrl && <img src={assetUrl(form.imageUrl)} alt="Preview" className="mt-2 h-20 rounded object-cover" />}
          </div>
          <FormInput as="textarea" className="sm:col-span-2" label="Description" name="description" value={form.description} onChange={on} error={errors.description} />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" disabled={save.isPending || uploading}>{save.isPending ? 'Saving...' : 'Save listing'}</button>
          </div>
        </form>
      </Modal>
      <ConfirmationDialog open={!!deleting} message={`Delete "${deleting?.title}"? Inquiries about it will also be removed.`} loading={remove.isPending} onConfirm={() => remove.mutate()} onCancel={() => setDeleting(null)} />
    </div>
  );
}
