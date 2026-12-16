'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api, taka, itemLabel, DiscountRows } from '../components';

const STEPS = ['placed', 'confirmed', 'dispatched', 'delivered'];
const LABELS = { placed: 'ORDER PLACED', confirmed: 'CONFIRMED', dispatched: 'DISPATCHED', delivered: 'DELIVERED' };

function TrackInner() {
  const params = useSearchParams();
  const [form, setForm] = useState({ code: params.get('code') || '', phone: '' });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const lookup = useRef(null); // {code, phone} of the order being tracked

  const fetchOrder = useCallback(async (code, phone, silent = false) => {
    try {
      const d = await api('/api/track', { code, phone });
      setOrder(d.order);
      setError('');
      lookup.current = { code, phone };
    } catch (err) {
      if (!silent) { setOrder(null); setError(err.message); }
    }
  }, []);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setOrder(null);
    await fetchOrder(form.code.trim(), form.phone.trim());
  };

  // Auto-refresh the tracked order's status every 20s while visible.
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible' && lookup.current) {
        fetchOrder(lookup.current.code, lookup.current.phone, true);
      }
    };
    const timer = setInterval(tick, 20000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [fetchOrder]);

  const stepIdx = order ? STEPS.indexOf(order.status) : -1;
  return (
    <div className="wrap section">
      <form className="panel form-box" onSubmit={submit}>
        <h2>Track Order</h2>
        <p className="sub">Enter your order number and phone number. Status updates automatically.</p>
        {error && <div className="error">{error}</div>}
        <label>Order number</label>
        <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="SC-XXXXXX" autoCapitalize="characters" />
        <label>Phone number</label>
        <input required inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
        <button className="btn" style={{ width: '100%', marginTop: 18 }}>Track</button>
      </form>
      {order && (
        <div className="panel form-box" style={{ maxWidth: 560 }}>
          <small className="order-label">Order number</small>
          <div className="order-head">
            <span className="order-code">{order.code}</span>
            <span className={`status ${order.status}`}>{order.status}</span>
          </div>
          {order.status === 'cancelled' ? (
            <div className="error">This order was cancelled.</div>
          ) : (
            <div className="track-steps">
              {STEPS.map((s, i) => <div key={s} className={i <= stepIdx ? 'done' : ''}>{LABELS[s]}</div>)}
            </div>
          )}
          {order.items.map((i, k) => (
            <div className="row" key={k}><span>{itemLabel(i)} × {i.qty}</span><span>{taka(i.price * i.qty)}</span></div>
          ))}
          <DiscountRows order={order} />
          <div className="row"><span>Delivery</span><span>{order.delivery === 0 ? 'FREE' : taka(order.delivery)}</span></div>
          <div className="row total"><span>Total (COD)</span><span>{taka(order.total)}</span></div>
        </div>
      )}
    </div>
  );
}

export default function Track() {
  return <Suspense fallback={<div className="wrap section">Loading…</div>}><TrackInner /></Suspense>;
}
