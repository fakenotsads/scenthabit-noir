'use client';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { api, taka, useCart, Stars, itemLabel, brandTitle } from '../components';
import { sizeProfit, PROFIT_SIZES } from '../../lib/profit';
import { IconBell, IconChart, IconLock, IconAlert, IconRefresh, IconArrowLeft, IconExternal, IconWhatsApp } from '../icons';

const STATUSES = ['placed', 'confirmed', 'dispatched', 'delivered', 'cancelled'];

// "Message on WhatsApp" for an order (Sad picked 2026-12-18): opens the
// customer's WhatsApp with the confirm message already written — order
// code, items, total, COD — Sad just taps send. wa.me needs the number
// in international format without '+' (880 + 01XXXXXXXXX).
const waPhone = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return digits;
};
const orderWhatsAppLink = (o) => {
  // Bullet list, one item per line (Sad approved 2026-12-18):
  // - (Brand) Name — 5ml × 1 — ৳275
  // Discovery Set picks nest as sub-bullets under the set line.
  const items = (o.items || []).flatMap((i) => {
    const extra = i.premiumBottle
      ? ` · Premium Atomizer Bottle — Colour: ${i.color || '?'} (+${taka(i.upgradePrice ?? 149)})`
      : i.color ? ` · Colour: ${i.color}` : '';
    const title = i.comboChoices?.length
      ? 'Discovery Set — Choose Any 5'
      : brandTitle(i.brand, i.name);
    const line = `- ${title} — ${i.ml}ml × ${i.qty} — ${taka(i.price * i.qty)}${extra}`;
    const picks = (i.comboChoices || [])
      .map((c) => `  - ${brandTitle(c.brand, c.name)} — ${i.ml}ml`);
    return [line, ...picks];
  }).join('\n');
  const address = `${o.customer?.address || ''}${o.customer?.district ? `, ${o.customer.district}` : ''}`;
  const text = [
    `Assalamu alaikum${o.customer?.name ? ` ${o.customer.name}` : ''}, ScentHabit theke bolchi. Apnar order *${o.code}* confirm korte message dilam:`,
    items,
    '',
    `Total: *${taka(o.total)}* (Cash on Delivery, delivery shoho)`,
    ...(address ? [`Address: ${address}`] : []),
    'Address-ta thik ache kina janaben please.',
  ].join('\n');
  return `https://wa.me/${waPhone(o.customer?.phone)}?text=${encodeURIComponent(text)}`;
};

