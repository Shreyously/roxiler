import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthSplitCard from '../components/ui/AuthSplitCard';
import PasswordField from '../components/ui/PasswordField';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setIsSubmitting(true);
      await signup(form);
      navigate('/stores');
    } catch (err) {
      setError(err?.response?.data?.message || 'Signup failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitCard
      fullHeight
      cardClassName="min-h-[500px]"
      sideTitle="Create Your Account"
      sideText="Sign up as a normal user and start rating stores in your area."
      sideHint="Name must be 20-60 chars and password must include uppercase + special char."
      title="Sign Up"
      subtitle="Normal user registration"
      footer={<><span>Already have an account? </span><Link className="font-semibold text-brand hover:underline" to="/login">Sign In</Link></>}
    >
      <form onSubmit={onSubmit} className="grid gap-3">
        <label className="text-sm font-semibold text-slate-600">Name (20-60 chars)</label>
        <input
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
          minLength={20}
          maxLength={60}
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          required
        />

        <label className="text-sm font-semibold text-slate-600">Email</label>
        <input
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
          type="email"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          required
        />

        <label className="text-sm font-semibold text-slate-600">Address</label>
        <textarea
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
          maxLength={400}
          value={form.address}
          onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
          required
        />

        <PasswordField
          label="Password"
          minLength={8}
          maxLength={16}
          enforcePolicy
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          required
        />
        {error ? <p className="m-0 text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthSplitCard>
  );
}
