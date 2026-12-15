'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export const taka = (n) => '৳' + Number(n || 0).toLocaleString('en-IN');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function api(url, body) {
  // GETs are safe to retry (e.g. a deploy swapping instances mid-request,
  // which used to surface as a raw "Failed to fetch" with 0 products).
  // POSTs are never auto-retried: repeating one could duplicate an order.
  const attempts = body ? 1 : 3;
  let lastError = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) await sleep(attempt === 1 ? 600 : 1500);
    let res;
    try {
      res = await fetch(url, body ? {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      } : undefined);
    } catch {
      lastError = new Error('Could not load. Please check your connection and try again.');
      continue;
    }
    const data = await res.json().catch(() => ({}));
    if (res.ok) return data;
    lastError = new Error(data.error || 'Something went wrong. Please try again.');
    if (res.status < 500) throw lastError;
  }
  throw lastError || new Error('Something went wrong. Please try again.');
}

const CartCtx = createContext(null);
export const useCart = () => useContext(CartCtx);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem('noir_cart') || '[]')); } catch { setItems([]); }
    api('/api/auth').then((d) => setUser(d.user)).catch(() => setUser(null));
  }, []);

  const save = useCallback((next) => {
    setItems(next);
    localStorage.setItem('noir_cart', JSON.stringify(next));
    const total = next.reduce((s, i) => s + i.price * i.qty, 0);
    fetch('/api/cart', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: next, total }),
    }).catch(() => {});
  }, []);

  const add = (product, size) => {
    const key = `${product.id}-${size.ml}`;
    const found = items.find((i) => i.key === key);
    const next = found
      ? items.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      : [...items, { key, productId: product.id, slug: product.slug, name: product.name, brand: product.brand, image: product.image, ml: size.ml, price: size.price, qty: 1 }];
    save(next);
  };
  const setQty = (key, qty) => save(items.map((i) => (i.key === key ? { ...i, qty } : i)).filter((i) => i.qty > 0));
  const clear = () => save([]);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  return <CartCtx.Provider value={{ items, add, setQty, clear, count, subtotal, user, setUser }}>{children}</CartCtx.Provider>;
}

export function Header() {
  const { count, user } = useCart();
  return (
    <>
      <div className="topbar">100% ORIGINAL PERFUMES · CASH ON DELIVERY NATIONWIDE</div>
      <header className="site">
        <div className="wrap header-in">
          <Link href="/" className="logo">SCENT<span>HABIT</span></Link>
          <nav className="main">
            <Link href="/">Home</Link>
            <Link href="/shop">Shop</Link>
            <Link href="/shop?cat=For%20Men">For Him</Link>
            <Link href="/shop?cat=For%20Women">For Her</Link>
            <Link href="/shop?cat=Unisex">Unisex</Link>
            <Link href="/track">Track Order</Link>
          </nav>
          <Link href={user ? '/profile' : '/login'} className="icon-btn">{user ? (user.username || 'Profile') : 'Login'}</Link>
          <Link href="/cart" className="icon-btn">Cart{count > 0 && <span className="badge">{count}</span>}</Link>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  const { count } = useCart();
  return (
    <>
      <footer className="site">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <div className="logo" style={{ fontSize: 20 }}>SCENT<span>HABIT</span></div>
              <p>Original perfume decants in Bangladesh — 3/5/10/15/30ml, hand-poured from the original bottle, sealed atomizer.</p>
            </div>
            <div>
              <h4>Shop</h4>
              <p><Link href="/shop">All Products</Link></p>
              <p><Link href="/shop?cat=For%20Men">For Him</Link></p>
              <p><Link href="/shop?cat=For%20Women">For Her</Link></p>
              <p><Link href="/shop?cat=Unisex">Unisex</Link></p>
            </div>
            <div>
              <h4>Brands</h4>
              <p><Link href="/shop?brand=Lattafa">Lattafa</Link></p>
              <p><Link href="/shop?brand=Armaf">Armaf</Link></p>
              <p><Link href="/shop?brand=Afnan">Afnan</Link></p>
              <p><Link href="/shop?brand=Rasasi">Rasasi</Link></p>
            </div>
            <div>
              <h4>Help</h4>
              <p><Link href="/track">Track Order</Link></p>
              <p><Link href="/profile">My Account</Link></p>
              <p>Cash on Delivery · Dhaka ৳70 · Outside ৳130</p>
              <p>WhatsApp / Call: <a href="tel:+8801610844204">01610844204</a></p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} ScentHabit — 100% original decants, COD nationwide.</span>
            <Link href="/admin">Admin panel</Link>
          </div>
        </div>
      </footer>
      <a className="wa-float" href="https://wa.me/8801610844204" target="_blank" rel="noreferrer" aria-label="WhatsApp order">✆</a>
      <nav className="bottom-nav">
        <Link href="/">Home</Link>
        <Link href="/shop">Shop</Link>
        <Link href="/cart">Cart{count > 0 && <span className="badge">{count}</span>}</Link>
        <Link href="/track">Track</Link>
        <Link href="/profile">Profile</Link>
      </nav>
    </>
  );
}

export function ProductCard({ product }) {
  const { add } = useCart();
  const [size, setSize] = useState(product.sizes.find((s) => s.ml === 5) || product.sizes[0]);
  const [added, setAdded] = useState(false);
  const soldOut = (product.stockMl ?? 0) < size.ml;
  return (
    <div className="card">
      <Link href={`/product/${product.slug}`} className="card-img">
        <Image src={product.image} alt={product.name} width={480} height={480} loading="lazy"
          sizes="(max-width:760px) 50vw, 260px" />
      </Link>
      <div className="body">
        {product.badge && <span className="prod-badge">{product.badge}</span>}
        <div className="brand">{product.brand}</div>
        <Link href={`/product/${product.slug}`}><h3>{product.name}</h3></Link>
        <div className="sizes">
          {product.sizes.map((s) => (
            <button key={s.ml} className={`size ${size.ml === s.ml ? 'on' : ''}`} onClick={() => setSize(s)}>{s.ml}ml</button>
          ))}
        </div>
        <div className="price">{taka(size.price)} <small>/ {size.ml}ml decant</small></div>
        <button className="btn" disabled={soldOut} onClick={() => { add(product, size); setAdded(true); setTimeout(() => setAdded(false), 1400); }}>
          {soldOut ? 'Sold Out' : added ? 'Added ✓' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}

export function useShop() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setError('');
    api('/api/shop').then(setData).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);
  return { data, error, retry: load };
}

export function ShopError({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="error" role="alert" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <span>{error}</span>
      <button type="button" className="btn ghost" onClick={onRetry}>Retry</button>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card skeleton-card">
          <div className="skeleton skeleton-img" />
          <div className="body">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}
