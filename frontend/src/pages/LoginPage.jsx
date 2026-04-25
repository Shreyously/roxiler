import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthSplitCard from '../components/ui/AuthSplitCard';
import PasswordField from '../components/ui/PasswordField';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setIsSubmitting(true);
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitCard
      fullHeight
      cardClassName="min-h-[500px]"
      sideTitle="Store Rating Platform"
      sideText="Sign in to manage ratings and explore store insights by role."
      sideHint={<>Demo admin: <strong>admin@platform.com</strong></>}
      title="Sign In"
      subtitle="Welcome back"
      footer={<><span>New user? </span><Link className="font-semibold text-brand hover:underline" to="/signup">Sign up</Link></>}
    >
      <form onSubmit={onSubmit} className="grid gap-3">
        <label className="text-sm font-semibold text-slate-600">Email</label>
        <input
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
          type="email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          required
        />

        <PasswordField
          label="Password"
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          required
        />
        {error ? <p className="m-0 text-sm text-red-700">{error}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </AuthSplitCard>
  );
}
