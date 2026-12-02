import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { advisoriesApi, catalogApi, uploadApi } from '../../services';
import { errMsg, fieldErrors } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { assetUrl, formatDate } from '../../utils/format';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import StatusBadge from '../../components/StatusBadge';

const empty = { title: '', summary: '', content: '', practices: '', imageUrl: '', advisoryCategoryId: '', cropCategoryId: '', status: 'DRAFT' };

export default function AdvisoryManage() {
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const [uploading, setUploading] = useState(false);

  const advCats = useQuery({ queryKey: ['advisory-categories'], queryFn: catalogApi.advisoryCategories });
  const cropCats = useQuery({ queryKey: ['categories'], queryFn: catalogApi.categories });
  const list = useQuery({ queryKey: ['advisories-manage', page, status], queryFn: () => advisoriesApi.manage({ page, limit: 8, status }), placeholderData: (p) => p });
  const refresh = () => ['advisories-manage', 'advisories', 'dashboard'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));

  const save = useMutation({
    mutationFn: () => {
      const body = { ...form, advisoryCategoryId: Number(form.advisoryCategoryId), cropCategoryId: form.cropCategoryId ? Number(form.cropCategoryId) : null };
      return editing === 'new' ? advisoriesApi.create(body) : advisoriesApi.update(editing.id, body);
    },
    onSuccess: () => { toast.success(form.status === 'PUBLISHED' ? 'Advisory published' : 'Advisory saved'); refresh(); setEditing(null); },
    onError: (e) => { setErrors(fieldErrors(e)); toast.error(errMsg(e)); },
  });
  const togglePublish = useMutation({
    mutationFn: (a) => advisoriesApi.update(a.id, { status: a.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' }),
    onSuccess: () => { toast.success('Status updated'); refresh(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({
    mutationFn: () => advisoriesApi.remove(deleting.id),
    onSuccess: () => { toast.success('Advisory deleted'); refresh(); setDeleting(null); },
    onError: (e) => { toast.error(errMsg(e)); setDeleting(null); },
  });

  const openNew = () => { setForm({ ...empty, advisoryCategoryId: advCats.data?.data?.[0]?.id || '' }); setErrors({}); setEditing('new'); };
  const openEdit = (a) => {
    setForm({ title: a.title, summary: a.summary, content: a.content, practices: a.practices || '', imageUrl: a.imageUrl || '', advisoryCategoryId: a.advisoryCategoryId, cropCategoryId: a.cropCategoryId || '', status: a.status });
    setErrors({}); setEditing(a);
  };
  const on = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try { const url = await uploadApi.image(file); setForm((f) => ({ ...f, imageUrl: url })); toast.success('Image uploaded'); }
    catch (err) { toast.error(errMsg(err)); } finally { setUploading(false); e.target.value = ''; }
  };

  const can = (a) => user.role === 'ADMIN' || a.authorId === user.id;
  const columns = [
    { key: 'title', header: 'Title', render: (a) => <div><p className="font-medium">{a.title}</p><p className="text-xs text-gray-500">{a.advisoryCategory.name}{a.cropCategory ? ` · ${a.cropCategory.name}` : ''}</p></div> },
    { key: 'author', header: 'Author', render: (a) => a.author?.name || '-' },
    { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
    { key: 'date', header: 'Published', render: (a) => formatDate(a.publishedAt) },
    { key: 'actions', header: 'Actions', render: (a) => (
      <div className="flex items-center gap-1">
        <Link to={`/advisories/${a.id}`} className="rounded p-1.5 hover:bg-green-100" aria-label="View"><Eye className="h-4 w-4" /></Link>
        {can(a) && <>
          <button className="btn-outline !px-2 !py-1 !text-xs" onClick={() => togglePublish.mutate(a)}>{a.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}</button>
          <button className="rounded p-1.5 hover:bg-green-100" aria-label="Edit" onClick={() => openEdit(a)}><Pencil className="h-4 w-4" /></button>
          <button className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label="Delete" onClick={() => setDeleting(a)}><Trash2 className="h-4 w-4" /></button>
        </>}
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader title="Manage Advisories" subtitle={user.role === 'ADMIN' ? 'All advisories' : 'Your advisories (drafts and published)'} action={<button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" /> New advisory</button>} />
      <div className="mb-4 max-w-xs">
        <FormInput as="select" name="status" aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          options={[{ value: '', label: 'All' }, { value: 'PUBLISHED', label: 'Published' }, { value: 'DRAFT', label: 'Drafts' }]} />
      </div>
      <DataTable columns={columns} rows={list.data?.data} loading={list.isLoading} error={list.isError ? errMsg(list.error) : null} onRetry={list.refetch} emptyTitle="No advisories yet" />
      <Pagination meta={list.data?.meta} onPage={setPage} />

      <Modal open={!!editing} wide title={editing === 'new' ? 'New advisory' : 'Edit advisory'} onClose={() => setEditing(null)}>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
          <FormInput className="sm:col-span-2" label="Title" name="title" value={form.title} onChange={on} error={errors.title} />
          <FormInput as="select" label="Advisory category" name="advisoryCategoryId" value={form.advisoryCategoryId} onChange={on} error={errors.advisoryCategoryId}
            options={(advCats.data?.data || []).map((c) => ({ value: c.id, label: c.name }))} />
          <FormInput as="select" label="Crop category (optional)" name="cropCategoryId" value={form.cropCategoryId} onChange={on}
            options={[{ value: '', label: 'General' }, ...(cropCats.data?.data || []).map((c) => ({ value: c.id, label: c.name }))]} />
          <FormInput as="textarea" rows={2} className="sm:col-span-2" label="Short description" name="summary" value={form.summary} onChange={on} error={errors.summary} />
          <FormInput as="textarea" rows={6} className="sm:col-span-2" label="Full description" name="content" value={form.content} onChange={on} error={errors.content} />
          <FormInput as="textarea" rows={4} className="sm:col-span-2" label="Recommended practices (one per line)" name="practices" value={form.practices} onChange={on} error={errors.practices} />
          <div>
            <span className="label">Image (optional)</span>
            <label className="btn-outline cursor-pointer"><ImagePlus className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Choose image'}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} disabled={uploading} /></label>
            {form.imageUrl && <img src={assetUrl(form.imageUrl)} alt="Preview" className="mt-2 h-16 rounded object-cover" />}
          </div>
          <FormInput as="select" label="Status" name="status" value={form.status} onChange={on} options={[{ value: 'DRAFT', label: 'Draft' }, { value: 'PUBLISHED', label: 'Published' }]} />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" disabled={save.isPending || uploading}>{save.isPending ? 'Saving...' : 'Save advisory'}</button>
          </div>
        </form>
      </Modal>
      <ConfirmationDialog open={!!deleting} message={`Delete "${deleting?.title}"?`} loading={remove.isPending} onConfirm={() => remove.mutate()} onCancel={() => setDeleting(null)} />
    </div>
  );
}
