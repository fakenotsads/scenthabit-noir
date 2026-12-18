'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, taka, useCart, itemLabel, DiscountRows } from '../components';
import { IconStar, IconCheck } from '../icons';
import { DISTRICTS } from '../../lib/districts';

// Compress a review photo in the browser before upload: max 900px,
/// JPEG, quality stepped down until the data URL fits the server cap
// (~300k chars). Originals up to 15MB; JPG/PNG/WebP only (HEIC often
// cannot decode in-browser and gets a clear error).
async function compressReviewPhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Photo must be JPG, PNG or WebP');
  }
  if (file.size > 15 * 1024 * 1024) throw new Error('Photo is too large (max 15MB)');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Could not read that photo — try JPG or PNG'));
      i.src = url;
    });
    const scale = Math.min(1, 900 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const q of [0.78, 0.65, 0.52, 0.4]) {
      const out = canvas.toDataURL('image/jpeg', q);
      if (out.length <= 290000) return out;
    }
    throw new Error('Photo is too detailed to compress — try a smaller photo');
  } finally { URL.revokeObjectURL(url); }
}

export default function Profile() {
  const { user, setUser } = useCart();
  const router = useRouter();
  const [orders, setOrders] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', address: '', district: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [reviewForms, setReviewForms] = useState({}); // key -> {rating, text, saved}
  const reviewInit = useRef(false);

  const loadOrders = useCallback(() => {
    api('/api/orders').then((d) => setOrders(d.orders)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    setForm({ name: user.name, email: user.email || '', address: user.address || '', district: user.district || '' });
    loadOrders();
    if (!reviewInit.current) {
      reviewInit.current = true;
      api('/api/reviews?mine=1').then((d) => {
        const forms = {};
        for (const r of d.reviews) {
          forms[`${r.orderCode}-${r.slug}`] = { rating: r.rating, text: r.text, photo: r.photo || '', saved: true };
        }
        setReviewForms((cur) => ({ ...forms, ...cur }));
      }).catch(() => {});
    }
    // Auto-refresh orders every 20s while visible + on focus, so status
    // changes appear without reloading. Review text being typed lives in
    // separate state and is never touched by this refresh.
    const tick = () => { if (document.visibilityState === 'visible') loadOrders(); };
    const timer = setInterval(tick, 20000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, loadOrders]);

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
  const copyCode = async (code) => {
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard unavailable */ }
    setCopied(code);
    setTimeout(() => setCopied(''), 1600);
  };
  const submitReview = async (order, item) => {
    const key = `${order.code}-${item.slug}`;
    const f = reviewForms[key] || {};
    setMsg(''); setError('');
    try {
      await api('/api/reviews', {
        orderId: order.id, productId: item.productId, slug: item.slug,
        rating: f.rating || 0, text: f.text || '', photo: f.photo || '',
      });
      setReviewForms((cur) => ({ ...cur, [key]: { ...f, saved: true } }));
      setMsg(`Review saved for ${item.name} ✓ Thank you!`);
    } catch (err) { setError(err.message); }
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
        <label>District</label>
        <select value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
          <option value="">Select your district</option>
          {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <label>Saved address</label>
        <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <p style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn">Save Profile</button>
          {user.role === 'admin' && <Link href="/admin" className="btn ghost">Admin Panel</Link>}
          <button type="button" className="btn dark" onClick={logout}>Logout</button>
        </p>
      </form>

      <h2 style={{ marginTop: 36 }}>My Orders</h2>
      <p className="sub">Your order number is on each order — use it to track. This list refreshes automatically.</p>
      {orders === null && <p>Loading orders…</p>}
      {orders?.length === 0 && <p className="sub">No orders yet. <Link href="/shop" style={{ color: 'var(--gold2)' }}>Shop now</Link></p>}
      {orders?.map((o) => (
        <div className="panel order-card" key={o.id}>
          <div className="order-head">
            <span>
              <small className="order-label">Order number</small>
              <span className="order-code">{o.code}</span>
              <button type="button" className="btn dark copy-btn" onClick={() => copyCode(o.code)}>
                {copied === o.code ? <>Copied <IconCheck size={13} /></> : 'Copy'}
              </button>
              <br /><small style={{ color: 'var(--muted)' }}>{new Date(o.createdAt).toLocaleString()}</small>
            </span>
            <span style={{ textAlign: 'right' }}>
              <span className={`status ${o.status}`}>{o.status}</span>
              <br /><b style={{ fontSize: 18 }}>{taka(o.total)}</b>
            </span>
          </div>
          {o.items.map((i, k) => {
            const key = `${o.code}-${i.slug}`;
            const f = reviewForms[key] || { rating: 0, text: '', saved: false };
            return (
              <div key={k}>
                <div className="row">
                  <span>{itemLabel(i)} × {i.qty}</span><span>{taka(i.price * i.qty)}</span>
                </div>
                {o.status !== 'cancelled' && (
                  <div className="review-box">
                    <div className="review-stars" role="radiogroup" aria-label={`Rate ${i.name}`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button type="button" key={n}
                          className={`star-btn ${f.rating >= n ? 'on' : ''}`}
                          aria-label={`${n} star${n > 1 ? 's' : ''}`}
                          onClick={() => setReviewForms((cur) => ({
                            ...cur, [key]: { ...f, rating: n, saved: false },
                          }))}><IconStar size={26} filled={f.rating >= n} /></button>
                      ))}
                      <small style={{ color: 'var(--muted)' }}>
                        {f.saved ? <>Your review <IconCheck size={13} /> (tap stars to edit)</> : `Review ${i.name}`}
                      </small>
                    </div>
                    <textarea rows={2} maxLength={500} placeholder="How was the perfume? Longevity, smell…"
                      value={f.text}
                      onChange={(e) => setReviewForms((cur) => ({
                        ...cur, [key]: { ...f, text: e.target.value, saved: false },
                      }))} />
                    <div className="review-photo-row">
                      {f.photo ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={f.photo} alt="Your review photo" className="review-photo-thumb" />
                          <button type="button" className="btn dark" onClick={() => setReviewForms((cur) => ({
                            ...cur, [key]: { ...f, photo: '', saved: false },
                          }))}>Remove photo</button>
                        </>
                      ) : (
                        <label className="btn dark review-photo-add">
                          Add photo
                          <input type="file" accept="image/jpeg,image/png,image/webp" hidden
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              setError('');
                              try {
                                const photo = await compressReviewPhoto(file);
                                setReviewForms((cur) => ({ ...cur, [key]: { ...f, photo, saved: false } }));
                              } catch (err) { setError(err.message); }
                            }} />
                        </label>
                      )}
                      <small style={{ color: 'var(--muted)' }}>Optional — show your decant bottle</small>
                    </div>
                    <button type="button" className="btn ghost review-submit"
                      onClick={() => submitReview(o, i)}>
                      {f.saved ? 'Update Review' : 'Submit Review'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          <div className="row"><span>Delivery</span><span>{o.delivery === 0 ? 'FREE' : taka(o.delivery)}</span></div>
          <DiscountRows order={o} />
          <p style={{ marginTop: 14 }}>
            <Link href={`/track?code=${encodeURIComponent(o.code)}`} className="btn">Track Order</Link>
          </p>
        </div>
      ))}
    </div>
  );
}
