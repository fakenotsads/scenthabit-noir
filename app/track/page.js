'use client';
import { useState } from 'react';
import { api, taka } from '../components';

const STEPS = ['placed', 'confirmed', 'dispatched', 'delivered'];
const LABELS = { placed: 'ORDER PLACED', confirmed: 'CONFIRMED', dispatched: 'DISPATCHED', delivered: 'DELIVERED' };

export default function Track() {
  const [form, setForm] = useState({ code: '', phone: '' });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault(); setError(''); setOrder(null);
    try {
      const d = await api('/api/track', form);
      setOrder(d.order);
    } catch (err) { setError(err.message); }
  };

  const stepIdx = order ? STEPS.indexOf(order.status) : -1;
  return (
    <div className="wrap section">
      <form className="panel form-box" onSubmit={submit}>
        <h2>Track Order</h2>
        <p className="sub">Enter your order ID and phone number.</p>
        {error && <div className="error">{error}</div>}
        <label>Order ID</label>
        <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="NOIR-XXXXXX" />
        <label>Phone number</label>
        <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
        <button className="btn" style={{ width: '100%', marginTop: 18 }}>Track</button>
      </form>
      {order && (
        <div className="panel form-box" style={{ maxWidth: 560 }}>
          <div className="row" style={{ borderBottom: 'none' }}>
            <b>{order.code}</b>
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
            <div className="row" key={k}><span>{i.name} {i.ml}ml × {i.qty}</span><span>{taka(i.price * i.qty)}</span></div>
          ))}
          <div className="row"><span>Delivery</span><span>{order.delivery === 0 ? 'FREE' : taka(order.delivery)}</span></div>
          <div className="row total"><span>Total (COD)</span><span>{taka(order.total)}</span></div>
        </div>
      )}
    </div>
  );
}
