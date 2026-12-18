'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { IconUser, IconCart, IconHome, IconBag, IconPackage, IconWhatsApp, IconCheck, IconStar } from './icons';

export const taka = (n) => '৳' + Number(n || 0).toLocaleString('en-IN');
// "(Brand) Name" with the brand stripped from the name first, so a
// product named "Nautica Voyage EDT" reads "(Nautica) Voyage EDT",
// never "(Nautica) Nautica Voyage EDT" (Sad's format, 2026-12-18).
export const brandTitle = (brand, name) => {
  const b = String(brand || '').trim();
  const n = String(name || '').trim();
  if (!b) return n;
  const rest = n.toLowerCase().startsWith(b.toLowerCase()) ? n.slice(b.length).trim() : n;
  return `(${b}) ${rest || n}`;
};
// Cart/order line label; colour only when the item has one (atomizer),
// so old orders and perfumes render exactly as before. Premium-bottle
// perfume lines name the bottle + colour + upgrade charge.
export const itemLabel = (i) => (i.comboChoices?.length
  ? `Discovery Set — 5 × ${i.ml}ml: ${i.comboChoices.map((c) => c.name).join(', ')}`
  : i.premiumBottle
    ? `${i.name} ${i.ml}ml · Premium Atomizer Bottle — Colour: ${i.color || '?'} (+${taka(i.upgradePrice ?? 149)})`
    : `${i.name} ${i.ml}ml${i.color ? ` · ${i.color}` : ''}`);

