'use client';
import Link from 'next/link';
import { taka, useCart, useShop, cartWarnings } from '../components';
import { IconAlert } from '../icons';
import { bundleFor } from '../../lib/bundle';

export default function Cart() {
  const { items, setQty, subtotal, user } = useCart();
  const { data } = useShop();
  const bundle = bundleFor(items);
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
          {cartWarnings(items, data?.products).map((w, k) => (
            <div className="error" key={k} role="alert"><IconAlert /> {w}</div>
          ))}
          <div className="panel">
            {items.map((i) => (
              <div className="row" key={i.key} style={{ alignItems: 'center' }}>
                <span>
                  <b>{i.name}</b><br />
                  <small style={{ color: 'var(--muted)' }}>{i.brand} · {i.ml}ml{i.color ? ` · Colour: ${i.color}` : ''} · {taka(i.price)}</small>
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
              <p className="deal-hint">Aro 1ta small decant (3/5ml) nile 5% OFF, 3ta nile 10% OFF — cart-e auto apply hobe.</p>
            )}
            {bundle.count === 2 && (
              <p className="deal-hint">Bundle deal 5% OFF applied. Aro 1ta small decant nile 10% OFF hobe.</p>
            )}
            {bundle.count >= 3 && (
              <p className="deal-hint">Bundle deal 10% OFF applied. Coupon-er sathe stack hobe na — jeta discount boro, shetai apply hobe.</p>
            )}
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>Delivery: Dhaka ৳70 / Outside ৳130 · Free over ৳3,000 · Cash on Delivery</p>
          </div>
          <p style={{ marginTop: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href={user ? '/checkout' : '/login?next=/checkout'} className="btn sticky-cta">
              {user ? 'Checkout' : 'Login to Checkout'}
            </Link>
            <Link href="/shop" className="btn ghost">Continue Shopping</Link>
          </p>
          {!user && <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 10 }}>Login/register is required to order — your cart will stay saved.</p>}
        </>
      )}
    </div>
  );
}
