'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { api, ProductCard, taka, useCart, useShop, Stars } from '../../components';
import { IconCart, IconShield, IconPackage, IconCash, IconCheck, IconArrowLeft } from '../../icons';

export default function ProductClient({ slug }) {
  const { data, error } = useShop();
  const { add } = useCart();
  const router = useRouter();
  const [ml, setMl] = useState(5);
  const [imgIdx, setImgIdx] = useState(0);
  const touchX = useRef(null);
  const [reviews, setReviews] = useState(null);
  const seenRef = useRef(null);
  const product = data?.products.find((p) => p.slug === slug);
  if (product) seenRef.current = product;
  const wasVisible = !product && !!seenRef.current;
  const shown = product || seenRef.current;

  // Reviews refresh with the shop-data poll (rating count changes) + focus.
  const ratingCount = product?.ratingCount;
  useEffect(() => {
    let alive = true;
    const load = () => api(`/api/reviews?slug=${encodeURIComponent(slug)}`)
      .then((d) => { if (alive) setReviews(d); }).catch(() => {});
    load();
    const tick = () => { if (document.visibilityState === 'visible') load(); };
    const timer = setInterval(tick, 25000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [slug, ratingCount]);
  useEffect(() => { setImgIdx(0); }, [slug]);
  const size = shown?.sizes.find((s) => s.ml === ml) || shown?.sizes[0];
  const gallery = shown
    ? (Array.isArray(shown.images) && shown.images.length ? shown.images : [shown.image].filter(Boolean))
    : [];
  const curImg = gallery[Math.min(imgIdx, Math.max(gallery.length - 1, 0))];
  const isAtomizer = !!shown?.categories?.includes('Atomizer');
  const related = data?.products.filter((p) => p.brand === shown?.brand && p.slug !== slug).slice(0, 4) || [];

  if (error) return <div className="wrap section"><div className="error">{error}</div></div>;
  if (!data) return <div className="wrap section">Loading…</div>;
  if (!shown) return <div className="wrap section"><h2>Product not found</h2><p><Link href="/shop">Back to shop</Link></p></div>;

  const soldOut = wasVisible || (shown.stockMl ?? 0) < size.ml;
  const waText = encodeURIComponent(`Assalamu alaikum, I want to order ${shown.name} ${size.ml}ml (${taka(size.price)})`);
  return (
    <div className="wrap section fade-in">
      <p className="sub"><Link href="/shop"><IconArrowLeft size={13} /> Shop</Link> / {shown.brand}</p>
      <div className="product-layout">
        <div className="product-img">
          <div
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (touchX.current == null || gallery.length < 2) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              touchX.current = null;
              if (Math.abs(dx) > 40) {
                setImgIdx((i) => (i + (dx < 0 ? 1 : -1) + gallery.length) % gallery.length);
              }
            }}
          >
            <Image key={curImg} src={curImg} alt={shown.name} width={720} height={720} priority sizes="(max-width:760px) 100vw, 540px" />
          </div>
          {gallery.length > 1 && (
            <div className="gallery-thumbs" role="tablist" aria-label="Product photos">
              {gallery.map((src, i) => (
                <button key={src + i} type="button" role="tab" aria-selected={i === imgIdx}
                  aria-label={`Photo ${i + 1} of ${gallery.length}`}
                  className={`gallery-thumb ${i === imgIdx ? 'on' : ''}`}
                  onClick={() => setImgIdx(i)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <div className="brand">{shown.brand}</div>
          <h2 className="product-title">{shown.name}</h2>
          {reviews?.summary.count > 0 && (
            <p className="card-rating" style={{ fontSize: 15 }}>
              <Stars value={reviews.summary.avg} size={17} /> {reviews.summary.avg} · {reviews.summary.count} review{reviews.summary.count > 1 ? 's' : ''}
            </p>
          )}
          {wasVisible && (
            <div className="error" role="alert">This product is currently unavailable in the shop.</div>
          )}
          <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>{shown.description}</p>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 8 }}>{shown.categories.join(' · ')}</p>
          <label>{isAtomizer ? 'Size' : 'Decant size'}</label>
          <div className="sizes">
            {shown.sizes.map((s) => (
              <button key={s.ml} className={`size ${size.ml === s.ml ? 'on' : ''}`} style={{ padding: '9px 14px', fontSize: 14 }} onClick={() => setMl(s.ml)}>
                {s.ml}ml — {taka(s.price)}
              </button>
            ))}
          </div>
          <div className="price" style={{ fontSize: 26, margin: '14px 0' }}>{taka(size.price)} <small>/ {size.ml}ml</small></div>
          <p style={{ color: soldOut ? 'var(--red)' : '#6fce8b', fontSize: 14, marginBottom: 16 }}>
            {wasVisible ? 'Unavailable' : soldOut ? 'Sold out' : 'In stock'} · Cash on Delivery · Dhaka ৳70 / Outside ৳130
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn" disabled={soldOut} onClick={() => { add(shown, size); router.push('/cart'); }}>Add to Cart</button>
            <a className="btn ghost" href={`https://wa.me/8801610844204?text=${waText}`} target="_blank" rel="noreferrer">Order on WhatsApp</a>
          </div>
          <div className="trust-row" style={{ marginTop: 22 }}>
            <span><IconShield /> 100% Original</span><span><IconPackage size={16} /> {isAtomizer ? 'Refillable spray bottle' : 'Sealed atomizer'}</span><span><IconCash /> COD nationwide</span>
          </div>
        </div>
      </div>
      <div className="sticky-atc">
        <span className="sticky-atc-price">{taka(size.price)} <small>/ {size.ml}ml</small></span>
        <button className="btn" disabled={soldOut} onClick={() => { add(shown, size); router.push('/cart'); }}>
          {soldOut ? 'Sold Out' : <><IconCart size={17} /> Add to Cart</>}
        </button>
      </div>
      <section className="section">
        <h2>Customer Reviews</h2>
        {reviews === null && <p className="sub">Loading reviews…</p>}
        {reviews?.summary.count === 0 && (
          <p className="sub">No reviews yet. Ordered this? Review it from My Profile → My Orders.</p>
        )}
        {reviews?.reviews.map((r) => (
          <div className="panel review-card" key={r.id}>
            <div className="review-admin-head">
              <span><Stars value={r.rating} /> <b>{r.rating}/5</b></span>
              <small style={{ color: 'var(--muted)' }}>{new Date(r.createdAt).toLocaleDateString()}</small>
            </div>
            <p style={{ margin: '10px 0', lineHeight: 1.6 }}>{r.text}</p>
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>
              {r.name}{r.username ? ` (@${r.username})` : ''} · <span className="verified-badge"><IconCheck size={12} /> Verified buyer</span>
            </p>
          </div>
        ))}
      </section>
      {related.length > 0 && (
        <section className="section">
          <h2>More from {shown.brand}</h2>
          <div className="grid" style={{ marginTop: 16 }}>{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