// Discount rows for an order (bundle deal and coupon never stack, so at
// most one of these shows; old orders simply have neither).
export function DiscountRows({ order }) {
  if (!order) return null;
  return (
    <>
      {order.bundleDiscount > 0 && (
        <div className="row"><span>Bundle deal ({order.bundlePercent}% off small decants)</span><span>−{taka(order.bundleDiscount)}</span></div>
      )}
      {order.couponCode && order.discount > 0 && (
        <div className="row"><span>Coupon {order.couponCode}</span><span>−{taka(order.discount)}</span></div>
      )}
    </>
  );
}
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

  const add = (product, size, color = null, opts = {}) => {
    // Same product + size + colour (+ premium bottle) merges; a different
    // colour or bottle choice is its own cart line so Sad packs the
    // right bottle. Premium upgrade price rides on the line; the order
    // API recomputes it from settings and never trusts this value.
    const colorName = color?.name || '';
    const premium = !!opts.premiumBottle;
    const upgradePrice = premium ? Math.max(0, Number(opts.upgradePrice) || 0) : 0;
    // Discovery Set: the 5 chosen perfumes ride on the line; a different
    // selection is a different line so Sad packs the right five.
    const comboChoices = Array.isArray(opts.comboChoices) && opts.comboChoices.length
      ? opts.comboChoices.map((c) => ({ slug: c.slug, name: c.name, brand: c.brand }))
      : null;
    const comboKey = comboChoices
      ? `-${comboChoices.map((c) => c.slug).sort().join('+')}` : '';
    const key = `${product.id}-${size.ml}${premium ? '-premium' : ''}${colorName ? `-${colorName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : ''}${comboKey}`;
    const found = items.find((i) => i.key === key);
    const next = found
      ? items.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      : [...items, {
        key, productId: product.id, slug: product.slug, name: product.name, brand: product.brand,
        image: color?.image || product.image, ml: size.ml, price: size.price + upgradePrice, qty: 1,
        ...(colorName ? { color: colorName } : {}),
        ...(premium ? { premiumBottle: true, upgradePrice } : {}),
        ...(comboChoices ? { comboChoices } : {}),
      }];
    save(next);
  };
  const setQty = (key, qty) => save(items.map((i) => (i.key === key ? { ...i, qty } : i)).filter((i) => i.qty > 0));
  const clear = () => save([]);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  return <CartCtx.Provider value={{ items, add, setQty, clear, replace: save, count, subtotal, user, setUser }}>{children}</CartCtx.Provider>;
}

export function Header() {
  const { count, user } = useCart();
  return (
    <>
      <div className="topbar">100% ORIGINAL PERFUMES · CASH ON DELIVERY NATIONWIDE</div>
      <header className="site">
        <div className="wrap header-in">
          <Link href="/" className="logo" aria-label="ScentHabit home"><img src="/logo.png" alt="ScentHabit" className="logo-img" /></Link>
          <nav className="main">
            <Link href="/">Home</Link>
            <Link href="/shop">Shop</Link>
            <Link href="/shop?cat=For%20Men">For Him</Link>
            <Link href="/shop?cat=Unisex">Unisex</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/track">Track Order</Link>
          </nav>
          {/* Mobile only (CSS): profile hidden from top header, logo left,
              cart icon far right. Laptop header unchanged.
              Profile stays reachable via mobile bottom nav + footer. */}
          <Link href={user ? '/profile' : '/login'} className="icon-btn header-profile" aria-label={user ? 'My profile' : 'Login'}>
            <IconUser /><span className="icon-label">{user ? (user.username || 'Profile') : 'Login'}</span>
          </Link>
          <Link href="/cart" className="icon-btn header-cart" aria-label={`Cart${count ? `, ${count} items` : ''}`}>
            <IconCart /><span className="icon-label">Cart</span>{count > 0 && <span className="badge">{count}</span>}
          </Link>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  const { count } = useCart();
  const pathname = usePathname();
  const navCls = (href) => (pathname === href ? 'active' : undefined);
  return (
    <>
      <footer className="site">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <div className="logo"><img src="/logo.png" alt="ScentHabit" className="logo-img footer-logo-img" /></div>
              <div className="footer-tagline">SMELL BETTER. LIVE BETTER.</div>
              <p>Original perfume decants in Bangladesh — 3/5/10/15/30ml, hand-poured from the original bottle, sealed atomizer.</p>
            </div>
            <div>
              <h4>Shop</h4>
              <p><Link href="/shop">All Products</Link></p>
              <p><Link href="/shop?cat=For%20Men">For Him</Link></p>
              <p><Link href="/shop?cat=Unisex">Unisex</Link></p>
              <p><Link href="/shop?cat=Atomizer">Atomizer</Link></p>
            </div>
            <div>
              <h4>Brands</h4>
              <p><Link href="/shop?brand=Lattafa">Lattafa</Link></p>
              <p><Link href="/shop?brand=Armaf">Armaf</Link></p>
              <p><Link href="/shop?brand=Khadlaj">Khadlaj</Link></p>
              <p><Link href="/shop?brand=Rasasi">Rasasi</Link></p>
            <p><Link href="/shop?brand=French%20Avenue">French Avenue</Link></p>
            </div>
            <div>
              <h4>Help</h4>
              <p><Link href="/blog">Blog</Link></p>
              <p><Link href="/track">Track Order</Link></p>
              <p><Link href="/profile">My Account</Link></p>
              <p>Cash on Delivery · Dhaka ৳70 · Outside ৳130</p>
              <p>WhatsApp / Call: <a href="tel:+8801610844204">01610844204</a></p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} ScentHabit — 100% original decants, COD nationwide.</span>
          </div>
        </div>
      </footer>
      <a className="wa-float" href="https://wa.me/8801610844204" target="_blank" rel="noreferrer" aria-label="WhatsApp order"><IconWhatsApp /></a>
      <nav className="bottom-nav">
        <Link href="/" className={navCls('/')}><IconHome />Home</Link>
        <Link href="/shop" className={navCls('/shop')}><IconBag />Shop</Link>
        <Link href="/cart" className={navCls('/cart')} aria-label={`Cart${count ? `, ${count} items` : ''}`}><IconCart size={22} />Cart{count > 0 && <span className="badge">{count}</span>}</Link>
        <Link href="/track" className={navCls('/track')}><IconPackage />Track</Link>
        <Link href="/profile" className={navCls('/profile')}><IconUser size={22} />Profile</Link>
      </nav>
    </>
  );
}

export function ProductCard({ product }) {
  const { add } = useCart();
  const [ml, setMl] = useState(5);
  // Derive size from current product data so auto-refreshed prices show.
  const size = product.sizes.find((s) => s.ml === ml) || product.sizes[0];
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
        {product.ratingCount > 0 && (
          <div className="card-rating"><Stars value={product.ratingAvg} /> {product.ratingAvg} ({product.ratingCount})</div>
        )}
        <div className="sizes">
          {product.sizes.map((s) => (
            <button key={s.ml} className={`size ${size.ml === s.ml ? 'on' : ''}`} onClick={() => setMl(s.ml)}>{s.ml}ml</button>
          ))}
        </div>
        <div className="price">{taka(size.price)} <small>{product.combo ? `/ set of 5 × ${size.ml}ml` : `/ ${size.ml}ml${product.categories?.includes('Atomizer') ? ' bottle' : ' decant'}`}</small></div>
        {product.combo ? (
          // Combo: customer must pick their 5 perfumes on the product page.
          soldOut
            ? <button className="btn" disabled>Sold Out</button>
            : <Link href={`/product/${product.slug}`} className="btn">Choose Your 5</Link>
        ) : Array.isArray(product.colors) && product.colors.length > 0 ? (
          // Colour products: no silent default — customer picks the colour
          // on the product page so the right bottle gets packed.
          soldOut
            ? <button className="btn" disabled>Sold Out</button>
            : <Link href={`/product/${product.slug}`} className="btn">Choose Colour</Link>
        ) : (
          <button className="btn" disabled={soldOut} onClick={() => { add(product, size); setAdded(true); setTimeout(() => setAdded(false), 1400); }}>
            {soldOut ? 'Sold Out' : added ? <>Added <IconCheck size={14} /></> : 'Add to Cart'}
          </button>
        )}
      </div>
    </div>
  );
}

// Recently viewed products (Sad pick 13, 2026-12-18): slugs only in
// localStorage, newest first, max 10. Product page records a view;
// home/shop render the strip from live shop data so prices/stock are
// always current and hidden products simply drop out.
const RECENT_KEY = 'scenthabit_recently_viewed';
export function recordRecentlyViewed(slug) {
  if (!slug) return;
  try {
    const cur = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    const next = [slug, ...cur.filter((s) => s !== slug)].slice(0, 10);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch { /* storage unavailable */ }
}
export function RecentlyViewed({ products }) {
  const [slugs, setSlugs] = useState([]);
  useEffect(() => {
    try { setSlugs(JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')); } catch { setSlugs([]); }
  }, []);
  const items = slugs.map((s) => (products || []).find((p) => p.slug === s)).filter(Boolean);
  if (!items.length) return null;
  return (
    <section className="section recently-viewed">
      <div className="recently-head">
        <h2>Recently Viewed</h2>
        <button type="button" className="btn dark recent-clear" onClick={() => {
          try { localStorage.removeItem(RECENT_KEY); } catch { /* ignore */ }
          setSlugs([]);
        }}>Clear</button>
      </div>
      <div className="recent-row">
        {items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

export function Stars({ value = 0, size = 15 }) {
  const full = Math.round(value);
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= full ? 'star on' : 'star'}><IconStar size={size} filled={i <= full} /></span>
      ))}
    </span>
  );
}

// Whole-site auto-refresh for shop data (products/prices/stock/badges/
// ratings/settings): shared cache across pages, poll every 25s while the
// tab is visible, refresh immediately on focus/return. Background refresh
// never blanks the page — existing data stays until new data arrives, so
// scroll, search text and filters are preserved.
let shopCache = null;
let shopFetchedAt = 0;
let shopInflight = null;
const shopListeners = new Set();

function fetchShop(force = false) {
  if (shopInflight) return shopInflight;
  if (!force && Date.now() - shopFetchedAt < 8000) return Promise.resolve(shopCache);
  shopInflight = api('/api/shop')
    .then((d) => {
      shopCache = d;
      shopFetchedAt = Date.now();
      shopListeners.forEach((fn) => fn(d));
      return d;
    })
    .finally(() => { shopInflight = null; });
  return shopInflight;
}

export function useShop() {
  const [data, setData] = useState(shopCache);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setError('');
    fetchShop(true).then(setData).catch((e) => { if (!shopCache) setError(e.message); });
  }, []);
  useEffect(() => {
    const onData = (d) => setData(d);
    shopListeners.add(onData);
    fetchShop().then((d) => { if (d) setData(d); })
      .catch((e) => { if (!shopCache) setError(e.message); });
    const tick = () => {
      if (document.visibilityState === 'visible') fetchShop(true).catch(() => {});
    };
    const onVisible = () => { if (document.visibilityState === 'visible') tick(); };
    const timer = setInterval(tick, 25000);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', tick);
    return () => {
      shopListeners.delete(onData);
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', tick);
    };
  }, []);
  return { data, error, retry: load };
}

// Cart/checkout revalidation against fresh shop data: warn about price or
// stock changes without touching cart contents or typed form fields.
export function cartWarnings(items, products, settings) {
  if (!products) return [];
  const warnings = [];
  for (const i of items) {
    const p = products.find((x) => x.id === i.productId || x.slug === i.slug);
    if (!p) { warnings.push(`${i.name} is no longer available in the shop.`); continue; }
    const size = p.sizes.find((s) => s.ml === i.ml);
    if (!size) { warnings.push(`${i.name} ${i.ml}ml size is no longer available.`); continue; }
    const expected = size.price + (i.premiumBottle ? Math.max(0, Number(settings?.premiumBottleUpgrade ?? i.upgradePrice ?? 149) || 0) : 0);
    if (expected !== i.price) {
      warnings.push(`${i.name} ${i.ml}ml price changed: ${taka(i.price)} → ${taka(expected)}. Remove and re-add to use the new price.`);
    }
    if (i.premiumBottle && i.ml !== 10) {
      warnings.push(`${i.name} — premium atomizer bottle is only available with 10ml. Remove and re-add.`);
    }
    if (i.comboChoices?.length) {
      for (const c of i.comboChoices) {
        const cp = products.find((x) => x.slug === c.slug);
        if (!cp) warnings.push(`${c.name} in your Discovery Set is no longer available — remove the set and choose again.`);
        else if ((cp.stockMl ?? 0) < i.ml * i.qty) warnings.push(`${c.name} in your Discovery Set — only ${cp.stockMl ?? 0}ml stock left.`);
      }
    } else if ((p.stockMl ?? 0) < i.ml * i.qty) {
      warnings.push(`${i.name} ${i.ml}ml × ${i.qty} — only ${p.stockMl ?? 0}ml stock left.`);
    }
  }
  return warnings;
}

// Colour is mandatory for colour products (atomizer): a cart line saved
// before that rule (no colour) must choose one or be removed — never
// silently default. Returns the offending cart items.
export function missingColourItems(items, products) {
  if (!products) return [];
  return items.filter((i) => {
    if (String(i.color || '').trim()) return false;
    if (i.premiumBottle) return true; // premium bottle colour is mandatory
    const p = products.find((x) => x.id === i.productId || x.slug === i.slug);
    return p && Array.isArray(p.colors) && p.colors.some((c) => c?.name);
  });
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
