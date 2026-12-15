'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ProductCard, taka, useCart, useShop } from '../../components';

export default function ProductClient({ slug }) {
  const { data, error } = useShop();
  const { add } = useCart();
  const router = useRouter();
  const [ml, setMl] = useState(5);
  const product = data?.products.find((p) => p.slug === slug);
  const size = product?.sizes.find((s) => s.ml === ml) || product?.sizes[0];
  const related = data?.products.filter((p) => p.brand === product?.brand && p.slug !== slug).slice(0, 4) || [];

  if (error) return <div className="wrap section"><div className="error">{error}</div></div>;
  if (!data) return <div className="wrap section">Loading…</div>;
  if (!product) return <div className="wrap section"><h2>Product not found</h2><p><Link href="/shop">Back to shop</Link></p></div>;

  const soldOut = (product.stockMl ?? 0) < size.ml;
  const waText = encodeURIComponent(`Assalamu alaikum, I want to order ${product.name} ${size.ml}ml (${taka(size.price)})`);
  return (
    <div className="wrap section fade-in">
      <p className="sub"><Link href="/shop">← Shop</Link> / {product.brand}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 28 }}>
        <div className="product-img">
          <Image src={product.image} alt={product.name} width={720} height={720} priority sizes="(max-width:760px) 100vw, 540px" />
        </div>
        <div>
          <div className="brand">{product.brand}</div>
          <h2 style={{ fontSize: 32, margin: '8px 0' }}>{product.name}</h2>
          <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>{product.description}</p>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 8 }}>{product.categories.join(' · ')}</p>
          <label>Decant size</label>
          <div className="sizes">
            {product.sizes.map((s) => (
              <button key={s.ml} className={`size ${size.ml === s.ml ? 'on' : ''}`} style={{ padding: '9px 14px', fontSize: 14 }} onClick={() => setMl(s.ml)}>
                {s.ml}ml — {taka(s.price)}
              </button>
            ))}
          </div>
          <div className="price" style={{ fontSize: 26, margin: '14px 0' }}>{taka(size.price)} <small>/ {size.ml}ml</small></div>
          <p style={{ color: soldOut ? 'var(--red)' : '#6fce8b', fontSize: 14, marginBottom: 16 }}>
            {soldOut ? 'Sold out' : 'In stock'} · Cash on Delivery · Dhaka ৳70 / Outside ৳130
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn" disabled={soldOut} onClick={() => { add(product, size); router.push('/cart'); }}>Add to Cart</button>
            <a className="btn ghost" href={`https://wa.me/8801610844204?text=${waText}`} target="_blank" rel="noreferrer">Order on WhatsApp</a>
          </div>
          <div className="trust-row" style={{ marginTop: 22 }}>
            <span>✓ 100% Original</span><span>✓ Sealed atomizer</span><span>✓ COD nationwide</span>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <h2>More from {product.brand}</h2>
          <div className="grid" style={{ marginTop: 16 }}>{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
