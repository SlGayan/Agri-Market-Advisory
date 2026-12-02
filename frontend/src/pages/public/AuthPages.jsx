import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authApi } from '../../services';
import { errMsg, fieldErrors } from '../../services/api';
import { DISTRICTS } from '../../utils/constants';
import FormInput from '../../components/FormInput';

function Shell({ title, subtitle, children }) {
  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <div className="mb-4 text-center">
          <Sprout className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-2 text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}

const demo = [
  ['Admin', 'admin@agriportal.lk', 'Admin@123'], ['Officer', 'officer@agriportal.lk', 'Officer@123'],
  ['Farmer', 'farmer@agriportal.lk', 'Farmer@123'], ['Buyer', 'buyer@agriportal.lk', 'Buyer@123'],
];

export function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const on = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({});
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate(location.state?.from?.pathname || '/app/dashboard', { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err)); toast.error(errMsg(err));
    } finally { setBusy(false); }
  };

  return (
    <Shell title="Login" subtitle="Access your AgriPortal account">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormInput label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={on} error={errors.email} />
        <FormInput label="Password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={on} error={errors.password} />
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in...' : 'Login'}</button>
      </form>
      <div className="mt-4 flex justify-between text-sm">
        <Link to="/forgot-password" className="text-primary hover:underline">Forgot password?</Link>
        <Link to="/register" className="text-primary hover:underline">Create account</Link>
      </div>
      <div className="mt-5 rounded-lg bg-green-50 p-3 text-xs text-gray-600">
        <p className="mb-2 font-semibold">Demo accounts (click to fill)</p>
        <div className="flex flex-wrap gap-2">
          {demo.map(([r, email, password]) => <button key={r} type="button" className="btn-outline !py-1 !text-xs" onClick={() => setForm({ email, password })}>{r}</button>)}
        </div>
      </div>
    </Shell>
  );
}

export function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'FARMER', district: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const on = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({});
    try {
      await register(form);
      toast.success('Account created');
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err)); toast.error(errMsg(err));
    } finally { setBusy(false); }
  };

  return (
    <Shell title="Create account" subtitle="Join as a farmer or buyer">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <FormInput as="select" label="I am a" name="role" value={form.role} onChange={on} options={[{ value: 'FARMER', label: 'Farmer' }, { value: 'BUYER', label: 'Buyer' }]} />
        <FormInput label="Full name" name="name" value={form.name} onChange={on} error={errors.name} />
        <FormInput label="Email" name="email" type="email" value={form.email} onChange={on} error={errors.email} />
        <FormInput label="Phone" name="phone" value={form.phone} onChange={on} error={errors.phone} />
        <FormInput as="select" label="District" name="district" value={form.district} onChange={on} error={errors.district}
          options={[{ value: '', label: 'Select district' }, ...DISTRICTS.map((d) => ({ value: d, label: d }))]} />
        <FormInput label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters with letters and numbers" value={form.password} onChange={on} error={errors.password} />
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating...' : 'Register'}</button>
      </form>
      <p className="mt-4 text-center text-sm">Already registered? <Link to="/login" className="text-primary hover:underline">Login</Link></p>
      <p className="mt-2 text-center text-xs text-gray-500">Officer and administrator accounts are created by an administrator.</p>
    </Shell>
  );
}

export function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await authApi.forgot({ email });
      setToken(res.data?.devResetToken || null);
      setDone(true);
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Shell title="Forgot password" subtitle="We will create a reset token for your account">
      {done ? (
        <div className="space-y-3 text-sm">
          <p>If that email is registered, a reset token has been created.</p>
          {token ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="font-medium text-amber-800">Development mode: no email server is configured.</p>
              <Link className="mt-1 block break-all text-primary underline" to={`/reset-password?token=${token}`}>Click here to reset your password</Link>
            </div>
          ) : <p className="text-gray-500">In production, the token would be emailed to you.</p>}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <FormInput label="Email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait...' : 'Create reset token'}</button>
        </form>
      )}
      <p className="mt-4 text-center text-sm"><Link to="/login" className="text-primary hover:underline">Back to login</Link></p>
    </Shell>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({});
    try {
      await authApi.reset({ token: params.get('token') || '', password });
      toast.success('Password updated. Please login.');
      navigate('/login');
    } catch (err) { setErrors(fieldErrors(err)); toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Shell title="Reset password">
      <form onSubmit={submit} className="space-y-4">
        <FormInput label="New password" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} hint="At least 8 characters with letters and numbers" />
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Saving...' : 'Reset password'}</button>
      </form>
    </Shell>
  );
}
