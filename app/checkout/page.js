'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, taka, useCart, useShop, cartWarnings, itemLabel } from '../components';
import { IconAlert, IconCheck, IconArrowLeft } from '../icons';

export default function Checkout() {
  const { items, subtotal, clear, user } = useCart();
  const { data } = useShop();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', phone: '', address: '', zone: 'dhaka', coupon: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, phone: f.phone || user.phone, address: f.address || user.address || '' }));
  }, [user]);

  const settings = data?.settings || { dhaka: 70, outside: 130, freeOver: 3000 };
  const delivery = subtotal >= settings.freeOver ? 0 : (form.zone === 'dhaka' ? settings.dhaka : settings.outside);

  if (user === undefined) return <div className="wrap section">Loading…</div>;
  if (!user) {
    return (
      <div className="wrap section form-box panel" style={{ textAlign: 'center' }}>
        <h2>Login to order</h2>
        <p className="sub">Please login or register first — your cart is saved.</p>
        <Link href="/login?next=/checkout" className="btn">Login</Link>{' '}
        <Link href="/register?next=/checkout" className="btn ghost">Register</Link>
      </div>
    );
  }
  if (done) {
    return (
      <div className="wrap section form-box panel" style={{ textAlign: 'center' }}>
        <h2>Order placed <IconCheck size={20} /></h2>
        <p className="sub" style={{ marginBottom: 4 }}>Your order number — save it to track your parcel:</p>
        <div className="order-code big">{done.code}</div>
        <p style={{ margin: '10px 0 16px' }}>
          <button type="button" className="btn dark" onClick={async () => {
            try { await navigator.clipboard.writeText(done.code); } catch { /* clipboard unavailable */ }
            setCopied(true); setTimeout(() => setCopied(false), 1600);
          }}>{copied ? <>Copied <IconCheck size={13} /></> : 'Copy order number'}</button>
        </p>
        {(done.items || []).map((i, k) => (
          <div className="row" key={k} style={{ textAlign: 'left' }}><span>{itemLabel(i)} × {i.qty}</span><span>{taka(i.price * i.qty)}</span></div>
        ))}
        <p className="sub" style={{ marginTop: 12 }}>Total {taka(done.total)} — Cash on Delivery. We will confirm soon.<br />
          You can also see this order anytime in My Profile → My Orders.</p>
        <Link href={`/track?code=${encodeURIComponent(done.code)}`} className="btn">Track Order</Link>{' '}
        <Link href="/profile" className="btn ghost">My Orders</Link>
      </div>
    );
  }
  if (!items.length) return <div className="wrap section"><h2>Cart is empty</h2><p><Link href="/shop">Shop perfumes</Link></p></div>;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const d = await api('/api/orders', { ...form, items });
      clear();
      setDone(d.order);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <div className="wrap section" style={{ maxWidth: 680 }}>
      <h2>Checkout</h2>
      <p className="sub">Cash on Delivery — pay when you receive your parcel.</p>
      {error && <div className="error">{error}</div>}
      {cartWarnings(items, data?.products).map((w, k) => (
        <div className="error" key={k} role="alert"><IconAlert /> {w}</div>
      ))}
      <form className="panel" onSubmit={submit}>
        <label>Full name</label>
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label>Phone number</label>
        <input required inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
        <label>Full address</label>
        <textarea required rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House, road, area, district" />
        <label>Delivery zone</label>
        <select value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })}>
          <option value="dhaka">Inside Dhaka — {taka(settings.dhaka)}</option>
          <option value="outside">Outside Dhaka — {taka(settings.outside)}</option>
        </select>
        <label>Coupon code (optional)</label>
        <input value={form.coupon} onChange={(e) => setForm({ ...form, coupon: e.target.value })} placeholder="SC10" />
        <div style={{ marginTop: 18 }}>
          {items.map((i) => (
            <div className="row" key={i.key}><span>{itemLabel(i)} × {i.qty}</span><span>{taka(i.price * i.qty)}</span></div>
          ))}
          <div className="row"><span>Subtotal</span><span>{taka(subtotal)}</span></div>
          <div className="row"><span>Delivery</span><span>{delivery === 0 ? 'FREE' : taka(delivery)}</span></div>
          <div className="row total"><span>Total (COD)</span><span>{taka(subtotal + delivery)}{form.coupon ? ' − coupon' : ''}</span></div>
        </div>
        <button className="btn sticky-cta" style={{ width: '100%', marginTop: 16 }} disabled={busy}>
          {busy ? 'Placing order…' : 'Place Order — Cash on Delivery'}
        </button>
      </form>
      <p style={{ marginTop: 12 }}><button className="btn dark" onClick={() => router.push('/cart')}><IconArrowLeft size={13} /> Back to cart</button></p>
    </div>
  );
}
