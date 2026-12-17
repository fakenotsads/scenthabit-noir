'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, taka, useCart, useShop, cartWarnings, missingColourItems, itemLabel, DiscountRows } from '../components';
import { bundleFor } from '../../lib/bundle';
import { deliveryForDistrict } from '../../lib/delivery';
import { DISTRICTS } from '../../lib/districts';
import { IconAlert, IconCheck, IconArrowLeft, IconWhatsApp } from '../icons';

export default function Checkout() {
  const { items, subtotal, clear, user } = useCart();
  const { data } = useShop();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', phone: '', address: '', district: '', coupon: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);
  const [couponInfo, setCouponInfo] = useState(null); // {code, percent} | {error}

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, phone: f.phone || user.phone, address: f.address || user.address || '', district: f.district || user.district || '' }));
  }, [user]);

  // Coupon applied in the cart carries over to checkout.
  useEffect(() => {
    try {
      const saved = localStorage.getItem('noir_coupon');
      if (saved) setForm((f) => (f.coupon ? f : { ...f, coupon: saved }));
    } catch { /* storage unavailable */ }
  }, []);

  // Bundle vs coupon preview: they never stack, bigger discount wins.
  // Server recomputes both at order creation — this is display only.
  const bundle = bundleFor(items);
  const couponDiscount = couponInfo?.percent ? Math.round((subtotal * couponInfo.percent) / 100) : 0;
  const bundleWins = bundle.discount > 0 && bundle.discount >= couponDiscount;
  const appliedDiscount = bundleWins ? bundle.discount : couponDiscount;
  useEffect(() => {
    const code = form.coupon.trim();
    if (!code) { setCouponInfo(null); return undefined; }
    const t = setTimeout(() => {
      api('/api/coupon', { code })
        .then((d) => setCouponInfo(d))
        .catch((e) => setCouponInfo({ error: e.message }));
    }, 450);
    return () => clearTimeout(t);
  }, [form.coupon]);

  const noColour = missingColourItems(items, data?.products);
  const settings = data?.settings || { dhaka: 70, outside: 130 };
  // Delivery charge is automatic from the chosen district: Dhaka
  // district = Inside Dhaka, any other district = Outside Dhaka.
  const del = deliveryForDistrict(form.district, settings);
  const delivery = del.delivery ?? 0;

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
        <div style={{ textAlign: 'left' }}>
          <DiscountRows order={done} />
          <div className="row"><span>Delivery</span><span>{done.delivery === 0 ? 'FREE' : taka(done.delivery)}</span></div>
        </div>
        <div className="wa-note" role="status">
          <IconWhatsApp size={24} />
          <span>We will message you on WhatsApp to confirm your order.<small>Please keep WhatsApp active on your phone number.</small></span>
        </div>
        <p className="sub" style={{ marginTop: 12 }}>Total {taka(done.total)} — Cash on Delivery.<br />
          You can also see this order anytime in My Profile → My Orders.</p>
        <Link href={`/track?code=${encodeURIComponent(done.code)}`} className="btn">Track Order</Link>{' '}
        <Link href="/profile" className="btn ghost">My Orders</Link>
      </div>
    );
  }
  if (!items.length) return <div className="wrap section"><h2>Cart is empty</h2><p><Link href="/shop">Shop perfumes</Link></p></div>;

  const submit = async (e) => {
    e.preventDefault();
    if (noColour.length > 0) {
      setError('Please choose a colour — colour is mandatory.');
      return;
    }
    if (!del.district) {
      setError('Please select your district — the delivery charge is set from it.');
      return;
    }
    setBusy(true); setError('');
    try {
      const d = await api('/api/orders', { ...form, items });
      clear();
      try { localStorage.removeItem('noir_coupon'); } catch { /* ignore */ }
      setDone(d.order);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <div className="wrap section" style={{ maxWidth: 680 }}>
      <h2>Checkout</h2>
      <p className="sub">Cash on Delivery — pay when you receive your parcel.</p>
      {error && <div className="error">{error}</div>}
      {cartWarnings(items, data?.products, data?.settings).map((w, k) => (
        <div className="error" key={k} role="alert"><IconAlert /> {w}</div>
      ))}
      {noColour.map((i) => (
        <div className="error" key={`nc-${i.key}`} role="alert">
          <IconAlert /> {i.name} — please choose a colour (mandatory).{' '}
          <Link href={`/product/${i.slug}`} style={{ textDecoration: 'underline', fontWeight: 700 }}>Choose colour</Link>
          {' '}or remove it from your <Link href="/cart" style={{ textDecoration: 'underline', fontWeight: 700 }}>cart</Link>.
        </div>
      ))}
      <form className="panel" onSubmit={submit}>
        <label>Full name</label>
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label>Phone number</label>
        <input required inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
        <div className="wa-note small" role="note">
          <IconWhatsApp size={18} />
          <span>We will message you on WhatsApp to confirm your order — please use a number with WhatsApp.</span>
        </div>
        <label>District</label>
        <select required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
          <option value="">Select your district</option>
          {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <p className="deal-hint" role="status">
          {del.district
            ? <>Delivery: <b>{del.label} {taka(del.delivery)}</b> — set automatically from your district ({del.district}).</>
            : <>Select your district and the delivery charge will be set automatically — Dhaka {taka(settings.dhaka)} / Outside Dhaka {taka(settings.outside)}.</>}
        </p>
        <label>Full address</label>
        <textarea required rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House, road, area" />
        <label>Coupon code (optional)</label>
        <input value={form.coupon} onChange={(e) => setForm({ ...form, coupon: e.target.value })} placeholder="SC10" />
        {form.coupon.trim() && couponInfo?.error && <p className="deal-hint" style={{ color: 'var(--red)' }}>{couponInfo.error}</p>}
        {form.coupon.trim() && couponInfo?.percent && bundle.discount > 0 && (
          <p className="deal-hint">
            {bundleWins
              ? `The bundle deal (${taka(bundle.discount)} off) is bigger than the coupon (${taka(couponDiscount)} off) — the bundle deal applies; the coupon cannot be combined.`
              : `Coupon ${couponInfo.code} (${taka(couponDiscount)} off) is bigger than the bundle deal (${taka(bundle.discount)} off) — the coupon applies.`}
          </p>
        )}
        <div style={{ marginTop: 18 }}>
          {items.map((i) => (
            <div className="row" key={i.key}><span>{itemLabel(i)} × {i.qty}</span><span>{taka(i.price * i.qty)}</span></div>
          ))}
          <div className="row"><span>Subtotal</span><span className={appliedDiscount ? 'strike' : ''}>{taka(subtotal)}</span></div>
          {bundleWins && (
            <div className="row" style={{ color: '#6fce8b', fontWeight: 700 }}>
              <span>Bundle deal ({bundle.percent}% off {bundle.count} small decants)</span><span>−{taka(bundle.discount)}</span>
            </div>
          )}
          {!bundleWins && couponDiscount > 0 && (
            <div className="row" style={{ color: '#6fce8b', fontWeight: 700 }}>
              <span>Coupon {couponInfo.code} ({couponInfo.percent}% off)</span><span>−{taka(couponDiscount)}</span>
            </div>
          )}
          <div className="row"><span>Delivery{del.label ? ` (${del.label})` : ''}</span><span>{del.district ? taka(delivery) : 'Select district'}</span></div>
          <div className="row total"><span>Total (COD)</span><span>{taka(subtotal - appliedDiscount + delivery)}</span></div>
        </div>
        <button className="btn sticky-cta" style={{ width: '100%', marginTop: 16 }} disabled={busy || noColour.length > 0 || !del.district}>
          {busy ? 'Placing order…' : noColour.length > 0 ? 'Choose colour first' : !del.district ? 'Select district first' : 'Place Order — Cash on Delivery'}
        </button>
      </form>
      <p style={{ marginTop: 12 }}><button className="btn dark" onClick={() => router.push('/cart')}><IconArrowLeft size={13} /> Back to cart</button></p>
    </div>
  );
}
