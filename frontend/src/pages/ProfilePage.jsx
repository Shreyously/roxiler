import { useState } from 'react';
import { api } from '../api/client';
import PasswordField from '../components/ui/PasswordField';

export default function ProfilePage() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setMessage('');
      setError('');
      setIsSubmitting(true);
      const { data } = await api.patch('/auth/password', form);
      setMessage(data.message || 'Password updated');
      setForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-72px)] place-items-center py-6">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="mb-3">
          <h1 className="m-0 text-2xl font-bold text-slate-800">Update Password</h1>
          <p className="mt-1 text-sm text-slate-500">
            Keep your account secure by using a strong password.
          </p>
          <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            Use 8-16 characters, at least one uppercase letter, and one special character.
          </p>
        </div>

        <form onSubmit={onSubmit} className="grid gap-3">
          <PasswordField
            label="Current Password"
            value={form.currentPassword}
            onChange={(e) => setForm((p) => ({ ...p, currentPassword: e.target.value }))}
            required
          />

        <PasswordField
          label="New Password"
          minLength={8}
          maxLength={16}
          enforcePolicy
          value={form.newPassword}
          onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
          required
        />

          {message ? <p className="m-0 text-sm text-emerald-700">{message}</p> : null}
          {error ? <p className="m-0 text-sm text-red-700">{error}</p> : null}
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Updating...' : 'Update'}
          </button>
        </form>
      </section>
    </div>
  );
}