export default function Admin() {
  const { user, setUser } = useCart();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('orders');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [confirm, setConfirm] = useState(null); // {order, status}
  const [invoice, setInvoice] = useState(null);
  const [loginForm, setLoginForm] = useState({ identifier: '01610844204', password: '', remember: true });
  const [productForm, setProductForm] = useState(null);
  const [couponForm, setCouponForm] = useState({ code: '', percent: 10 });
  const [settingsForm, setSettingsForm] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null); // product to delete
  const [reviewConfirm, setReviewConfirm] = useState(null); // {review, action}
  const [lastUpdated, setLastUpdated] = useState(null);
  const [newOrderAlert, setNewOrderAlert] = useState([]);
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [profitForm, setProfitForm] = useState(null);
  const [profitDirty, setProfitDirty] = useState(false);
  // Refs so background polling never clobbers typing or open dialogs.
  const editRef = useRef({});
  editRef.current = {
    product: !!productForm,
    coupon: !!couponForm.code,
    settings: settingsDirty,
    profit: profitDirty,
    modal: !!(confirm || deleteConfirm || reviewConfirm || invoice),
  };
  const dataRef = useRef(null);
  dataRef.current = data;

  const load = useCallback(async (force = false) => {
    try {
      const d = await api('/api/admin');
      const prev = dataRef.current;
      if (prev) {
        const prevCodes = new Set(prev.orders.map((o) => o.code));
        const fresh = d.orders.filter((o) => !prevCodes.has(o.code));
        if (fresh.length) setNewOrderAlert((cur) => [...new Set([...cur, ...fresh.map((o) => o.code)])]);
      }
      const keep = force ? {} : editRef.current;
      setData(prev ? {
        ...d,
        products: keep.product ? prev.products : d.products,
        coupons: keep.coupon ? prev.coupons : d.coupons,
        settings: keep.settings ? prev.settings : d.settings,
        profit: keep.profit ? prev.profit : d.profit,
      } : d);
      if (force || !editRef.current.settings) setSettingsForm(d.settings);
      if (force || !editRef.current.profit) { setProfitForm(d.profit); if (force) setProfitDirty(false); }
      setLastUpdated(new Date());
    } catch (e) {
      if (!dataRef.current) setError(e.message);
    }
  }, []);

  useEffect(() => { if (user?.role === 'admin') load(); }, [user, load]);

  // Auto-refresh every 15s while visible + on focus/return, so new orders
  // appear without reloading the browser. Paused while a dialog is open.
  useEffect(() => {
    if (user?.role !== 'admin') return undefined;
    const tick = () => {
      if (document.visibilityState === 'visible' && !editRef.current.modal) load();
    };
    const timer = setInterval(tick, 15000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [user, load]);

  if (user === undefined) return <div className="wrap section">Loading…</div>;

  if (!user || user.role !== 'admin') {
    const submit = async (e) => {
      e.preventDefault(); setError('');
      try {
        const d = await api('/api/auth', { action: 'login', ...loginForm });
        if (d.user.role !== 'admin') { setError('This account is not admin'); return; }
        setUser(d.user);
      } catch (err) { setError(err.message); }
    };
    return (
      <div className="wrap section">
        <form className="panel form-box" onSubmit={submit}>
          <h2>Admin Login</h2>
          <p className="sub">Phone/username + password only.</p>
          {error && <div className="error">{error}</div>}
          <label>Phone number / Username</label>
          <input required value={loginForm.identifier} onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })} />
          <label>Password</label>
          <input required type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />
          <label className="check">
            <input type="checkbox" checked={loginForm.remember} onChange={(e) => setLoginForm({ ...loginForm, remember: e.target.checked })} />
            Remember me — stay logged in for 30 days
          </label>
          <button className="btn" style={{ width: '100%' }}>Login to Admin</button>
        </form>
      </div>
    );
  }

  const act = async (body, okMsg) => {
    setError(''); setMsg('');
    try { await api('/api/admin', body); setMsg(okMsg); await load(true); return true; }
    catch (e) { setError(e.message); return false; }
  };

  const applyStatus = async () => {
    const { order, status } = confirm;
    setConfirm(null);
    await act({ action: 'setStatus', orderId: order.id, status }, `Order ${order.code} → ${status}`);
  };

  const categoryLabel = (p) => {
    const cats = p.categories || [];
    const labels = [
      cats.includes('For Men') && 'For Him',
      cats.includes('For Women') && 'For Her',
      cats.includes('Unisex') && 'Unisex',
      cats.includes('Atomizer') && 'Atomizer',
    ].filter(Boolean);
    return labels.join(' / ') || cats[0] || '—';
  };

  const derivedBadge = (p) => (p.badge !== undefined
    ? p.badge
    : (p.categories?.includes('Best Sellers') ? 'Bestseller'
      : p.categories?.includes('New Arrivals') ? 'New Arrival' : ''));

  const editProduct = (p) => setProductForm({
    id: p.id, name: p.name, brand: p.brand, description: p.description || '', image: p.image || '',
    images: Array.isArray(p.images) && p.images.length ? [...p.images] : (p.image ? [p.image] : []),
    colors: Array.isArray(p.colors) ? p.colors.map((c) => ({ name: c.name || '', image: c.image || '' })) : [],
    categories: p.categories || [], stockMl: p.stockMl ?? 0, active: p.active !== false,
    badge: derivedBadge(p),
    prices: Object.fromEntries([3, 5, 10, 15, 30].map((ml) => [ml, p.sizes.find((s) => s.ml === ml)?.price ?? ''])),
  });

  const blankProduct = () => setProductForm({
    name: '', brand: '', description: '', image: '', images: [], colors: [], categories: [], stockMl: 300,
    active: true, badge: '', prices: { 3: '', 5: '', 10: '', 15: '', 30: '' },
  });

  return (
    <div className="wrap section admin-wrap">
      <div className="admin-head">
        <h2>Admin Panel {data?.stats.newOrders > 0 && <span className="status placed">{data.stats.newOrders} new order{data.stats.newOrders > 1 ? 's' : ''}</span>}</h2>
        <span className="admin-refresh">
          {lastUpdated && <small>Updated {lastUpdated.toLocaleTimeString()} · auto-refresh on</small>}
          <button type="button" className="btn dark" onClick={() => load()}><IconRefresh /> Refresh</button>
        </span>
      </div>
      {newOrderAlert.length > 0 && (
        <div className="new-order-alert" role="alert">
          <span className="inline-icon"><IconBell /> New order{newOrderAlert.length > 1 ? 's' : ''}: <b>{newOrderAlert.join(', ')}</b></span>
          <button type="button" className="btn" onClick={() => { setTab('orders'); setNewOrderAlert([]); }}>View Orders</button>
          <button type="button" className="btn dark" onClick={() => setNewOrderAlert([])}>Dismiss</button>
        </div>
      )}
      {error && <div className="error">{error}</div>}
      {msg && <div className="ok">{msg}</div>}
      {!data && <p>Loading…</p>}
      {data && (
        <>
          <div className="stat-grid">
            <div className="stat"><b>{taka(data.stats.revenue)}</b><span>Revenue (excl. cancelled)</span></div>
            <div className="stat"><b>{taka(data.stats.estProfit || 0)}</b><span>Est. profit (excl. cancelled)</span></div>
            <div className="stat"><b>{data.stats.orders}</b><span>Orders</span></div>
            <div className="stat"><b>{data.stats.newOrders}</b><span>New / pending</span></div>
            <div className="stat"><b>{data.stats.customers}</b><span>Customers</span></div>
            <div className="stat"><b>{data.stats.products}</b><span>Products</span></div>
          </div>
          <div className="tabs">
            {[['orders', `Orders${data.stats.newOrders ? ` (${data.stats.newOrders} new)` : ''}`], ['customers', `Customers (${(data.customers || []).length})`], ['products', 'Products'], ['reviews', `Reviews (${(data.reviews || []).length})`], ['carts', `Abandoned Carts (${data.abandonedCarts.length})`], ['coupons', 'Coupons'], ['profit', <><IconChart /> Profit</>], ['settings', 'Settings']].map(([k, label]) => (
              <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{label}</button>
            ))}
          </div>

          {tab === 'orders' && (
            <div className="table-scroll panel">
              <table className="resp-table orders-table">
                <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Est. profit</th><th>Status</th><th>Contact / Invoice</th></tr></thead>
                <tbody>
                  {data.orders.map((o) => (
                    <tr key={o.id}>
                      <td data-label="Order"><b>{o.code}</b><br /><small>{new Date(o.createdAt).toLocaleString()}</small></td>
                      <td data-label="Customer">{o.customer.name}<br />{o.customer.phone}<br /><small>{o.customer.address}{o.customer.district ? `, ${o.customer.district}` : ''} ({o.customer.zone})</small></td>
                      <td data-label="Items">
                        <ul className="order-items">
                          {o.items.map((i, k) => (
                            <li key={k}>
                              {i.comboChoices?.length
                                ? <>Discovery Set — Choose Any 5 · {i.ml}ml × {i.qty}
                                    <ul className="order-item-picks">
                                      {i.comboChoices.map((c, j) => <li key={j}>{brandTitle(c.brand, c.name)} — {i.ml}ml</li>)}
                                    </ul>
                                  </>
                                : <>{brandTitle(i.brand, i.name)} — {i.ml}ml × {i.qty}{i.color ? ` · Colour: ${i.color}` : ''}{i.premiumBottle ? ` · Premium Atomizer Bottle (+${taka(i.upgradePrice ?? 149)})` : ''}</>}
                            </li>
                          ))}
                        </ul>
                        {o.bundleDiscount > 0 && <div style={{ color: '#6fce8b' }}>Bundle deal −{taka(o.bundleDiscount)}</div>}
                        {o.couponCode && o.discount > 0 && <div style={{ color: '#6fce8b' }}>Coupon {o.couponCode} −{taka(o.discount)}</div>}
                      </td>
                      <td data-label="Total">{taka(o.total)}<br /><small>COD</small></td>
                      <td data-label="Est. profit">{o.estProfit == null ? <small>—</small> : <b style={{ color: o.estProfit >= 0 ? '#6fce8b' : 'var(--red)' }}>{taka(Math.round(o.estProfit))}</b>}</td>
                      <td data-label="Status">
                        {o.status === 'cancelled' ? (
                          <span className="status cancelled" title="Cancelled — status closed, can't be reverted">cancelled <IconLock /></span>
                        ) : (
                          <select value={o.status} style={{ width: 'auto' }}
                            onChange={(e) => setConfirm({ order: o, status: e.target.value })}>
                            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        )}
                      </td>
                      <td data-label="Contact / Invoice">
                        <span className="order-actions">
                          <a className="btn whatsapp-btn" href={orderWhatsAppLink(o)} target="_blank" rel="noreferrer"
                            aria-label={`Message ${o.customer.name} on WhatsApp about order ${o.code}`}>
                            <IconWhatsApp size={16} /> Message on WhatsApp
                          </a>
                          <button className="btn dark" style={{ padding: '7px 12px' }} onClick={() => setInvoice(o)}>Print</button>
                        </span>
                      </td>
                    </tr>
                  ))}
                  {data.orders.length === 0 && <tr><td colSpan={7}>No orders yet.</td></tr>}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'customers' && (() => {
            const q = customerSearch.trim().toLowerCase();
            const allCustomers = data.customers || [];
            const shown = q
              ? allCustomers.filter((c) => [c.name, c.username, c.phone].some((v) => String(v || '').toLowerCase().includes(q)))
              : allCustomers;
            return (
              <>
                <p style={{ marginBottom: 12 }}>
                  <input value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search by name, username or phone…" style={{ maxWidth: 420 }} />
                </p>
                <div className="table-scroll panel">
                  <table className="resp-table">
                    <thead><tr><th>Customer</th><th>Phone</th><th>Joined</th><th>Orders</th><th>Total spent</th><th>Last order</th><th>Contact</th></tr></thead>
                    <tbody>
                      {shown.map((c) => (
                        <tr key={c.id}>
                          <td data-label="Customer">
                            <b>{c.name || '—'}</b>{c.username ? <><br /><small>@{c.username}</small></> : null}
                            {c.email ? <><br /><small>{c.email}</small></> : null}
                            {c.address ? <><br /><small>{c.address}</small></> : null}
                          </td>
                          <td data-label="Phone">{c.phone || '—'}</td>
                          <td data-label="Joined">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}</td>
                          <td data-label="Orders">{c.totalOrders}</td>
                          <td data-label="Total spent">{taka(c.totalSpent)}</td>
                          <td data-label="Last order">{c.lastOrderCode
                            ? <><b>{c.lastOrderCode}</b><br /><small>{new Date(c.lastOrderAt).toLocaleDateString()} · {c.lastOrderStatus}</small></>
                            : '—'}</td>
                          <td data-label="Contact">
                            {c.phone && (
                              <>
                                <a className="btn dark" style={{ padding: '6px 11px' }} href={`tel:+88${c.phone}`}>Call</a>{' '}
                                <a className="btn dark" style={{ padding: '6px 11px' }} target="_blank" rel="noreferrer"
                                  href={`https://wa.me/88${c.phone}`}>WhatsApp</a>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                      {allCustomers.length === 0 && (
                        <tr><td colSpan={7}>No customers yet. When someone registers on the shop, they will appear here.</td></tr>
                      )}
                      {allCustomers.length > 0 && shown.length === 0 && (
                        <tr><td colSpan={7}>No customers match “{customerSearch}”.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            );
          })()}

          {tab === 'products' && (() => {
            // Sad's order: LIVE on top, then STOCK OUT, then HIDDEN.
            // Within each group: brand + name A–Z.
            const groupOf = (p) => (p.active === false ? 2 : (Number(p.stockMl) > 0 ? 0 : 1));
            const byGroupThenName = (a, b) => groupOf(a) - groupOf(b)
              || `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`);
            const q = productSearch.trim().toLowerCase();
            const shown = (q
              ? data.products.filter((p) => [p.name, p.brand, categoryLabel(p)]
                .some((v) => String(v || '').toLowerCase().includes(q)))
              : [...data.products]).sort(byGroupThenName);
            const groups = [
              { key: 0, label: 'LIVE' },
              { key: 1, label: 'STOCK OUT' },
              { key: 2, label: 'HIDDEN' },
            ].map((g) => ({ ...g, items: shown.filter((p) => groupOf(p) === g.key) }));
            const liveCount = data.products.filter((p) => groupOf(p) === 0).length;
            const stockOutCount = data.products.filter((p) => groupOf(p) === 1).length;
            const hiddenCount = data.products.filter((p) => groupOf(p) === 2).length;
            const stateBadge = (active, stockMl) => (!active
              ? <span className="hidden-badge">HIDDEN</span>
              : Number(stockMl) > 0
                ? <span className="live-badge">LIVE</span>
                : <span className="stockout-badge">STOCK OUT</span>);

            const productEditor = (p) => (
              <form className="prod-edit" key={`edit-${p?.id || 'new'}`} onSubmit={async (e) => {
                e.preventDefault();
                if (await act({ action: 'saveProduct', product: productForm }, 'Product saved ✓')) {
                  setProductForm(null);
                }
              }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  {productForm.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="prod-thumb" src={productForm.image} alt={productForm.name} />
                  )}
                  <div className="prod-head">
                    <div className="prod-brand">{productForm.brand || 'Brand'}</div>
                    <div className="prod-name">{productForm.name || 'New product'}</div>
                    <div className="prod-meta">
                      <span>{p ? categoryLabel(p) : 'New'} · Stock <b>{productForm.stockMl || 0}ml</b></span>
                      {stateBadge(productForm.active, productForm.stockMl)}
                    </div>
                    <label className="check" style={{ margin: '10px 0 0' }}>
                      <input type="checkbox" checked={productForm.active}
                        onChange={(e) => setProductForm({ ...productForm, active: e.target.checked })} />
                      Active in shop
                    </label>
                  </div>
                </div>
                <div className="field-grid">
                  <span>
                    <label>Brand</label>
                    <input value={productForm.brand}
                      onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })} />
                  </span>
                  <span>
                    <label>Name</label>
                    <input required value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} />
                  </span>
                </div>
                <div className="price-grid">
                  {[3, 5, 10, 15, 30].map((ml) => (
                    <span key={ml}>
                      <label>{ml}ml price ৳</label>
                      <input type="number" min="0" step="1" value={productForm.prices[ml]}
                        onChange={(e) => setProductForm({
                          ...productForm, prices: { ...productForm.prices, [ml]: e.target.value },
                        })} />
                    </span>
                  ))}
                </div>
                <div className="field-grid">
                  <span>
                    <label>Stock (ml)</label>
                    <input type="number" min="0" step="1" value={productForm.stockMl}
                      onChange={(e) => setProductForm({ ...productForm, stockMl: e.target.value })} />
                  </span>
                  <span>
                    <label>Badge</label>
                    <input value={productForm.badge} maxLength={40} placeholder="Bestseller"
                      onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })} />
                  </span>
                </div>
                <details style={{ marginTop: 14 }}>
                  <summary style={{ color: 'var(--muted)', cursor: 'pointer', fontSize: 13 }}>
                    Description, images &amp; colours
                  </summary>
                  <label>Description</label>
                  <textarea rows={2} value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
                  <label>Images (first one is the main photo)</label>
                  <div className="img-list">
                    {(productForm.images || []).map((src, i) => {
                      const setImages = (images) => setProductForm({
                        ...productForm, images, image: images[0] || '',
                      });
                      const move = (dir) => {
                        const next = [...productForm.images];
                        const j = i + dir;
                        if (j < 0 || j >= next.length) return;
                        [next[i], next[j]] = [next[j], next[i]];
                        setImages(next);
                      };
                      return (
                        <div className="img-row" key={i}>
                          {src
                            // eslint-disable-next-line @next/next/no-img-element
                            ? <img src={src} alt="" />
                            : <span style={{ width: 44, flex: 'none' }} />}
                          <input value={src} placeholder="/products/… or https://…"
                            aria-label={`Image ${i + 1}${i === 0 ? ' (main)' : ''}`}
                            onChange={(e) => {
                              const next = [...productForm.images];
                              next[i] = e.target.value;
                              setImages(next);
                            }} />
                          <button type="button" className="btn dark" aria-label="Move up"
                            disabled={i === 0} onClick={() => move(-1)}>↑</button>
                          <button type="button" className="btn dark" aria-label="Move down"
                            disabled={i === productForm.images.length - 1} onClick={() => move(1)}>↓</button>
                          <button type="button" className="btn dark" aria-label="Remove image"
                            onClick={() => setImages(productForm.images.filter((_, x) => x !== i))}>✕</button>
                        </div>
                      );
                    })}
                    <button type="button" className="btn dark" style={{ alignSelf: 'flex-start' }}
                      onClick={() => setProductForm({
                        ...productForm, images: [...(productForm.images || []), ''],
                      })}>
                      + Add image
                    </button>
                  </div>
                  <label>Colours (optional — customer picks one, e.g. atomizer; first is default)</label>
                  <div className="img-list">
                    {(productForm.colors || []).map((c, i) => {
                      const setColors = (colors) => setProductForm({ ...productForm, colors });
                      const patch = (field, value) => {
                        const next = productForm.colors.map((x, j) => (j === i ? { ...x, [field]: value } : x));
                        setColors(next);
                      };
                      return (
                        <div className="img-row" key={i}>
                          {c.image
                            // eslint-disable-next-line @next/next/no-img-element
                            ? <img src={c.image} alt="" />
                            : <span style={{ width: 44, flex: 'none' }} />}
                          <input value={c.name} placeholder="Colour name" style={{ maxWidth: 160 }}
                            aria-label={`Colour ${i + 1} name`}
                            onChange={(e) => patch('name', e.target.value)} />
                          <input value={c.image} placeholder="Photo /products/… or https://…"
                            aria-label={`Colour ${i + 1} photo`}
                            onChange={(e) => patch('image', e.target.value)} />
                          <button type="button" className="btn dark" aria-label="Remove colour"
                            onClick={() => setColors(productForm.colors.filter((_, x) => x !== i))}>✕</button>
                        </div>
                      );
                    })}
                    <button type="button" className="btn dark" style={{ alignSelf: 'flex-start' }}
                      onClick={() => setProductForm({
                        ...productForm, colors: [...(productForm.colors || []), { name: '', image: '' }],
                      })}>
                      + Add colour
                    </button>
                  </div>
                </details>
                <p style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
                  <button className="btn">Save Product</button>
                  {p && (
                    <button type="button" className="btn delete-outline"
                      onClick={() => setDeleteConfirm(p)}>Delete</button>
                  )}
                  <button type="button" className="btn dark" onClick={() => setProductForm(null)}>Cancel</button>
                </p>
              </form>
            );

            return (
              <>
                <p style={{ marginBottom: 12, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input value={productSearch} onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products by name or brand…" style={{ maxWidth: 420, flex: 1, minWidth: 200 }} />
                  <button className="btn" onClick={blankProduct}>+ Add Product</button>
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}>
                    {data.products.length} products · {liveCount} live
                    {stockOutCount > 0 ? ` · ${stockOutCount} stock out` : ''} · {hiddenCount} hidden
                  </span>
                </p>
                {productForm && !productForm.id && (
                  <div style={{ marginBottom: 14 }}>{productEditor(null)}</div>
                )}
                <div className="prod-list">
                  {groups.filter((g) => g.items.length > 0).map((g) => (
                    <Fragment key={g.key}>
                      <div className={`prod-group-head group-${g.key}`}>
                        {g.label} — {g.items.length}
                      </div>
                      {g.items.map((p) => (
                        productForm?.id === p.id ? productEditor(p) : (
                          <div className="prod-row" key={p.id}>
                            {p.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img className="prod-thumb" src={p.image} alt={p.name} loading="lazy" />
                            )}
                            <div className="prod-head">
                              <div className="prod-brand">{p.brand}</div>
                              <div className="prod-name">{p.name}</div>
                              <div className="prod-meta">
                                <span>{categoryLabel(p)} · Stock <b>{p.stockMl}ml</b>
                                  {p.stockMl < 50 ? <> <IconAlert size={13} /></> : ''} · {(p.sizes.find((s) => s.ml === 5) || p.sizes[0])?.ml}ml {taka((p.sizes.find((s) => s.ml === 5) || p.sizes[0])?.price)}</span>
                                {stateBadge(p.active !== false, p.stockMl)}
                              </div>
                            </div>
                            <button className="btn dark" style={{ padding: '9px 16px' }}
                              onClick={() => editProduct(p)}>Edit</button>
                          </div>
                        )
                      ))}
                    </Fragment>
                  ))}
                  {shown.length === 0 && (
                    <div className="panel">No products match “{productSearch}”.</div>
                  )}
                </div>
              </>
            );
          })()}

          {tab === 'reviews' && (
            <div className="prod-list">
              {(data.reviews || []).map((r) => (
                <div className="panel review-admin" key={r.id}>
                  <div className="review-admin-head">
                    <span>
                      <b>{r.productName}</b> <small style={{ color: 'var(--muted)' }}>({r.brand})</small>
                      <br /><Stars value={r.rating} /> <b>{r.rating}/5</b>
                      {r.hidden && <span className="hidden-badge" style={{ marginLeft: 8 }}>HIDDEN</span>}
                    </span>
                    <small style={{ color: 'var(--muted)' }}>{new Date(r.createdAt).toLocaleDateString()}</small>
                  </div>
                  <p style={{ margin: '10px 0', lineHeight: 1.6 }}>{r.text}</p>
                  {r.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.photo} alt={`Customer photo of ${r.productName}`} className="review-photo" loading="lazy" />
                  )}
                  <p style={{ color: 'var(--muted)', fontSize: 13 }}>
                    {r.name}{r.username ? ` (@${r.username})` : ''} · Order <b>{r.orderCode}</b> · Verified buyer
                  </p>
                  <p style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                    <button type="button" className="btn dark"
                      onClick={() => setReviewConfirm({ review: r, action: r.hidden ? 'show' : 'hide' })}>
                      {r.hidden ? 'Show on product page' : 'Hide from product page'}
                    </button>
                    {r.photo && (
                      <button type="button" className="btn delete-outline"
                        onClick={() => setReviewConfirm({ review: r, action: 'deletePhoto' })}>Delete photo</button>
                    )}
                    <button type="button" className="btn delete-outline"
                      onClick={() => setReviewConfirm({ review: r, action: 'delete' })}>Delete</button>
                  </p>
                </div>
              ))}
              {(data.reviews || []).length === 0 && (
                <div className="panel">No reviews yet. Customers can review from My Orders after ordering.</div>
              )}
            </div>
          )}

          {tab === 'carts' && (
            <div className="table-scroll panel">
              <table>
                <thead><tr><th>Customer</th><th>Items</th><th>Total</th><th>Updated</th><th>Follow up</th></tr></thead>
                <tbody>
                  {data.abandonedCarts.map((c) => (
                    <tr key={c.id}>
                      <td><b>{c.name}</b> (@{c.username})<br />{c.phone}</td>
                      <td>{c.items.map((i, k) => <div key={k}>{itemLabel(i)} × {i.qty}</div>)}</td>
                      <td>{taka(c.total)}</td>
                      <td>{new Date(c.updatedAt).toLocaleString()}</td>
                      <td><a className="btn dark" style={{ padding: '6px 11px' }} target="_blank" rel="noreferrer"
                        href={`https://wa.me/88${c.phone}?text=${encodeURIComponent('Assalamu alaikum, you left a perfume in your cart — please let us know if you would like to order.')}`}>WhatsApp</a></td>
                    </tr>
                  ))}
                  {data.abandonedCarts.length === 0 && <tr><td colSpan={5}>No abandoned carts.</td></tr>}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'coupons' && (
            <div className="panel">
              <form onSubmit={async (e) => { e.preventDefault(); await act({ action: 'saveCoupon', ...couponForm }, 'Coupon saved ✓'); setCouponForm({ code: '', percent: 10 }); }}
                style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'end' }}>
                <span style={{ flex: 1, minWidth: 140 }}><label>Code</label>
                  <input required value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} placeholder="SC10" /></span>
                <span style={{ width: 110 }}><label>Percent %</label>
                  <input required type="number" min="1" max="90" value={couponForm.percent} onChange={(e) => setCouponForm({ ...couponForm, percent: e.target.value })} /></span>
                <button className="btn">Save Coupon</button>
              </form>
              <table style={{ marginTop: 16 }}>
                <thead><tr><th>Code</th><th>Discount</th><th>Active</th><th></th></tr></thead>
                <tbody>
                  {data.coupons.map((c) => (
                    <tr key={c.id}><td><b>{c.code}</b></td><td>{c.percent}%</td><td>{c.active === false ? 'No' : 'Yes'}</td>
                      <td><button className="btn red" style={{ padding: '6px 11px' }} onClick={() => act({ action: 'deleteCoupon', id: c.id }, 'Coupon deleted')}>Delete</button></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'profit' && profitForm && (() => {
            // Atomizer is an empty bottle, not a perfume decant — no base
            // perfume cost, so it stays out of profit counting entirely.
            const live = data.products.filter((p) => p.active !== false && !p.categories?.includes('Atomizer'));
            const setEmpty = (ml, v) => { setProfitDirty(true); setProfitForm({ ...profitForm, emptyBottle: { ...profitForm.emptyBottle, [ml]: v } }); };
            const setProd = (slug, patch) => {
              setProfitDirty(true);
              setProfitForm({ ...profitForm, products: { ...profitForm.products, [slug]: { ...(profitForm.products[slug] || {}), ...patch } } });
            };
            const rows = [];
            for (const p of live) {
              for (const s of p.sizes) {
                const r = sizeProfit(profitForm, p.slug, s.ml, s.price);
                if (r) rows.push({ p, ml: s.ml, ...r });
              }
            }
            const avgMargin = rows.length ? rows.reduce((a, r) => a + r.margin, 0) / rows.length : 0;
            const best = rows.slice().sort((a, b) => b.profit - a.profit)[0];
            const fmt = (n) => taka(Math.round(n));
            return (
              <>
                <div className="stat-grid">
                  <div className="stat"><b>{taka(data.stats.revenue)}</b><span>Total sales (excl. cancelled)</span></div>
                  <div className="stat"><b>{taka(data.stats.estProfit || 0)}</b><span>Est. total profit (orders)</span></div>
                  <div className="stat"><b>{avgMargin.toFixed(0)}%</b><span>Avg margin (live sizes)</span></div>
                  <div className="stat"><b>{best ? `${fmt(best.profit)}` : '—'}</b><span>{best ? `Best: ${best.p.name} ${best.ml}ml` : 'Best profit size'}</span></div>
                </div>
                <p className="sub" style={{ lineHeight: 1.7 }}>
                  <b style={{ color: 'var(--text)' }}>Profit = Sell price − ((Full bottle price ÷ 100 × decant ml) + empty bottle cost)</b>
                  <br />
                  Full bottle price is editable per product below.
                  Empty bottle: 3ml ৳35 · 5ml ৳40 · 10ml ৳50 (yours); 15ml/30ml are estimates — edit below.
                  Order profit is estimated with current costs, delivery excluded, coupon deducted.
                </p>
                <div className="panel" style={{ marginBottom: 16 }}>
                  <h3 style={{ marginBottom: 4 }}>Empty decant bottle cost (৳)</h3>
                  <div className="price-grid">
                    {PROFIT_SIZES.map((ml) => (
                      <span key={ml}>
                        <label>{ml}ml{ml >= 15 ? ' (estimate)' : ''}</label>
                        <input type="number" min="0" value={profitForm.emptyBottle?.[ml] ?? ''}
                          onChange={(e) => setEmpty(ml, e.target.value)} />
                      </span>
                    ))}
                  </div>
                </div>
                {live.map((p) => {
                  const cfg = profitForm.products[p.slug] || {};
                  return (
                    <div className="panel" key={p.id} style={{ marginBottom: 16 }}>
                      <h3>{p.name}</h3>
                      <p className="sub" style={{ marginBottom: 4 }}>
                        {cfg.basePrice > 0
                          ? <>Full bottle: {fmt(cfg.basePrice)} / 100ml = {fmt(cfg.basePrice / 100)} per ml{cfg.source && <> · <a href={cfg.source} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-soft)' }}>price source <IconExternal /></a></>}</>
                          : <span style={{ color: '#f0b04a' }}><IconAlert size={14} /> Full bottle price not set — enter it below</span>}
                      </p>
                      <div className="field-grid">
                        <span><label>Full bottle price (100ml) ৳</label>
                          <input type="number" min="0" value={cfg.basePrice ?? ''} placeholder="Type full bottle price"
                            onChange={(e) => setProd(p.slug, { basePrice: e.target.value, bottleMl: 100 })} /></span>
                      </div>
                      <div className="table-scroll" style={{ marginTop: 14 }}>
                        <table className="resp-table">
                          <thead><tr><th>Size</th><th>Sell price (ours)</th><th>Perfume cost</th><th>Bottle cost</th><th>Total cost</th><th>Profit</th><th>Margin</th></tr></thead>
                          <tbody>
                            {p.sizes.map((s) => {
                              const r = sizeProfit(profitForm, p.slug, s.ml, s.price);
                              return (
                                <tr key={s.ml}>
                                  <td data-label="Size"><b>{s.ml}ml</b></td>
                                  <td data-label="Sell price (ours)">{taka(s.price)}</td>
                                  <td data-label="Perfume cost">{r ? fmt(r.perfumeCost) : '—'}</td>
                                  <td data-label="Bottle cost">{taka(Number(profitForm.emptyBottle?.[s.ml]) || 0)}</td>
                                  <td data-label="Total cost">{r ? fmt(r.totalCost) : '—'}</td>
                                  <td data-label="Profit">{r
                                    ? <b style={{ color: r.profit >= 0 ? '#6fce8b' : 'var(--red)' }}>{fmt(r.profit)}</b> : '—'}</td>
                                  <td data-label="Margin">{r ? `${r.margin.toFixed(0)}%` : '—'}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
                <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button className="btn" onClick={async () => {
                    if (await act({ action: 'saveProfit', emptyBottle: profitForm.emptyBottle, products: profitForm.products }, 'Profit costs saved ✓')) setProfitDirty(false);
                  }}>Save Profit Costs</button>
                  {profitDirty && <span style={{ color: '#f0b04a' }}>Unsaved changes — table already recalculated</span>}
                </p>
              </>
            );
          })()}

          {tab === 'settings' && settingsForm && (
            <form className="panel" style={{ maxWidth: 480 }} onSubmit={async (e) => { e.preventDefault(); if (await act({ action: 'saveSettings', ...settingsForm }, 'Settings saved ✓')) setSettingsDirty(false); }}>
              <label>Delivery — Inside Dhaka ৳</label>
              <input type="number" min="0" value={settingsForm.dhaka} onChange={(e) => { setSettingsDirty(true); setSettingsForm({ ...settingsForm, dhaka: e.target.value }); }} />
              <label>Delivery — Outside Dhaka ৳</label>
              <input type="number" min="0" value={settingsForm.outside} onChange={(e) => { setSettingsDirty(true); setSettingsForm({ ...settingsForm, outside: e.target.value }); }} />
              <label>Premium atomizer bottle upgrade (10ml perfume) +৳</label>
              <input type="number" min="0" value={settingsForm.premiumBottleUpgrade ?? 149} onChange={(e) => { setSettingsDirty(true); setSettingsForm({ ...settingsForm, premiumBottleUpgrade: e.target.value }); }} />
              <label>WhatsApp number (with country code)</label>
              <input value={settingsForm.whatsapp} onChange={(e) => { setSettingsDirty(true); setSettingsForm({ ...settingsForm, whatsapp: e.target.value }); }} placeholder="8801610844204" />
              <button className="btn" style={{ marginTop: 18 }}>Save Settings</button>
            </form>
          )}
        </>
      )}

      {confirm && (
        <div className="modal-bg" onClick={() => setConfirm(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Are you sure?</h3>
            <p>
              Change order <b>{confirm.order.code}</b> status to <b>{confirm.status}</b>?
              {confirm.status === 'cancelled'
                ? ' Cancelling can\'t be reverted — the status will be closed permanently.'
                : ' This can\'t be reverted.'}
            </p>
            <div className="actions">
              <button className="btn dark" onClick={() => setConfirm(null)}>Cancel</button>
              <button className={`btn ${confirm.status === 'cancelled' ? 'red' : ''}`} onClick={applyStatus}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-bg" onClick={() => setDeleteConfirm(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Are you sure?</h3>
            <p>
              Delete <b>{deleteConfirm.name}</b> from the shop? This can&apos;t be undone.
              Past orders keep their items as they were.
            </p>
            <div className="actions">
              <button className="btn dark" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn red" onClick={async () => {
                const p = deleteConfirm;
                setDeleteConfirm(null);
                if (await act({ action: 'deleteProduct', id: p.id }, 'Product deleted')) {
                  setProductForm(null);
                }
              }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {reviewConfirm && (
        <div className="modal-bg" onClick={() => setReviewConfirm(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Are you sure?</h3>
            <p>
              {reviewConfirm.action === 'deletePhoto'
                ? <>Delete only the photo from this review of <b>{reviewConfirm.review.productName}</b>? The review text stays.</>
                : reviewConfirm.action === 'delete'
                ? <>Delete this review of <b>{reviewConfirm.review.productName}</b> by {reviewConfirm.review.name}? This can&apos;t be undone.</>
                : reviewConfirm.action === 'hide'
                  ? <>Hide this review of <b>{reviewConfirm.review.productName}</b>? Customers won&apos;t see it on the product page.</>
                  : <>Show this review of <b>{reviewConfirm.review.productName}</b> on the product page again?</>}
            </p>
            <div className="actions">
              <button className="btn dark" onClick={() => setReviewConfirm(null)}>Cancel</button>
              <button className={`btn ${reviewConfirm.action.startsWith('delete') ? 'red' : ''}`} onClick={async () => {
                const { review, action } = reviewConfirm;
                setReviewConfirm(null);
                if (action === 'deletePhoto') await act({ action: 'deleteReviewPhoto', id: review.id }, 'Review photo deleted');
                else if (action === 'delete') await act({ action: 'deleteReview', id: review.id }, 'Review deleted');
                else await act({ action: 'toggleReview', id: review.id, hidden: action === 'hide' },
                  action === 'hide' ? 'Review hidden' : 'Review is visible again');
              }}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      {invoice && (
        <div className="modal-bg" onClick={() => setInvoice(null)}>
          <div style={{ maxWidth: 560, width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <div className="invoice">
              <h2>ScentHabit — Invoice</h2>
              <p>Order: <b>{invoice.code}</b> · {new Date(invoice.createdAt).toLocaleString()}</p>
              <p>{invoice.customer.name} · {invoice.customer.phone}<br />{invoice.customer.address}{invoice.customer.district ? `, ${invoice.customer.district}` : ''} ({invoice.customer.zone})</p>
              <table>
                <thead><tr><th>Item</th><th>Qty</th><th>Amount</th></tr></thead>
                <tbody>
                  {invoice.items.map((i, k) => (
                    <tr key={k}><td>{i.comboChoices?.length
                      ? <>Discovery Set — Choose Any 5 · {i.ml}ml
                          <ul className="order-item-picks">{i.comboChoices.map((c, j) => <li key={j}>{brandTitle(c.brand, c.name)} — {i.ml}ml</li>)}</ul>
                        </>
                      : itemLabel(i)}</td><td>{i.qty}</td><td>{taka(i.price * i.qty)}</td></tr>
                  ))}
                  <tr><td>Subtotal</td><td></td><td>{taka(invoice.subtotal)}</td></tr>
                  {invoice.bundleDiscount > 0 && <tr><td>Bundle deal ({invoice.bundlePercent}% off small decants)</td><td></td><td>−{taka(invoice.bundleDiscount)}</td></tr>}
                  {invoice.couponCode && invoice.discount > 0 && <tr><td>Coupon {invoice.couponCode}</td><td></td><td>−{taka(invoice.discount)}</td></tr>}
                  <tr><td>Delivery</td><td></td><td>{invoice.delivery === 0 ? 'FREE' : taka(invoice.delivery)}</td></tr>
                  <tr><td><b>Total (Cash on Delivery)</b></td><td></td><td><b>{taka(invoice.total)}</b></td></tr>
                </tbody>
              </table>
              <p>WhatsApp: 01610844204 · Thank you for shopping with ScentHabit.</p>
            </div>
            <p style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              <a className="btn whatsapp-btn" href={orderWhatsAppLink(invoice)} target="_blank" rel="noreferrer">
                <IconWhatsApp size={16} /> Message on WhatsApp
              </a>
              <button className="btn" onClick={() => window.print()}>Print Invoice</button>
              <button className="btn dark" onClick={() => setInvoice(null)}>Close</button>
            </p>
          </div>
        </div>
      )}
      <p style={{ marginTop: 20 }}><Link href="/" style={{ color: 'var(--muted)' }}><IconArrowLeft size={13} /> Back to shop</Link></p>
    </div>
  );
}
