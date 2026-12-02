import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { usersApi } from '../../services';
import { errMsg, fieldErrors } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DISTRICTS, ROLE_LABEL } from '../../utils/constants';
import PageHeader from '../../components/PageHeader';
import FormInput from '../../components/FormInput';

export default function Profile() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const p = user.farmerProfile || user.buyerProfile || user.officerProfile || {};
  const [form, setForm] = useState({
    name: user.name || '', phone: user.phone || '', district: p.district || '', address: p.address || '',
    farmName: p.farmName || '', bio: p.bio || '', businessName: p.businessName || '', designation: p.designation || '', office: p.office || '',
  });
  const [errors, setErrors] = useState({});
  const on = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = useMutation({
    mutationFn: () => {
      const body = { name: form.name, phone: form.phone };
      if (user.role === 'FARMER') Object.assign(body, { farmName: form.farmName, district: form.district, address: form.address, bio: form.bio });
      if (user.role === 'BUYER') Object.assign(body, { businessName: form.businessName, district: form.district, address: form.address });
      if (user.role === 'OFFICER') Object.assign(body, { designation: form.designation, office: form.office, district: form.district });
      return usersApi.update(user.id, body);
    },
    onSuccess: async () => { await refresh(); setErrors({}); toast.success('Profile updated'); },
    onError: (e) => { setErrors(fieldErrors(e)); toast.error(errMsg(e)); },
  });

  return (
    <div className="max-w-2xl">
      <PageHeader title="My Profile" subtitle={`${ROLE_LABEL[user.role]} account`} />
      <form className="card grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <FormInput label="Email" name="email" value={user.email} disabled readOnly />
        <FormInput label="Full name" name="name" value={form.name} onChange={on} error={errors.name} />
        <FormInput label="Phone" name="phone" value={form.phone} onChange={on} error={errors.phone} />
        {user.role !== 'ADMIN' && (
          <FormInput as="select" label="District" name="district" value={form.district} onChange={on}
            options={[{ value: '', label: 'Select district' }, ...DISTRICTS.map((d) => ({ value: d, label: d }))]} />
        )}
        {user.role === 'FARMER' && <>
          <FormInput label="Farm name" name="farmName" value={form.farmName} onChange={on} error={errors.farmName} />
          <FormInput label="Address" name="address" value={form.address} onChange={on} error={errors.address} />
          <FormInput as="textarea" className="sm:col-span-2" label="About your farm" name="bio" value={form.bio} onChange={on} error={errors.bio} />
        </>}
        {user.role === 'BUYER' && <>
          <FormInput label="Business name" name="businessName" value={form.businessName} onChange={on} error={errors.businessName} />
          <FormInput label="Address" name="address" value={form.address} onChange={on} error={errors.address} />
        </>}
        {user.role === 'OFFICER' && <>
          <FormInput label="Designation" name="designation" value={form.designation} onChange={on} error={errors.designation} />
          <FormInput label="Office" name="office" value={form.office} onChange={on} error={errors.office} />
        </>}
        <div className="sm:col-span-2"><button className="btn-primary" disabled={save.isPending}>{save.isPending ? 'Saving...' : 'Save changes'}</button></div>
      </form>
    </div>
  );
}
