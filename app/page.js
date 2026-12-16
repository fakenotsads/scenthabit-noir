'use client';
import Link from 'next/link';
import Image from 'next/image';
import { ProductCard, ShopError, SkeletonGrid, useShop } from './components';
import { IconMars, IconVenus, IconDiamond, IconStar, IconShield, IconCash, IconPackage, IconTruck, IconArrowRight, IconAtomizer } from './icons';

const CATEGORIES = [
  { label: 'For Him', cat: 'For Men', Icon: IconMars },
  { label: 'For Her', cat: 'For Women', Icon: IconVenus },
  { label: 'Unisex', cat: 'Unisex', Icon: IconDiamond },
  { label: 'Best Sellers', cat: 'Best Sellers', Icon: () => <IconStar size={22} filled /> },
  { label: 'Atomizer', cat: 'Atomizer', Icon: IconAtomizer, unit: 'product' },
];
const BRANDS = ['Rasasi', 'Armaf', 'Khadlaj', 'Lattafa', 'French Avenue'];

export default function Home() {
  const { data, error, retry } = useShop();
  const products = data?.products || [];
  const best = products.filter((p) => p.categories.includes('Best Sellers')).slice(0, 8);
  const fresh = products.filter((p) => p.categories.includes('New Arrivals')).slice(0, 8);
  const count = (cat) => products.filter((p) => p.categories.includes(cat)).length;
  const cheapest = products.length ? Math.min(...products.flatMap((p) => p.sizes.map((s) => s.price))) : 180;
  const brands = data ? [...new Set(products.map((p) => p.brand))] : BRANDS;
  // Atomizer is a bottle, not a perfume: keep hero brand line + count honest.
  const perfumeBrands = brands.filter((b) => b !== 'ScentHabit');
  const perfumeCount = products.filter((p) => !p.categories.includes('Atomizer')).length;
  const categories = data
    ? CATEGORIES.filter((c) => count(c.cat) > 0)
    : CATEGORIES.filter((c) => c.cat !== 'For Women');
  const brandCount = (b) => products.filter((p) => p.brand === b).length;
  return (
    <>
      <section className="hero">
        <Image src="/products/khadlaj-island-dreams.jpg" alt="" fill priority
          sizes="100vw" className="hero-bg" aria-hidden="true" />
        <div className="wrap hero-in">
          <div className="hero-text fade-in">
            <div className="hero-eyebrow">SCENTHABIT · BANGLADESH</div>
            <h1>Original Perfumes,<br /><span>Decants from ৳{cheapest}</span></h1>
            <p>{perfumeBrands.join(', ')} — hand-poured decants in 3/5/10/15/30ml. Cash on Delivery anywhere in Bangladesh.</p>
            <div className="hero-cta">
              <Link href="/shop" className="btn">Shop All Perfumes</Link>
              <a className="btn ghost" href="https://wa.me/8801610844204" target="_blank" rel="noreferrer">Order on WhatsApp</a>
            </div>
            <div className="hero-stats">
              <span><b>{perfumeCount || 6}</b> perfumes</span>
              <span><b>৳{cheapest}</b> from</span>
              <span><b>COD</b> nationwide</span>
            </div>
          </div>
        </div>
      </section>
      <Link href="/shop" className="deal-strip">
        <span className="wrap deal-in">
          <b>Bundle Deal:</b> Buy 2 small decants (3/5ml) get <span className="deal-pct">5% OFF</span> · Buy 3 or more get <span className="deal-pct">10% OFF</span> — auto-applied in cart
          {(data?.settings?.freeOver ?? 1500) > 0 && (
            <span className="deal-free">FREE delivery on orders over ৳{(data?.settings?.freeOver ?? 1500).toLocaleString('en-IN')}</span>
          )}
        </span>
      </Link>
      <div className="trust-strip">
        <div className="wrap trust-in">
          <span><IconShield /> 100% Original Perfumes</span>
          <span><IconCash /> Cash on Delivery</span>
          <span><IconPackage size={16} /> Sealed Atomizer</span>
          <span><IconTruck /> Dhaka ৳70 · Outside ৳130 · FREE over ৳{(data?.settings?.freeOver ?? 1500).toLocaleString('en-IN')}</span>
        </div>
      </div>
      <div className="wrap">
        <ShopError error={error} onRetry={retry} />
        <section className="section fade-in">
          <h2>Shop by Category</h2>
          <p className="sub">Find your signature scent.</p>
          <div className="cat-grid">
            {categories.map((c) => (
              <Link key={c.cat} href={`/shop?cat=${encodeURIComponent(c.cat)}`} className="cat-tile">
                <i aria-hidden="true"><c.Icon /></i>
                <b>{c.label}</b>
                <span>{data ? `${count(c.cat)} ${c.unit || 'perfume'}${count(c.cat) === 1 ? '' : 's'}` : 'Perfume decants'} <IconArrowRight size={13} /></span>
              </Link>
            ))}
          </div>
        </section>
        <section className="section section-tight">
          <h2>Shop by Brand</h2>
          <div className="chips">
            {brands.map((b) => (
              <Link key={b} className="chip" href={`/shop?brand=${encodeURIComponent(b)}`}>
                {b}{data ? ` (${brandCount(b)})` : ''}
              </Link>
            ))}
          </div>
        </section>
        <section className="section">
          <h2>Bestselling Products</h2>
          <p className="sub">Most loved decants, 5ml default size.</p>
          {data ? <div className="grid">{best.map((p) => <ProductCard key={p.id} product={p} />)}</div> : <SkeletonGrid />}
        </section>
        <section className="section">
          <h2>New Arrivals</h2>
          <p className="sub">Fresh additions to the collection.</p>
          {data ? (
            <>
              <div className="grid">{fresh.map((p) => <ProductCard key={p.id} product={p} />)}</div>
              <p style={{ textAlign: 'center', marginTop: 26 }}>
                <Link href="/shop" className="btn ghost">View All {products.length} Products</Link>
              </p>
            </>
          ) : <SkeletonGrid />}
        </section>
        <section className="section panel how-panel">
          <h2>How ordering works</h2>
          <ol className="how-steps">
            <li><span className="how-num">1</span><p>Pick your perfume &amp; size</p></li>
            <li><span className="how-num">2</span><p>Register/login (phone or username)</p></li>
            <li><span className="how-num">3</span><p>Checkout with Cash on Delivery (Dhaka ৳70 / outside ৳130, FREE delivery on orders over ৳{(data?.settings?.freeOver ?? 1500).toLocaleString('en-IN')})</p></li>
            <li><span className="how-num">4</span><p>Track your order anytime</p></li>
          </ol>
        </section>
      </div>
    </>
  );
}
