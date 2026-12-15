'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, taka, useCart } from '../components';

export default function Profile() {
  const { user, setUser } = useCart();
  const router = useRouter();
  const [orders, setOrders] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', address: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, email: user.email || '', address: user.address || '' });
      api('/api/orders').then((d) => setOrders(d.orders)).catch(() => setOrders([]));
    }
  }, [user]);

  if (user === undefined) return <div className="wrap section">Loading…</div>;
  if (!user) {
    return (
      <div className="wrap section form-box panel" style={{ textAlign: 'center' }}>
        <h2>Your Profile</h2>
        <p className="sub">Please login to see your details and orders.</p>
        <Link href="/login?next=/profile" className="btn">Login</Link>{' '}
        <Link href="/register?next=/profile" className="btn ghost">Register</Link>
      </div>
    );
  }

  const save = async (e) => {
    e.preventDefault(); setMsg(''); setError('');
    try {
      const d = await api('/api/auth', { action: 'updateProfile', ...form });
      setUser(d.user); setMsg('Profile saved ✓');
    } catch (err) { setError(err.message); }
  };
  const logout = async () => {
    await api('/api/auth', { action: 'logout' }).catch(() => {});
    setUser(null); router.push('/');
  };

  return (
    <div className="wrap section" style={{ maxWidth: 820 }}>
      <h2>My Profile</h2>
      <p className="sub">@{user.username} · {user.phone}{user.role === 'admin' ? ' · Admin' : ''}</p>
      {msg && <div className="ok">{msg}</div>}
      {error && <div className="error">{error}</div>}
      <form className="panel" onSubmit={save}>
        <label>Full name</label>
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label>Email</label>
        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label>Saved address</label>
        <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <p style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn">Save Profile</button>
          {user.role === 'admin' && <Link href="/admin" className="btn ghost">Admin Panel</Link>}
          <button type="button" className="btn dark" onClick={logout}>Logout</button>
        </p>
      </form>

      <h2 style={{ marginTop: 36 }}>My Orders</h2>
      {orders === null && <p>Loading orders…</p>}
      {orders?.length === 0 && <p className="sub">No orders yet. <Link href="/shop" style={{ color: 'var(--gold2)' }}>Shop now</Link></p>}
      {orders?.map((o) => (
        <div className="panel" key={o.id} style={{ marginBottom: 12 }}>
          <div className="row" style={{ borderBottom: 'none' }}>
            <span><b>{o.code}</b><br /><small style={{ color: 'var(--muted)' }}>{new Date(o.createdAt).toLocaleString()}</small></span>
            <span className={`status ${o.status}`}>{o.status}</span>
            <b>{taka(o.total)}</b>
          </div>
          {o.items.map((i, k) => (
            <div className="row" key={k}><span>{i.name} {i.ml}ml × {i.qty}</span><span>{taka(i.price * i.qty)}</span></div>
          ))}
          <div className="row"><span>Delivery</span><span>{o.delivery === 0 ? 'FREE' : taka(o.delivery)}</span></div>
          {o.discount > 0 && <div className="row"><span>Coupon {o.couponCode}</span><span>−{taka(o.discount)}</span></div>}
        </div>
      ))}
    </div>
  );
}
