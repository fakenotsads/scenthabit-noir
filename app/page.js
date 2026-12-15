'use client';
import Link from 'next/link';
import { ProductCard, useShop } from './components';

export default function Home() {
  const { data, error } = useShop();
  const products = data?.products || [];
  const best = products.filter((p) => p.categories.includes('Best Sellers')).slice(0, 8);
  const fresh = products.filter((p) => p.categories.includes('New Arrivals')).slice(0, 8);
  const brands = [...new Set(products.map((p) => p.brand))];
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>Original Perfumes,<br /><span>Decants from ৳90</span></h1>
          <p>Lattafa, Armaf, Afnan &amp; Rasasi — hand-poured decants in 3/5/10/15/30ml. Cash on Delivery anywhere in Bangladesh.</p>
          <Link href="/shop" className="btn">Shop All Perfumes</Link>{' '}
          <a className="btn ghost" href="https://wa.me/8801610844204" target="_blank" rel="noreferrer">Order on WhatsApp</a>
        </div>
      </section>
      <div className="wrap">
        {error && <div className="error">{error}</div>}
        {!data && !error && <p style={{ padding: 30, textAlign: 'center' }}>Loading…</p>}
        {data && (
          <>
            <section className="section">
              <h2>Shop by Brand</h2>
              <div className="chips">
                {brands.map((b) => (
                  <Link key={b} className="chip" href={`/shop?brand=${encodeURIComponent(b)}`}>
                    {b} ({products.filter((p) => p.brand === b).length})
                  </Link>
                ))}
                <Link className="chip" href="/shop?cat=For Men">For Him</Link>
                <Link className="chip" href="/shop?cat=For Women">For Her</Link>
                <Link className="chip" href="/shop?cat=Unisex">Unisex</Link>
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
