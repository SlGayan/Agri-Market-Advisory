import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { errMsg, fieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext';
import DataTable from './DataTable';
import Modal from './Modal';
import FormInput from './FormInput';
import ConfirmationDialog from './ConfirmationDialog';
import PageHeader from './PageHeader';

// A reusable list + create/edit modal + delete confirmation.
// fields: [{ name, label, type?: 'text'|'textarea'|'select'|'checkbox'|'number', options?, numeric?, required? }]
// columns: table columns. canEdit(row) / canDelete(row) can hide the buttons for rows the user does not own.
export default function SimpleCrud({
  title, subtitle, noun, queryKey, fetcher, createFn, updateFn, deleteFn, fields, columns, initial = {},
  canEdit = () => true, embedded = false,
}) {
  const toast = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null); // null | 'new' | row
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);

  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey, queryFn: fetcher });

  const toPayload = () => {
    const out = {};
    fields.forEach((f) => {
      let v = form[f.name];
      if (f.type === 'checkbox') v = !!v;
      else if (f.numeric || f.type === 'number') v = v === '' || v === undefined || v === null ? undefined : Number(v);
      out[f.name] = v;
    });
    return out;
  };

  const save = useMutation({
    mutationFn: () => (editing === 'new' ? createFn(toPayload()) : updateFn(editing.id, toPayload())),
    onSuccess: () => {
      toast.success(editing === 'new' ? `${noun} created` : `${noun} updated`);
      qc.invalidateQueries({ queryKey });
      setEditing(null);
    },
    onError: (e) => { setErrors(fieldErrors(e)); toast.error(errMsg(e)); },
  });

  const remove = useMutation({
    mutationFn: () => deleteFn(deleting.id),
    onSuccess: () => { toast.success(`${noun} deleted`); qc.invalidateQueries({ queryKey }); setDeleting(null); },
    onError: (e) => { toast.error(errMsg(e)); setDeleting(null); },
  });

  const openNew = () => {
    const base = {};
    fields.forEach((f) => { base[f.name] = f.type === 'checkbox' ? true : (f.options?.[0]?.value ?? ''); });
    setForm({ ...base, ...initial });
    setErrors({});
    setEditing('new');
  };
  const openEdit = (row) => { setForm({ ...row }); setErrors({}); setEditing(row); };

  const cols = [
    ...columns,
    {
      key: 'actions', header: 'Actions',
      render: (r) => canEdit(r) && (
        <div className="flex gap-1">
          <button className="rounded p-1.5 hover:bg-green-100" aria-label={`Edit ${noun}`} onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></button>
          <button className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label={`Delete ${noun}`} onClick={() => setDeleting(r)}><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ];

  return (
    <div>
      {!embedded && <PageHeader title={title} subtitle={subtitle} action={<button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" /> Add {noun}</button>} />}
      {embedded && <div className="mb-3 flex justify-end"><button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" /> Add {noun}</button></div>}
      <DataTable columns={cols} rows={data?.data} loading={isLoading} error={isError ? errMsg(error) : null} onRetry={refetch} emptyTitle={`No ${noun.toLowerCase()}s yet`} />

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? `Add ${noun}` : `Edit ${noun}`}>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
          {fields.map((f) => (
            <FormInput key={f.name} label={f.label} name={f.name}
              type={f.type === 'textarea' || f.type === 'select' ? undefined : f.type || 'text'}
              as={f.type === 'textarea' ? 'textarea' : f.type === 'select' ? 'select' : 'input'}
              options={f.options}
              value={f.type === 'checkbox' ? !!form[f.name] : form[f.name] ?? ''}
              onChange={(e) => setForm({ ...form, [f.name]: f.type === 'checkbox' ? e.target.checked : e.target.value })}
              error={errors[f.name]} />
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" disabled={save.isPending}>{save.isPending ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog open={!!deleting} message={`Delete this ${noun.toLowerCase()}? This cannot be undone.`} loading={remove.isPending}
        onConfirm={() => remove.mutate()} onCancel={() => setDeleting(null)} />
    </div>
  );
}
