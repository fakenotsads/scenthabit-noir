'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, useCart } from '../components';

function LoginInner() {
  const router = useRouter();
  const next = useSearchParams().get('next') || '/profile';
  const { setUser } = useCart();
  const [form, setForm] = useState({ identifier: '', password: '', remember: true });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const d = await api('/api/auth', { action: 'login', ...form });
      setUser(d.user);
      router.push(d.user.role === 'admin' ? '/admin' : next);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <div className="wrap section">
      <form className="panel form-box" onSubmit={submit}>
        <h2>Login</h2>
        <p className="sub">Phone number or username + password only.</p>
        {error && <div className="error">{error}</div>}
        <label>Phone number / Username</label>
        <input required autoComplete="username" value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} placeholder="01XXXXXXXXX or username" />
        <label>Password</label>
        <input required type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <label className="check">
          <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
          Remember me — stay logged in for 30 days
        </label>
        <button className="btn" style={{ width: '100%' }} disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
        <p style={{ marginTop: 16, color: 'var(--muted)', fontSize: 14 }}>
          New here? <Link href={`/register?next=${encodeURIComponent(next)}`} style={{ color: 'var(--gold2)' }}>Create account</Link>
        </p>
      </form>
    </div>
  );
}

export default function Login() {
  return <Suspense fallback={<div className="wrap section">Loading…</div>}><LoginInner /></Suspense>;
}
