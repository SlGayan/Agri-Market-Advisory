import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { MapPin, Phone, Sprout, User } from 'lucide-react';
import { cropsApi, inquiriesApi } from '../../services';
import { errMsg, fieldErrors } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { assetUrl, formatDate, formatLKR } from '../../utils/format';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import StatusBadge from '../../components/StatusBadge';
import FormInput from '../../components/FormInput';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ message: '', quantityKg: '' });
  const [errors, setErrors] = useState({});
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['listing', id], queryFn: () => cropsApi.get(id) });

  const send = useMutation({
    mutationFn: () => inquiriesApi.create({ listingId: Number(id), message: form.message, quantityKg: form.quantityKg ? Number(form.quantityKg) : null }),
    onSuccess: () => { toast.success('Inquiry sent to the farmer'); setForm({ message: '', quantityKg: '' }); setErrors({}); },
    onError: (e) => { setErrors(fieldErrors(e)); toast.error(errMsg(e)); },
  });

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage message={errMsg(error)} onRetry={refetch} />;
  const l = data.data;
  const img = assetUrl(l.imageUrl);
  const fp = l.farmer.farmerProfile;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Link to="/marketplace" className="text-sm text-primary hover:underline">&larr; Back to marketplace</Link>
        <div className="flex h-72 items-center justify-center overflow-hidden rounded-xl bg-green-50">
          {img ? <img src={img} alt={l.title} className="h-full w-full object-cover" /> : <Sprout className="h-16 w-16 text-green-300" />}
        </div>
        <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold">{l.title}</h1><StatusBadge status={l.status} /></div>
        <p className="text-3xl font-bold text-primary">{formatLKR(l.pricePerKg)} <span className="text-sm font-normal text-gray-500">per kg</span></p>
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div className="card !p-3"><p className="text-gray-500">Crop</p><p className="font-medium">{l.crop.name}</p></div>
          <div className="card !p-3"><p className="text-gray-500">Category</p><p className="font-medium">{l.crop.category.name}</p></div>
          <div className="card !p-3"><p className="text-gray-500">Quantity</p><p className="font-medium">{l.quantityKg} kg</p></div>
          <div className="card !p-3"><p className="text-gray-500">Listed</p><p className="font-medium">{formatDate(l.createdAt)}</p></div>
        </div>
        <p className="flex items-center gap-1 text-sm text-gray-600"><MapPin className="h-4 w-4" /> {l.location ? `${l.location}, ` : ''}{l.district}</p>
        {l.description && <p className="whitespace-pre-line text-gray-700">{l.description}</p>}
      </div>

      <aside className="space-y-4">
        <div className="card">
          <h3 className="mb-2 font-semibold">Farmer</h3>
          <p className="flex items-center gap-2"><User className="h-4 w-4" /> {l.farmer.name}</p>
          {fp?.farmName && <p className="mt-1 text-sm text-gray-600">{fp.farmName}</p>}
          {fp?.district && <p className="text-sm text-gray-600">{fp.district}</p>}
          {l.farmer.phone && <p className="mt-2 flex items-center gap-2 text-sm"><Phone className="h-4 w-4" /> <a href={`tel:${l.farmer.phone}`} className="text-primary hover:underline">{l.farmer.phone}</a></p>}
          {fp?.bio && <p className="mt-2 text-sm text-gray-600">{fp.bio}</p>}
        </div>

        <div className="card">
          <h3 className="mb-3 font-semibold">Send an inquiry</h3>
          {!user ? (
            <p className="text-sm text-gray-600"><Link to="/login" state={{ from: { pathname: `/marketplace/${id}` } }} className="text-primary underline">Log in</Link> as a buyer to contact this farmer.</p>
          ) : user.role !== 'BUYER' ? (
            <p className="text-sm text-gray-600">Only buyer accounts can send inquiries.</p>
          ) : l.status !== 'AVAILABLE' ? (
            <p className="text-sm text-gray-600">This listing is not available right now.</p>
          ) : (
            <div className="space-y-3">
              <FormInput label="Quantity needed (kg)" name="quantityKg" type="number" min="1" value={form.quantityKg} onChange={(e) => setForm({ ...form, quantityKg: e.target.value })} error={errors.quantityKg} />
              <FormInput as="textarea" label="Message" name="message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={errors.message} />
              <button className="btn-primary w-full" disabled={send.isPending} onClick={() => send.mutate()}>{send.isPending ? 'Sending...' : 'Send inquiry'}</button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
