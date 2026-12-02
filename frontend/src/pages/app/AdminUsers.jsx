import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2, UserPlus } from 'lucide-react';
import { usersApi } from '../../services';
import { errMsg, fieldErrors } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';
import { ROLE_LABEL } from '../../utils/constants';
import useDebounce from '../../hooks/useDebounce';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import ConfirmationDialog from '../../components/ConfirmationDialog';

const emptyForm = { name: '', email: '', password: '', phone: '', role: 'OFFICER' };

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounce(search);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);

  const list = useQuery({ queryKey: ['users', q, role, status, page], queryFn: () => usersApi.list({ search: q, role, status, page, limit: 10 }), placeholderData: (p) => p });
  const refresh = () => qc.invalidateQueries({ queryKey: ['users'] });

  const setUserStatus = useMutation({
    mutationFn: ({ id, status: s }) => usersApi.update(id, { status: s }),
    onSuccess: () => { toast.success('Account status updated'); refresh(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const create = useMutation({
    mutationFn: () => usersApi.create(form),
    onSuccess: () => { toast.success('User created'); refresh(); setCreating(false); },
    onError: (e) => { setErrors(fieldErrors(e)); toast.error(errMsg(e)); },
  });
  const remove = useMutation({
    mutationFn: () => usersApi.remove(deleting.id),
    onSuccess: () => { toast.success('User deleted'); refresh(); setDeleting(null); },
    onError: (e) => { toast.error(errMsg(e)); setDeleting(null); },
  });
  const on = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const columns = [
    { key: 'name', header: 'Name', render: (u) => <div><p className="font-medium">{u.name}</p><p className="text-xs text-gray-500">{u.email}</p></div> },
    { key: 'role', header: 'Role', render: (u) => ROLE_LABEL[u.role] },
    { key: 'phone', header: 'Phone', render: (u) => u.phone || '-' },
    { key: 'status', header: 'Status', render: (u) => (
      <select aria-label="Account status" className="input !py-1 !text-xs" value={u.status} disabled={u.id === me.id}
        onChange={(e) => setUserStatus.mutate({ id: u.id, status: e.target.value })}>
        <option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option><option value="REJECTED">Rejected</option><option value="PENDING">Pending</option>
      </select>
    ) },
    { key: 'date', header: 'Joined', render: (u) => formatDate(u.createdAt) },
    { key: 'actions', header: '', render: (u) => u.id !== me.id && <button className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label="Delete user" onClick={() => setDeleting(u)}><Trash2 className="h-4 w-4" /></button> },
  ];

  return (
    <div>
      <PageHeader title="User Management" subtitle="Approve, suspend or remove accounts" action={<button className="btn-primary" onClick={() => { setForm(emptyForm); setErrors({}); setCreating(true); }}><UserPlus className="h-4 w-4" /> Create user</button>} />
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name or email" />
        <FormInput as="select" name="role" aria-label="Role" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}
          options={[{ value: '', label: 'All roles' }, ...Object.entries(ROLE_LABEL).map(([v, l]) => ({ value: v, label: l }))]} />
        <FormInput as="select" name="status" aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          options={[{ value: '', label: 'All statuses' }, { value: 'ACTIVE', label: 'Active' }, { value: 'SUSPENDED', label: 'Suspended' }, { value: 'REJECTED', label: 'Rejected' }, { value: 'PENDING', label: 'Pending' }]} />
      </div>
      <DataTable columns={columns} rows={list.data?.data} loading={list.isLoading} error={list.isError ? errMsg(list.error) : null} onRetry={list.refetch} emptyTitle="No users found" />
      <Pagination meta={list.data?.meta} onPage={setPage} />

      <Modal open={creating} title="Create user" onClose={() => setCreating(false)}>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); create.mutate(); }}>
          <FormInput as="select" label="Role" name="role" value={form.role} onChange={on} options={Object.entries(ROLE_LABEL).map(([v, l]) => ({ value: v, label: l }))} />
          <FormInput label="Full name" name="name" value={form.name} onChange={on} error={errors.name} />
          <FormInput label="Email" name="email" type="email" value={form.email} onChange={on} error={errors.email} />
          <FormInput label="Phone" name="phone" value={form.phone} onChange={on} error={errors.phone} />
          <FormInput label="Temporary password" name="password" type="password" value={form.password} onChange={on} error={errors.password} hint="At least 8 characters with letters and numbers" />
          <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setCreating(false)}>Cancel</button><button className="btn-primary" disabled={create.isPending}>{create.isPending ? 'Creating...' : 'Create'}</button></div>
        </form>
      </Modal>
      <ConfirmationDialog open={!!deleting} message={`Delete ${deleting?.name}? All of their listings and inquiries will be removed.`} loading={remove.isPending} onConfirm={() => remove.mutate()} onCancel={() => setDeleting(null)} />
    </div>
  );
}
