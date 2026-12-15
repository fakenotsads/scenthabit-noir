'use client';
import Link from 'next/link';
import Image from 'next/image';
import { ProductCard, useShop } from './components';

const CATEGORIES = [
  { label: 'For Him', cat: 'For Men', img: '/products/armaf-club-de-nuit-intense-man-edt.jpg' },
  { label: 'For Her', cat: 'For Women', img: '/products/lattafa-yara-eau-de-parfum.jpg' },
  { label: 'Unisex', cat: 'Unisex', img: '/products/lattafa-khamrah-eau-de-parfum.jpeg' },
  { label: 'Best Sellers', cat: 'Best Sellers', img: '/products/afnan-9pm-eau-de-parfum.jpg' },
];

export default function Home() {
  const { data, error } = useShop();
  const products = data?.products || [];
  const best = products.filter((p) => p.categories.includes('Best Sellers')).slice(0, 8);
  const fresh = products.filter((p) => p.categories.includes('New Arrivals')).slice(0, 8);
  const brands = [...new Set(products.map((p) => p.brand))];
  const count = (cat) => products.filter((p) => p.categories.includes(cat)).length;
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text fade-in">
            <div className="hero-eyebrow">SCENTHABIT NOIR · BANGLADESH</div>
            <h1>Original Perfumes,<br /><span>Decants from ৳90</span></h1>
            <p>Lattafa, Armaf, Afnan &amp; Rasasi — hand-poured decants in 3/5/10/15/30ml. Cash on Delivery anywhere in Bangladesh.</p>
            <div className="hero-cta">
              <Link href="/shop" className="btn">Shop All Perfumes</Link>
              <a className="btn ghost" href="https://wa.me/8801610844204" target="_blank" rel="noreferrer">Order on WhatsApp</a>
            </div>
            <div className="hero-stats">
              <span><b>{products.length || 58}</b> perfumes</span>
              <span><b>৳90</b> from</span>
              <span><b>COD</b> nationwide</span>
            </div>
          </div>
          <div className="hero-media" aria-hidden="true">
            <Image src="/products/lattafa-khamrah-eau-de-parfum.jpeg" alt="" width={520} height={520} priority sizes="(max-width:760px) 70vw, 420px" />
            <Image src="/products/afnan-9pm-eau-de-parfum.jpg" alt="" width={320} height={320} priority sizes="(max-width:760px) 40vw, 240px" className="hero-media-small" />
          </div>
        </div>
      </section>
      <div className="trust-strip">
        <div className="wrap trust-in">
          <span>✓ 100% Original Perfumes</span>
          <span>✓ Cash on Delivery</span>
          <span>✓ Sealed Atomizer</span>
          <span>✓ Dhaka ৳70 · Outside ৳130</span>
        </div>
      </div>
      <div className="wrap">
        {error && <div className="error">{error}</div>}
        {!data && !error && <p style={{ padding: 30, textAlign: 'center' }}>Loading…</p>}
        {data && (
          <>
            <section className="section fade-in">
              <h2>Shop by Category</h2>
              <p className="sub">Find your signature scent.</p>
              <div className="cat-grid">
                {CATEGORIES.map((c) => (
                  <Link key={c.cat} href={`/shop?cat=${encodeURIComponent(c.cat)}`} className="cat-tile">
                    <Image src={c.img} alt={c.label} width={480} height={360} loading="lazy" sizes="(max-width:760px) 50vw, 280px" />
                    <span className="cat-label">{c.label}<small>{count(c.cat)} perfumes</small></span>
                  </Link>
                ))}
              </div>
            </section>
            <section className="section">
              <h2>Shop by Brand</h2>
              <div className="chips">
                {brands.map((b) => (
                  <Link key={b} className="chip" href={`/shop?brand=${encodeURIComponent(b)}`}>
                    {b} ({products.filter((p) => p.brand === b).length})
                  </Link>
                ))}
              </div>
            </section>
            <section className="section">
              <h2>Bestselling Products</h2>
              <p className="sub">Most loved decants, 5ml default size.</p>
              <div className="grid">{best.map((p) => <ProductCard key={p.id} product={p} />)}</div>
            </section>
            <section className="section">
              <h2>New Arrivals</h2>
              <p className="sub">Fresh additions to the collection.</p>
              <div className="grid">{fresh.map((p) => <ProductCard key={p.id} product={p} />)}</div>
              <p style={{ textAlign: 'center', marginTop: 26 }}>
                <Link href="/shop" className="btn ghost">View All {products.length} Products</Link>
              </p>
            </section>
            <section className="section panel">
              <h2>How ordering works</h2>
              <p className="sub" style={{ marginBottom: 0, lineHeight: 1.8 }}>
                1. Pick your perfume &amp; size → 2. Register/login (phone or username) → 3. Checkout with Cash on Delivery
                (Dhaka ৳70 / outside ৳130, free over ৳3,000) → 4. Track your order anytime.
              </p>
            </section>
          </>
        )}
      </div>
    </>
  );
}
