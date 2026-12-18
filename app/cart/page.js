'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { api, taka, useCart, useShop, cartWarnings, missingColourItems, ProductCard } from '../components';
import { IconAlert, IconCash, IconShield, IconAtomizer, IconCart, IconCheck, IconArrowRight } from '../icons';
import { bundleFor } from '../../lib/bundle';

const keyFor = (productId, ml, premium, colorName) =>
  `${productId}-${ml}${premium ? '-premium' : ''}${colorName ? `-${colorName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : ''}`;

export default function Cart() {
  const { items, add, setQty, clear, replace, count, subtotal, user } = useCart();
  const { data } = useShop();
  const products = data?.products || [];
  const settings = data?.settings || {};
  const bundle = bundleFor(items);
  const noColour = missingColourItems(items, data?.products);

  const [toast, setToast] = useState(null); // {msg, undo}
  const toastTimer = useRef(null);
  const showToast = (msg, undo) => {
    clearTimeout(toastTimer.current);
    setToast({ msg, undo });
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const [confirmClear, setConfirmClear] = useState(false);

  // Coupon applied in cart (carries to checkout via localStorage).
  // Bundle and coupon never stack — the bigger discount applies.
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null); // {code, percent}
  const [couponError, setCouponError] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);
  useEffect(() => {
    let saved = '';
    try { saved = localStorage.getItem('noir_coupon') || ''; } catch { /* ignore */ }
    if (!saved) return;
    api('/api/coupon', { code: saved })
      .then((d) => { setCoupon(d); setCouponInput(d.code); })
      .catch(() => { try { localStorage.removeItem('noir_coupon'); } catch { /* ignore */ } });
  }, []);
  const applyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) return;
    setCouponBusy(true); setCouponError('');
    try {
      const d = await api('/api/coupon', { code });
      setCoupon(d);
      try { localStorage.setItem('noir_coupon', d.code); } catch { /* ignore */ }
    } catch (e) {
      setCoupon(null);
      setCouponError(e.message);
    }
    setCouponBusy(false);
  };
  const removeCoupon = () => {
    setCoupon(null); setCouponInput(''); setCouponError('');
    try { localStorage.removeItem('noir_coupon'); } catch { /* ignore */ }
  };
  const couponDiscount = coupon?.percent ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const bundleWins = bundle.discount > 0 && bundle.discount >= couponDiscount;
  const appliedDiscount = bundleWins ? bundle.discount : couponDiscount;
  const total = subtotal - appliedDiscount;

  const productOf = (i) => products.find((p) => p.id === i.productId || p.slug === i.slug);

  const removeItem = (item) => {
    const idx = items.findIndex((i) => i.key === item.key);
    replace(items.filter((i) => i.key !== item.key));
    showToast(`${item.name} removed`, () => {
      const cur = JSON.parse(localStorage.getItem('noir_cart') || '[]');
      if (cur.some((i) => i.key === item.key)) {
        replace(cur.map((i) => (i.key === item.key ? { ...i, qty: i.qty + item.qty } : i)));
      } else {
        const next = [...cur];
        next.splice(Math.min(idx, next.length), 0, item);
        replace(next);
      }
    });
  };

  const clearCart = () => {
    const snapshot = items;
    clear();
    setConfirmClear(false);
    showToast('Cart cleared', () => replace(snapshot));
  };

  // Edit size in cart. Premium bottle is 10ml-only: switching a premium
  // line to another size drops the upgrade + colour (with a toast, never
  // silently). Merges into an existing identical line when there is one.
  const changeSize = (item, newMl) => {
    if (newMl === item.ml) return;
    const p = productOf(item);
    const size = p?.sizes.find((s) => s.ml === newMl);
    if (!size) return;
    const keepPremium = !!item.premiumBottle && newMl === 10;
    const upgrade = keepPremium ? Math.max(0, Number(settings.premiumBottleUpgrade ?? item.upgradePrice ?? 149) || 0) : 0;
    const colorName = keepPremium || (!item.premiumBottle && item.color) ? (item.color || '') : '';
    const comboSuffix = item.comboChoices?.length
      ? `-${item.comboChoices.map((c) => c.slug).sort().join('+')}` : '';
    const next = {
      ...item,
      key: keyFor(item.productId, newMl, keepPremium, colorName) + comboSuffix,
      ml: newMl,
      price: size.price + upgrade,
    };
    if (colorName) next.color = colorName; else delete next.color;
    if (keepPremium) { next.premiumBottle = true; next.upgradePrice = upgrade; }
    else { delete next.premiumBottle; delete next.upgradePrice; }
    const rest = items.filter((i) => i.key !== item.key);
    const clash = rest.find((i) => i.key === next.key);
    replace(clash
      ? rest.map((i) => (i.key === next.key ? { ...i, qty: i.qty + item.qty } : i))
      : items.map((i) => (i.key === item.key ? next : i)));
    if (item.premiumBottle && !keepPremium) {
      showToast('Premium bottle removed — it is only available with 10ml', null);
    }
  };

  // Upsells: premium atomizer bottle (colour mandatory, chosen inline)
  // + popular 5ml decants not already in the cart. Real prices only.
  const atomizer = products.find((p) => p.slug === 'premium-atomizer-bottle');
  const hasAtomizer = items.some((i) => i.slug === 'premium-atomizer-bottle' || i.premiumBottle);
  const [upsellColour, setUpsellColour] = useState(null);
  const [upsellError, setUpsellError] = useState('');
  const popular = products
    .filter((p) => p.slug !== 'premium-atomizer-bottle' && !p.combo && p.sizes.some((s) => s.ml === 5))
    .filter((p) => !items.some((i) => i.slug === p.slug && i.ml === 5 && !i.premiumBottle))
    .sort((a, b) => (b.categories?.includes('Best Sellers') ? 1 : 0) - (a.categories?.includes('Best Sellers') ? 1 : 0))
    .slice(0, 2);
  const bestsellers = products
    .filter((p) => p.slug !== 'premium-atomizer-bottle')
    .sort((a, b) => (b.categories?.includes('Best Sellers') ? 1 : 0) - (a.categories?.includes('Best Sellers') ? 1 : 0))
    .slice(0, 4);

  const bundleHint = bundle.count === 0
    ? 'Bundle deal: add 2 small decants (3/5ml) to get 5% OFF, 3 or more for 10% OFF — auto-applied.'
    : bundle.count === 1
      ? 'Add 1 more small decant (3/5ml) to get 5% OFF, or 3 in total for 10% OFF — auto-applied in cart.'
      : bundle.count === 2
        ? 'Bundle deal 5% OFF applied. Add 1 more small decant to get 10% OFF.'
        : 'Bundle deal 10% OFF applied. It cannot be combined with a coupon — the bigger discount applies.';

  const checkoutBtn = (cls) => (noColour.length > 0 ? (
    <button type="button" className={`btn ${cls}`} disabled>Choose colour first</button>
  ) : (
    <Link href={user ? '/checkout' : '/login?next=/checkout'} className={`btn ${cls}`}>
      {user ? 'Checkout' : 'Login to Checkout'} <IconArrowRight size={15} />
    </Link>
  ));

  return (
    <div className="wrap section cart-wrap">
      <div className="cart-head">
        <h2>Your Cart{count > 0 ? ` (${count})` : ''}</h2>
        {items.length > 0 && (confirmClear ? (
          <span className="cart-clear-confirm">
            Clear all items?
            <button type="button" className="cart-text-btn danger" onClick={clearCart}>Yes, clear</button>
            <button type="button" className="cart-text-btn" onClick={() => setConfirmClear(false)}>Cancel</button>
          </span>
        ) : (
          <button type="button" className="cart-text-btn" onClick={() => setConfirmClear(true)}>Clear cart</button>
        ))}
      </div>

      {items.length === 0 ? (
        <>
          <div className="panel cart-empty">
            <span className="cart-empty-icon"><IconCart size={44} /></span>
            <h3>Your cart is empty</h3>
            <p className="sub">Original perfume decants from {taka(160)} — Cash on Delivery nationwide.</p>
            <Link href="/shop" className="btn">Shop Perfumes</Link>
          </div>
          {bestsellers.length > 0 && (
            <>
              <h3 className="cart-subhead">Bestsellers</h3>
              <div className="grid cart-empty-grid">
                {bestsellers.map((p) => <ProductCard key={p.id || p.slug} product={p} />)}
              </div>
            </>
          )}
        </>
      ) : (
        <>
          {cartWarnings(items, data?.products, data?.settings).map((w, k) => (
            <div className="error" key={k} role="alert"><IconAlert /> {w}</div>
          ))}
          {noColour.map((i) => (
            <div className="error" key={`nc-${i.key}`} role="alert">
              <IconAlert /> {i.name} — please choose a colour (mandatory).{' '}
              <Link href={`/product/${i.slug}`} style={{ textDecoration: 'underline', fontWeight: 700 }}>Choose colour</Link>
              {' '}or{' '}
              <button type="button" onClick={() => removeItem(i)}
                style={{ background: 'none', border: 'none', color: 'inherit', textDecoration: 'underline', fontWeight: 700, cursor: 'pointer', font: 'inherit', padding: 0 }}>
                remove it
              </button>
            </div>
          ))}

          <div className="cart-layout">
            <div className="cart-main">
              <div className="cart-items">
                {items.map((i) => {
                  const p = productOf(i);
                  return (
                    <article className="panel cart-item" key={i.key}>
                      <Link href={`/product/${i.slug}`} className="cart-thumb">
                        <Image src={i.image || p?.image || '/products/atomizer-black.jpg'} alt={i.name} width={192} height={192} sizes="96px" />
                      </Link>
                      <div className="cart-item-body">
                        <div className="brand">{i.brand}</div>
                        <Link href={`/product/${i.slug}`}><h3>{i.name}</h3></Link>
                        <div className="cart-chips">
                          <span className="cart-chip">{i.comboChoices?.length ? `Set of 5 × ${i.ml}ml` : `${i.ml}ml${i.slug === 'premium-atomizer-bottle' ? ' bottle' : ' decant'}`}</span>
                          {i.premiumBottle && <span className="cart-chip on">Premium Atomizer Bottle +{taka(i.upgradePrice ?? 149)}</span>}
                          {i.color && <span className="cart-chip">Colour: {i.color}</span>}
                        </div>
                        {i.comboChoices?.length > 0 && (
                          <p className="combo-choices">{i.comboChoices.map((c) => c.name).join(' · ')}</p>
                        )}
                        {p && p.sizes.length > 1 && (
                          <div className="sizes cart-sizes" aria-label="Change size">
                            {p.sizes.map((s) => (
                              <button key={s.ml} type="button" className={`size ${i.ml === s.ml ? 'on' : ''}`}
                                onClick={() => changeSize(i, s.ml)} aria-pressed={i.ml === s.ml}>
                                {s.ml}ml
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="cart-item-foot">
                          <span className="qty cart-qty">
                            <button type="button" aria-label="Decrease quantity" onClick={() => (i.qty <= 1 ? removeItem(i) : setQty(i.key, i.qty - 1))}>−</button>
                            <span aria-label={`Quantity ${i.qty}`}>{i.qty}</span>
                            <button type="button" aria-label="Increase quantity" onClick={() => setQty(i.key, i.qty + 1)}>+</button>
                          </span>
                          <span className="cart-line-price">
                            <b>{taka(i.price * i.qty)}</b>
                            {i.qty > 1 && <small>{taka(i.price)} each</small>}
                          </span>
                        </div>
                      </div>
                      <button type="button" className="cart-remove" aria-label={`Remove ${i.name}`} onClick={() => removeItem(i)}>×</button>
                    </article>
                  );
                })}
              </div>

              {(atomizer && !hasAtomizer || popular.length > 0) && (
                <section className="cart-upsell">
                  <h3 className="cart-subhead">Complete your order</h3>
                  <div className="cart-upsell-grid">
                    {atomizer && !hasAtomizer && (
                      <article className="panel cart-upsell-card">
                        <div className="cart-upsell-top">
                          <Image src={upsellColour?.image || atomizer.image} alt={atomizer.name} width={144} height={144} sizes="72px" />
                          <div>
                            <div className="brand">{atomizer.brand}</div>
                            <h4>{atomizer.name}</h4>
                            <div className="price">{taka(atomizer.sizes[0].price)} <small>/ 10ml bottle</small></div>
                          </div>
                        </div>
                        <p className="cart-upsell-note">Choose colour (mandatory):</p>
                        <div className="cart-colour-row">
                          {(atomizer.colors || []).map((c) => (
                            <button key={c.name} type="button" title={c.name} aria-label={`Colour ${c.name}`}
                              aria-pressed={upsellColour?.name === c.name}
                              className={`cart-colour-thumb ${upsellColour?.name === c.name ? 'on' : ''}`}
                              onClick={() => { setUpsellColour(c); setUpsellError(''); }}>
                              <Image src={c.image} alt={c.name} width={88} height={88} sizes="44px" />
                            </button>
                          ))}
                        </div>
                        {upsellColour && <p className="cart-upsell-note">Colour: <b>{upsellColour.name}</b></p>}
                        {upsellError && <p className="colour-error" role="alert">{upsellError}</p>}
                        <button type="button" className="btn cart-upsell-btn" onClick={() => {
                          if (!upsellColour) { setUpsellError('Please choose a colour'); return; }
                          add(atomizer, atomizer.sizes[0], upsellColour);
                          showToast(`${atomizer.name} (${upsellColour.name}) added`, null);
                        }}>Add to Cart</button>
                      </article>
                    )}
                    {popular.map((p) => {
                      const size = p.sizes.find((s) => s.ml === 5);
                      return (
                        <article className="panel cart-upsell-card" key={p.id || p.slug}>
                          <div className="cart-upsell-top">
                            <Image src={p.image} alt={p.name} width={144} height={144} sizes="72px" />
                            <div>
                              <div className="brand">{p.brand}</div>
                              <h4>{p.name}</h4>
                              <div className="price">{taka(size.price)} <small>/ 5ml decant</small></div>
                            </div>
                          </div>
                          <button type="button" className="btn cart-upsell-btn"
                            onClick={() => { add(p, size); showToast(`${p.name} 5ml added`, null); }}>
                            Add 5ml
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              <p className="cart-continue"><Link href="/shop">← Continue shopping</Link></p>
              <div className="trust-row cart-trust">
                <span><IconCash /> Cash on Delivery</span>
                <span><IconShield /> 100% Original Perfumes</span>
                <span><IconAtomizer size={16} /> Sealed Atomizer</span>
              </div>
            </div>

            <aside className="panel cart-summary">
              <h3>Order Summary</h3>
              <div className="row"><span>Subtotal ({count} item{count === 1 ? '' : 's'})</span><span className={appliedDiscount ? 'strike' : ''}>{taka(subtotal)}</span></div>
              {bundle.discount > 0 && bundleWins && (
                <div className="row cart-discount">
                  <span>Bundle deal ({bundle.percent}% off {bundle.count} small decants)</span>
                  <span>−{taka(bundle.discount)}</span>
                </div>
              )}
              {coupon && couponDiscount > 0 && !bundleWins && (
                <div className="row cart-discount">
                  <span>Coupon {coupon.code} ({coupon.percent}% off)</span>
                  <span>−{taka(couponDiscount)}</span>
                </div>
              )}
              <p className="deal-hint">{bundleHint}</p>

              {coupon ? (
                <p className="cart-coupon-applied">
                  <span><IconCheck size={14} /> Coupon <b>{coupon.code}</b> applied ({coupon.percent}% off)</span>
                  <button type="button" className="cart-text-btn" onClick={removeCoupon}>Remove</button>
                </p>
              ) : (
                <form className="cart-coupon" onSubmit={(e) => { e.preventDefault(); applyCoupon(); }}>
                  <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code" aria-label="Coupon code" autoCapitalize="characters" />
                  <button type="submit" className="btn ghost" disabled={couponBusy || !couponInput.trim()}>
                    {couponBusy ? 'Checking…' : 'Apply'}
                  </button>
                </form>
              )}
              {couponError && <p className="colour-error" role="alert">{couponError}</p>}
              {coupon && bundle.discount > 0 && (
                <p className="cart-coupon-note">
                  {bundleWins
                    ? bundle.discount === couponDiscount
                      ? `The bundle deal and coupon both give ${taka(bundle.discount)} off — the bundle deal applies; they cannot be combined.`
                      : `The bundle deal (${taka(bundle.discount)} off) is bigger than the coupon (${taka(couponDiscount)} off) — the bundle deal applies; they cannot be combined.`
                    : `Coupon ${coupon.code} (${taka(couponDiscount)} off) is bigger than the bundle deal (${taka(bundle.discount)} off) — the coupon applies; they cannot be combined.`}
                </p>
              )}

              <div className="row">
                <span>Delivery</span>
                <span className="cart-delivery-note">Set from your district at checkout<br />Dhaka {taka(settings.dhaka ?? 70)} / Outside Dhaka {taka(settings.outside ?? 130)}</span>
              </div>
              <div className="row total"><span>Total <small>(before delivery)</small></span><span>{taka(total)}</span></div>
              {checkoutBtn('cart-checkout-btn')}
              {!user && <p className="cart-login-note">Login/register is required to order — your cart will stay saved.</p>}
              <div className="trust-row cart-trust summary">
                <span><IconCash /> Cash on Delivery</span>
                <span><IconShield /> 100% Original</span>
                <span><IconAtomizer size={16} /> Sealed Atomizer</span>
              </div>
            </aside>
          </div>

          <div className="cart-sticky-bar">
            <span className="cart-sticky-total"><small>Total</small><b>{taka(total)}</b></span>
            {checkoutBtn('cart-sticky-btn')}
          </div>
          <div className="cart-sticky-spacer" aria-hidden="true" />
        </>
      )}

      {toast && (
        <div className="cart-toast" role="status">
          <span>{toast.msg}</span>
          {toast.undo && (
            <button type="button" onClick={() => { toast.undo(); setToast(null); }}>Undo</button>
          )}
        </div>
      )}
    </div>
  );
}
