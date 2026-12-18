'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { api, ProductCard, taka, useCart, useShop, Stars, brandTitle, recordRecentlyViewed } from '../../components';
import { IconCart, IconShield, IconPackage, IconCash, IconCheck, IconArrowLeft } from '../../icons';

export default function ProductClient({ slug }) {
  const { data, error } = useShop();
  const { add } = useCart();
  const router = useRouter();
  const [ml, setMl] = useState(5);
  const [imgIdx, setImgIdx] = useState(0);
  const [colorName, setColorName] = useState('');
  const [bottle, setBottle] = useState('standard'); // 'standard' | 'premium'
  const [colorError, setColorError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const colourRef = useRef(null);
  const touchX = useRef(null);
  const [reviews, setReviews] = useState(null);
  const [comboPicks, setComboPicks] = useState([]); // Discovery Set: chosen perfume slugs
  const seenRef = useRef(null);
  const product = data?.products.find((p) => p.slug === slug);
  if (product) seenRef.current = product;
  const wasVisible = !product && !!seenRef.current;
  const shown = product || seenRef.current;

  // Recently viewed: record once the product actually resolves.
  const productSlug = product?.slug;
  useEffect(() => { if (productSlug) recordRecentlyViewed(productSlug); }, [productSlug]);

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
  useEffect(() => {
    setImgIdx(0); setColorName(''); setColorError(false); setBottle('standard'); setComboPicks([]);
    if (slug === 'discovery-set') setMl(3); // combo starts at the 5 x 3ml set
  }, [slug]);
  const size = shown?.sizes.find((s) => s.ml === ml) || shown?.sizes[0];
  const gallery = shown
    ? (Array.isArray(shown.images) && shown.images.length ? shown.images : [shown.image].filter(Boolean))
    : [];
  const curImg = gallery[Math.min(imgIdx, Math.max(gallery.length - 1, 0))];
  const isAtomizer = !!shown?.categories?.includes('Atomizer');
  // Premium atomizer upgrade (perfumes only, Sad 2026-12-16): buy the
  // 10ml decant inside the ৳180 premium bottle for +upgradePrice.
  const atomizerProduct = data?.products.find((x) => x.categories?.includes('Atomizer'));
  const upgradePrice = Math.max(0, Number(data?.settings?.premiumBottleUpgrade ?? 149) || 0);
  const bottleAlonePrice = atomizerProduct?.sizes?.[0]?.price ?? 180;
  const premium = !isAtomizer && bottle === 'premium' && !!atomizerProduct;
  const totalPrice = size ? size.price + (premium ? upgradePrice : 0) : 0;
  // Colour selector (atomizer): colour is MANDATORY — nothing is selected
  // by default (the black gallery photo showing first does not count).
  // Synced both ways with the gallery once the customer taps: pick a
  // colour tile, its photo shows; tap/swipe to a colour's photo, that
  // colour becomes selected.
  const ownColors = Array.isArray(shown?.colors) ? shown.colors.filter((c) => c?.name) : [];
  const premiumColors = Array.isArray(atomizerProduct?.colors) ? atomizerProduct.colors.filter((c) => c?.name) : [];
  // Colour list in play: atomizer's own, or the premium bottle's when the
  // upgrade is chosen on a perfume. Standard perfume = no colour at all.
  const colors = isAtomizer ? ownColors : premium ? premiumColors : [];
  const selectedColor = colors.find((c) => c.name === colorName) || null;
  const pickColor = (c) => {
    setColorName(c.name);
    setColorError(false);
    const i = gallery.indexOf(c.image);
    if (i >= 0) setImgIdx(i);
  };
  const pickImage = (i) => {
    setImgIdx(i);
    const c = colors.find((x) => x.image === gallery[i]);
    if (c) { setColorName(c.name); setColorError(false); }
  };
  // Gate for Add to Cart / sticky bar / WhatsApp: without a colour, scroll
  // to the selector, shake/highlight it and show the message instead.
  const requireColor = () => {
    if (!colors.length || selectedColor) return true;
    setColorError(true);
    setShakeKey((k) => k + 1);
    colourRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  };
  const related = data?.products.filter((p) => p.brand === shown?.brand && p.slug !== slug).slice(0, 4) || [];

  if (error) return <div className="wrap section"><div className="error">{error}</div></div>;
  if (!data) return <div className="wrap section">Loading…</div>;
  if (!shown) return <div className="wrap section"><h2>Product not found</h2><p><Link href="/shop">Back to shop</Link></p></div>;

  const premiumSoldOut = premium && (atomizerProduct.stockMl ?? 0) < 10;
  const soldOut = wasVisible || (shown.stockMl ?? 0) < size.ml || premiumSoldOut;
  // Bullet-list item line, same format as the admin confirm message.
  const waText = encodeURIComponent([
    'Assalamu alaikum, I want to order:',
    `- ${brandTitle(shown.brand, shown.name)} — ${size.ml}ml × 1 — ${taka(totalPrice)}${premium && selectedColor ? ` · Premium Atomizer Bottle — Colour: ${selectedColor.name} (+${taka(upgradePrice)})` : selectedColor ? ` · Colour: ${selectedColor.name}` : ''}`,
  ].join('\n'));
  const addToCart = () => {
    if (!requireColor()) return;
    add(shown, size, selectedColor, premium ? { premiumBottle: true, upgradePrice } : {});
    router.push('/cart');
  };
  const colourBlock = colors.length > 0 && (
    <div ref={colourRef} className={`colour-block ${colorError ? 'attention' : ''}`}>
      <label>Choose colour *: {selectedColor
        ? <b style={{ color: 'var(--gold2)' }}>{selectedColor.name}</b>
        : <span style={{ color: 'var(--muted)' }}>Please choose a colour</span>}
      </label>
      <div key={shakeKey} className="colour-grid" role="radiogroup" aria-label="Choose colour (required)"
        aria-invalid={colorError || undefined} aria-describedby={colorError ? 'colour-error' : undefined}>
        {colors.map((c) => (
          <button key={c.name} type="button" role="radio"
            aria-checked={selectedColor?.name === c.name}
            className={`colour-tile ${selectedColor?.name === c.name ? 'on' : ''}`}
            onClick={() => pickColor(c)}>
            {c.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.image} alt="" loading="lazy" />
            )}
            <span className="colour-name">{c.name}</span>
            {selectedColor?.name === c.name && <span className="colour-selected">Selected</span>}
          </button>
        ))}
      </div>
      {colorError && (
        <p className="colour-error" id="colour-error" role="alert">
          Please choose a colour
        </p>
      )}
    </div>
  );
  // Discovery Set combo: choose any 5 perfumes, one set size (3ml/5ml
  // each), fixed set price. Picks ride on the cart line and are
  // re-validated in the order API.
  if (shown.combo) {
    const choices = (data?.products || []).filter((p) => !p.combo && !p.categories?.includes('Atomizer'));
    const picked = choices.filter((p) => comboPicks.includes(p.slug));
    const separateValue = picked.reduce((sum, p) => sum + (p.sizes.find((s) => s.ml === size.ml)?.price || 0), 0);
    const togglePick = (p) => setComboPicks((cur) => (cur.includes(p.slug)
      ? cur.filter((s) => s !== p.slug)
      : cur.length >= 5 ? cur : [...cur, p.slug]));
    const comboReady = comboPicks.length === 5 && !soldOut;
    const addCombo = () => {
      if (!comboReady) return;
      add(shown, size, null, { comboChoices: picked });
      router.push('/cart');
    };
    const comboWa = encodeURIComponent([
      `Assalamu alaikum, I want to order the Discovery Set (5 × ${size.ml}ml — ${taka(size.price)}):`,
      ...picked.map((p) => `- ${brandTitle(p.brand, p.name)} — ${size.ml}ml`),
    ].join('\n'));
    return (
      <div className="wrap section fade-in">
        <p className="sub"><Link href="/shop"><IconArrowLeft size={13} /> Shop</Link> / Combo Deal</p>
        <div className="product-layout">
          <div className="product-img">
            <Image src={shown.image} alt={shown.name} width={720} height={720} priority sizes="(max-width:760px) 100vw, 540px" />
          </div>
          <div>
            <div className="brand">ScentHabit · Combo Deal</div>
            <h2 className="product-title">Discovery Set — Choose Any 5</h2>
            <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>{shown.description}</p>
            <label className="size-select-label">Set size</label>
            <div className="size-list" role="radiogroup" aria-label="Select set size">
              {shown.sizes.map((s) => (
                <button key={s.ml} type="button" role="radio" aria-checked={size.ml === s.ml}
                  className={`size-row ${size.ml === s.ml ? 'on' : ''}`}
                  onClick={() => setMl(s.ml)}>
                  <span className="size-radio" aria-hidden="true" />
                  <span className="size-row-main">
                    <span className="size-row-title">5 × {s.ml}ml decants</span>
                    <span className="size-row-stock in">Choose any 5 perfumes below</span>
                  </span>
                  <span className="size-row-price">{taka(s.price)}</span>
                </button>
              ))}
            </div>
            <label className="size-select-label">
              Choose your 5 perfumes — <span className="combo-counter">{comboPicks.length}/5 selected</span>
            </label>
            <div className="combo-grid" role="group" aria-label="Choose 5 perfumes">
              {choices.map((p) => {
                const on = comboPicks.includes(p.slug);
                const pPrice = p.sizes.find((s) => s.ml === size.ml)?.price;
                const out = (p.stockMl ?? 0) < size.ml;
                return (
                  <button key={p.id} type="button" aria-pressed={on} disabled={out}
                    className={`combo-tile ${on ? 'on' : ''}`} onClick={() => togglePick(p)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" loading="lazy" />
                    <span className="combo-tile-brand">{p.brand}</span>
                    <span className="combo-tile-name">{p.name}</span>
                    <span className="combo-tile-price">{pPrice ? `${size.ml}ml ${taka(pPrice)}` : ''}</span>
                    <span className="combo-tile-state">{out ? 'Stock Out' : on ? 'Selected ✓' : 'Tap to add'}</span>
                  </button>
                );
              })}
            </div>
            {picked.length > 0 && (
              <p className="combo-choices">
                Your set: <b style={{ color: 'var(--text)' }}>{picked.map((p) => p.name).join(' · ')}</b>
                {comboPicks.length === 5 && separateValue > size.price && (
                  <> — separate value {taka(separateValue)}, <b style={{ color: '#7ee2a8' }}>you save {taka(separateValue - size.price)}</b></>
                )}
              </p>
            )}
            <div className="price" style={{ fontSize: 26, margin: '14px 0' }}>
              {taka(size.price)} <small>/ set of 5 × {size.ml}ml</small>
            </div>
            <p style={{ color: '#6fce8b', fontSize: 14, marginBottom: 16 }}>
              In stock · Cash on Delivery · Delivery: Dhaka ৳70 / Outside Dhaka ৳130
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn" disabled={!comboReady} onClick={addCombo}>
                {comboPicks.length === 5 ? 'Add Set to Cart' : `Choose ${5 - comboPicks.length} more`}
              </button>
              {comboPicks.length === 5 ? (
                <a className="btn ghost" href={`https://wa.me/8801610844204?text=${comboWa}`} target="_blank" rel="noreferrer">Order on WhatsApp</a>
              ) : (
                <button type="button" className="btn ghost" disabled>Order on WhatsApp</button>
              )}
            </div>
            <div className="trust-row" style={{ marginTop: 22 }}>
              <span><IconShield /> 100% Original</span><span><IconPackage size={16} /> Sealed atomizers</span><span><IconCash /> COD nationwide</span>
            </div>
          </div>
        </div>
        <div className="sticky-atc">
          <span className="sticky-atc-price">{taka(size.price)} <small>/ 5 × {size.ml}ml · {comboPicks.length}/5 chosen</small></span>
          <button className="btn" disabled={!comboReady} onClick={addCombo}>
            {comboPicks.length === 5 ? <><IconCart size={17} /> Add Set to Cart</> : `Choose ${5 - comboPicks.length} more`}
          </button>
        </div>
      </div>
    );
  }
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
                pickImage((imgIdx + (dx < 0 ? 1 : -1) + gallery.length) % gallery.length);
              }
            }}
          >
            <Image key={curImg} src={curImg} alt={shown.name} width={720} height={720} priority sizes="(max-width:760px) 100vw, 540px" />
          </div>
          {gallery.length > 1 && (
            <div className="gallery-thumbs" role="tablist" aria-label="Product photos">
              {gallery.map((src, i) => (
                <button key={src + i} type="button" role="tab" aria-selected={i === imgIdx}
                  aria-label={colors.find((c) => c.image === src)?.name || `Photo ${i + 1} of ${gallery.length}`}
                  className={`gallery-thumb ${i === imgIdx ? 'on' : ''}`}
                  onClick={() => pickImage(i)}>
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
          {isAtomizer && colourBlock}
          <label className="size-select-label">Select size</label>
          <div className="size-list" role="radiogroup" aria-label="Select size">
            {shown.sizes.map((s) => {
              const inStock = !wasVisible && (shown.stockMl ?? 0) >= s.ml;
              const sprays = { 3: '45+', 5: '75+', 10: '150+', 15: '225+', 30: '450+' }[s.ml];
              return (
                <button key={s.ml} type="button" role="radio" aria-checked={size.ml === s.ml}
                  disabled={!inStock}
                  className={`size-row ${size.ml === s.ml ? 'on' : ''} ${inStock ? '' : 'out'}`}
                  onClick={() => { setMl(s.ml); if (s.ml !== 10) setBottle('standard'); }}>
                  <span className="size-radio" aria-hidden="true" />
                  <span className="size-row-main">
                    <span className="size-row-title">{s.ml}ml{isAtomizer ? ' · Refillable bottle' : sprays ? ` · ~${sprays} Sprays` : ''}</span>
                    <span className={`size-row-stock ${inStock ? 'in' : 'out'}`}>{inStock ? 'In Stock' : 'Stock Out'}</span>
                  </span>
                  <span className="size-row-price">{taka(s.price)}</span>
                </button>
              );
            })}
          </div>
          {!isAtomizer && atomizerProduct && (
            <>
              <label>Bottle</label>
              <div className="bottle-grid" role="radiogroup" aria-label="Choose bottle">
                <button type="button" role="radio" aria-checked={!premium}
                  className={`bottle-card ${!premium ? 'on' : ''}`}
                  onClick={() => setBottle('standard')}>
                  <b>Standard Decant Bottle</b>
                  <span className="bottle-price">Included</span>
                  <small>Sealed decant bottle, free with your perfume</small>
                </button>
                <button type="button" role="radio" aria-checked={premium}
                  className={`bottle-card ${premium ? 'on' : ''}`}
                  onClick={() => { setMl(10); setBottle('premium'); }}>
                  <b>Premium Atomizer Bottle</b>
                  <span className="bottle-price">+{taka(upgradePrice)}</span>
                  <small>
                    Your 10ml perfume inside the premium bottle.
                    Bottle alone {taka(bottleAlonePrice)}
                    {bottleAlonePrice > upgradePrice ? ` — save ${taka(bottleAlonePrice - upgradePrice)} with perfume` : ''}.
                    {size.ml !== 10 ? ' Available with 10ml — tap to switch.' : ''}
                  </small>
                </button>
              </div>
              {premium && colourBlock}
            </>
          )}
          <div className="price" style={{ fontSize: 26, margin: '14px 0' }}>{taka(totalPrice)} <small>/ {size.ml}ml{premium ? ` (incl. premium bottle +${taka(upgradePrice)})` : ''}</small></div>
          {!isAtomizer && (
            <p className="deal-hint" style={{ margin: '0 0 14px' }}>
              Bundle deal: Buy 2 small decants (3/5ml) get 5% OFF, buy 3 or more get 10% OFF — auto-applied in cart.
            </p>
          )}
          <p style={{ color: soldOut ? 'var(--red)' : '#6fce8b', fontSize: 14, marginBottom: 16 }}>
            {wasVisible ? 'Unavailable' : soldOut ? 'Sold out' : 'In stock'} · Cash on Delivery · Delivery: Dhaka ৳70 / Outside Dhaka ৳130
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn" disabled={soldOut} onClick={addToCart}>
              Add to Cart{selectedColor ? ` — ${selectedColor.name}` : ''}
            </button>
            {colors.length > 0 && !selectedColor ? (
              <button type="button" className="btn ghost" onClick={requireColor}>Order on WhatsApp</button>
            ) : (
              <a className="btn ghost" href={`https://wa.me/8801610844204?text=${waText}`} target="_blank" rel="noreferrer">Order on WhatsApp</a>
            )}
          </div>
          <div className="trust-row" style={{ marginTop: 22 }}>
            <span><IconShield /> 100% Original</span><span><IconPackage size={16} /> {isAtomizer ? 'Refillable spray bottle' : 'Sealed atomizer'}</span><span><IconCash /> COD nationwide</span>
          </div>
        </div>
      </div>
      <div className="sticky-atc">
        <span className="sticky-atc-price">{taka(totalPrice)} <small>/ {size.ml}ml{premium ? ' · Premium bottle' : ''}{selectedColor ? ` · ${selectedColor.name}` : ''}</small></span>
        <button className="btn" disabled={soldOut} onClick={addToCart}>
          {soldOut ? 'Sold Out' : <><IconCart size={17} /> Add to Cart{selectedColor ? ` — ${selectedColor.name}` : ''}</>}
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
            {r.photo && (
              // Customer-uploaded review photo (compressed data URL).
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.photo} alt={`Customer photo of ${r.productName || 'the perfume'}`} className="review-photo" loading="lazy" />
            )}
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
