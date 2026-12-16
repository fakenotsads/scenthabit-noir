'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, useCart } from '../components';

function RegisterInner() {
  const router = useRouter();
  const next = useSearchParams().get('next') || '/profile';
  const { setUser } = useCart();
  const [form, setForm] = useState({ name: '', username: '', phone: '', email: '', password: '', remember: true });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const d = await api('/api/auth', { action: 'register', ...form });
      setUser(d.user);
      router.push(next);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <div className="wrap section">
      <form className="panel form-box" onSubmit={submit}>
        <h2>Create Account</h2>
        <p className="sub">Username is required. Login later with phone/username + password.</p>
        {error && <div className="error">{error}</div>}
        <label>Full name *</label>
        <input required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label>Username *</label>
        <input required autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="e.g. sad123" />
        <label>Phone number *</label>
        <input required inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
        <label>Email (optional)</label>
        <input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label>Password *</label>
        <input required type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" />
        <label className="check">
          <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
          Remember me — stay logged in for 30 days
        </label>
        <button className="btn" style={{ width: '100%' }} disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
        <p style={{ marginTop: 16, color: 'var(--muted)', fontSize: 14 }}>
          Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} style={{ color: 'var(--gold2)' }}>Login</Link>
        </p>
      </form>
    </div>
  );
}

export default function Register() {
  return <Suspense fallback={<div className="wrap section">Loading…</div>}><RegisterInner /></Suspense>;
}
