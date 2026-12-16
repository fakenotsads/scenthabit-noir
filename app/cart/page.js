'use client';
import Link from 'next/link';
import { taka, useCart, useShop, cartWarnings, missingColourItems, FreeDeliveryBar } from '../components';
import { IconAlert } from '../icons';
import { bundleFor } from '../../lib/bundle';

export default function Cart() {
  const { items, setQty, subtotal, user } = useCart();
  const { data } = useShop();
  const bundle = bundleFor(items);
  const noColour = missingColourItems(items, data?.products);
  return (
    <div className="wrap section" style={{ maxWidth: 760 }}>
      <h2>Your Cart</h2>
      {items.length === 0 ? (
        <>
          <p className="sub">Cart is empty.</p>
          <Link href="/shop" className="btn">Shop Perfumes</Link>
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
              <button type="button" onClick={() => setQty(i.key, 0)}
                style={{ background: 'none', border: 'none', color: 'inherit', textDecoration: 'underline', fontWeight: 700, cursor: 'pointer', font: 'inherit', padding: 0 }}>
                remove it
              </button>
            </div>
          ))}
          <div className="panel">
            {items.map((i) => (
              <div className="row" key={i.key} style={{ alignItems: 'center' }}>
                <span>
                  <b>{i.name}</b><br />
                  <small style={{ color: 'var(--muted)' }}>{i.brand} · {i.ml}ml{i.premiumBottle ? ` · Premium Atomizer Bottle — Colour: ${i.color || '?'} (+${taka(i.upgradePrice ?? 149)})` : i.color ? ` · Colour: ${i.color}` : ''} · {taka(i.price)}</small>
                </span>
                <span className="qty">
                  <button onClick={() => setQty(i.key, i.qty - 1)}>−</button>
                  {i.qty}
                  <button onClick={() => setQty(i.key, i.qty + 1)}>+</button>
                </span>
                <b>{taka(i.price * i.qty)}</b>
              </div>
            ))}
            <div className="row"><span>Subtotal</span><span className={bundle.discount ? 'strike' : ''}>{taka(subtotal)}</span></div>
            {bundle.discount > 0 && (
              <>
                <div className="row" style={{ color: '#6fce8b', fontWeight: 700 }}>
                  <span>Bundle deal ({bundle.percent}% off {bundle.count} small decants)</span>
                  <span>−{taka(bundle.discount)}</span>
                </div>
                <div className="row total"><span>Subtotal after deal</span><span>{taka(subtotal - bundle.discount)}</span></div>
              </>
            )}
            {bundle.count === 1 && (
              <p className="deal-hint">Add 1 more small decant (3/5ml) to get 5% OFF, or 3 in total for 10% OFF — auto-applied in cart.</p>
            )}
            {bundle.count === 2 && (
              <p className="deal-hint">Bundle deal 5% OFF applied. Add 1 more small decant to get 10% OFF.</p>
            )}
            {bundle.count >= 3 && (
              <p className="deal-hint">Bundle deal 10% OFF applied. It cannot be combined with a coupon — the bigger discount applies.</p>
            )}
            <FreeDeliveryBar net={subtotal - bundle.discount} settings={data?.settings} />
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>Delivery: Dhaka {taka(data?.settings?.dhaka ?? 70)} / Outside {taka(data?.settings?.outside ?? 130)}{(data?.settings?.freeOver ?? 1500) > 0 ? ` · FREE on orders over ${taka(data?.settings?.freeOver ?? 1500)}` : ''} · Cash on Delivery</p>
          </div>
          <p style={{ marginTop: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {noColour.length > 0 ? (
              <button type="button" className="btn sticky-cta" disabled>Choose colour first</button>
            ) : (
              <Link href={user ? '/checkout' : '/login?next=/checkout'} className="btn sticky-cta">
                {user ? 'Checkout' : 'Login to Checkout'}
              </Link>
            )}
            <Link href="/shop" className="btn ghost">Continue Shopping</Link>
          </p>
          {!user && <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 10 }}>Login/register is required to order — your cart will stay saved.</p>}
        </>
      )}
    </div>
  );
}
