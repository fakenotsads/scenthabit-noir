import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { all, findOne, insert, update, ensureSeed, getSettings } from '../../../lib/db';
import { getSession, normPhone } from '../../../lib/auth';
import { bundleFor } from '../../../lib/bundle';
import { deliveryForDistrict } from '../../../lib/delivery';
import { sendDiscordEmbed } from '../../../lib/discord';
import { COMBO_SIZES, COMBO_SLUG, isComboSlug, validateComboChoices } from '../../../lib/combo';

export const dynamic = 'force-dynamic';
const err = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

// Order IDs look like SC-8K4P2Q (SC- + 6 random uppercase alphanumerics).
// Older orders keep their previous codes; tracking matches the stored code
// exactly, so both formats keep working.
async function newOrderCode() {
  const existing = new Set((await all('orders')).map((o) => o.code));
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  for (let attempt = 0; attempt < 50; attempt++) {
    let suffix = '';
    for (let i = 0; i < 6; i++) suffix += alphabet[crypto.randomInt(alphabet.length)];
    const code = `SC-${suffix}`;
    if (!existing.has(code)) return code;
  }
  throw new Error('Could not generate a unique order code');
}

export async function POST(req) {
  await ensureSeed();
  const session = await getSession();
  if (!session) return err('Please login or register to place an order', 401);
  const user = await findOne('users', (u) => u.id === session.uid);
  if (!user) return err('Please login again', 401);
  const body = await req.json().catch(() => ({}));
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) return err('Cart is empty');
  const name = String(body.name || user.name || '').trim();
  const phone = normPhone(body.phone || user.phone);
  const address = String(body.address || '').trim();
  if (!name || !/^01\d{9}$/.test(phone) || !address) return err('Name, valid phone and address are required');
  // Delivery charge is automatic from the district (Sad 2026-12-16):
  // Dhaka district = Inside Dhaka, any other district = Outside Dhaka.
  // Client-sent zone/delivery/total are ignored and recomputed below.
  const districtInfo = deliveryForDistrict(body.district || user.district, await getSettings());
  if (!districtInfo.district) return err('Please select your district');

  const products = await all('products');
  const shopSettings = await getSettings();
  const upgradePrice = Math.max(0, Number(shopSettings.premiumBottleUpgrade ?? 149) || 0);
  const atomizer = products.find((x) => x.categories?.includes('Atomizer') && x.active !== false);
  const lines = [];
  let subtotal = 0;
  for (const item of items) {
    // Discovery Set combo: virtual product, fixed set price, exactly 5
    // distinct live perfumes chosen by the customer. Choices and price
    // are recomputed/validated here; each chosen perfume's stock is
    // decremented below via mlByProduct.
    if (isComboSlug(item.slug) || item.productId === COMBO_SLUG) {
      const size = COMBO_SIZES.find((s) => s.ml === Number(item.ml));
      if (!size) return err('Discovery Set size unavailable');
      const qty = Math.max(1, Math.min(20, Number(item.qty) || 1));
      const slugs = (Array.isArray(item.comboChoices) ? item.comboChoices : [])
        .map((c) => (typeof c === 'string' ? c : c?.slug));
      const { chosen, error } = validateComboChoices(products, slugs, size.ml);
      if (error) return err(error);
      const choiceKey = chosen.map((c) => c.slug).sort().join('+');
      const existingCombo = lines.find((l) => l.slug === COMBO_SLUG && l.ml === size.ml
        && l.comboChoices.map((c) => c.slug).sort().join('+') === choiceKey);
      if (existingCombo) existingCombo.qty = Math.min(20, existingCombo.qty + qty);
      else {
        lines.push({
          productId: COMBO_SLUG, slug: COMBO_SLUG,
          name: 'Discovery Set — Choose Any 5', brand: 'ScentHabit',
          image: '/og-image-v5.jpg', ml: size.ml, qty, price: size.price,
          comboChoices: chosen.map((c) => ({ slug: c.slug, name: c.name, brand: c.brand })),
        });
      }
      subtotal += size.price * qty;
      continue;
    }
    const p = products.find((x) => x.id === item.productId || x.slug === item.slug);
    if (!p || p.active === false) return err('A product in your cart is unavailable');
    const size = p.sizes.find((s) => s.ml === Number(item.ml));
    if (!size) return err(`Size unavailable for ${p.name}`);
    const qty = Math.max(1, Math.min(20, Number(item.qty) || 1));
    // Colour products (atomizer): colour is MANDATORY (Sad 2026-12-16) —
    // missing or invalid colour rejects the order, no silent default.
    // Premium atomizer upgrade on a perfume (Sad 2026-12-16): 10ml only,
    // colour mandatory from the atomizer's colours, price recomputed
    // here from settings (client-sent price/upgrade never trusted).
    const premium = !!item.premiumBottle;
    const isAtomizer = !!p.categories?.includes('Atomizer');
    let allowedColors = Array.isArray(p.colors) ? p.colors.filter((c) => c?.name) : [];
    if (premium) {
      if (isAtomizer) return err('Premium bottle upgrade is for perfumes, not the atomizer itself');
      if (size.ml !== 10) return err(`Premium atomizer bottle is only available with 10ml — ${p.name} ${size.ml}ml cannot use it`);
      if (!atomizer) return err('Premium atomizer bottle is currently unavailable');
      allowedColors = Array.isArray(atomizer.colors) ? atomizer.colors.filter((c) => c?.name) : [];
      if (!allowedColors.length) return err('Premium atomizer bottle is currently unavailable');
    }
    let color = null;
    if (premium || allowedColors.length) {
      const requested = String(item.color || '').trim();
      color = requested
        ? allowedColors.find((c) => c.name.toLowerCase() === requested.toLowerCase())
        : null;
      if (!color) return err(`Please choose a colour for ${p.name} — colour is mandatory`);
    }
    const linePrice = size.price + (premium ? upgradePrice : 0);
    // Merge identical lines (same product/size/bottle/colour); different
    // colours or bottle choices stay separate so the right bottle packs.
    const existing = lines.find((l) => l.productId === p.id && l.ml === size.ml
      && !!l.premiumBottle === premium && (l.color || '') === (color?.name || ''));
    if (existing) existing.qty = Math.min(20, existing.qty + qty);
    else {
      lines.push({
        productId: p.id, slug: p.slug, name: p.name, brand: p.brand,
        image: color?.image || p.image, ml: size.ml, qty, price: linePrice,
        ...(color ? { color: color.name } : {}),
        ...(premium ? { premiumBottle: true, upgradePrice } : {}),
      });
    }
    subtotal += linePrice * qty;
  }
  // Aggregate stock check per product (two colours of one atomizer draw
  // from the same stock pool).
  const mlByProduct = new Map();
  for (const l of lines) {
    if (l.comboChoices?.length) {
      // Each chosen perfume gives one decant of the set size per set.
      for (const c of l.comboChoices) {
        const cp = products.find((x) => x.slug === c.slug);
        if (cp) mlByProduct.set(cp.id, (mlByProduct.get(cp.id) || 0) + l.ml * l.qty);
      }
    } else {
      mlByProduct.set(l.productId, (mlByProduct.get(l.productId) || 0) + l.ml * l.qty);
    }
    // Each premium upgrade also consumes one atomizer bottle from the
    // atomizer product's stock pool (placeholder units-as-ml: 10 per
    // bottle), checked + decremented with everything else below.
    if (l.premiumBottle && atomizer) {
      mlByProduct.set(atomizer.id, (mlByProduct.get(atomizer.id) || 0) + 10 * l.qty);
    }
  }
  for (const [productId, ml] of mlByProduct) {
    const p = products.find((x) => x.id === productId);
    if ((p.stockMl ?? 0) < ml) return err(`${p.name} is out of stock for that size`);
  }

  // Bundle deal recomputed server-side from the validated lines (never
  // trust a client-sent discount). Coupon NEVER stacks with the bundle:
  // whichever discount is bigger applies (tie → bundle).
  const bundle = bundleFor(lines.map((l) => {
    const p = products.find((x) => x.id === l.productId);
    return { ...l, eligible: l.ml <= 5 && !l.comboChoices?.length && !p?.categories?.includes('Atomizer') };
  }));
  let couponDiscount = 0;
  let couponCode = '';
  if (body.coupon) {
    const coupon = await findOne('coupons', (c) => c.code === String(body.coupon).trim().toUpperCase() && c.active !== false);
    if (!coupon) return err('Invalid coupon code');
    couponDiscount = Math.round((subtotal * coupon.percent) / 100);
    couponCode = coupon.code;
  }
  const bundleApplied = bundle.discount >= couponDiscount && bundle.discount > 0;
  const discount = bundleApplied ? bundle.discount : couponDiscount;
  const bundleDiscount = bundleApplied ? bundle.discount : 0;
  const bundlePercent = bundleApplied ? bundle.percent : 0;
  if (bundleApplied) couponCode = '';

  const delivery = districtInfo.delivery;
  const total = subtotal - discount + delivery;
  const code = await newOrderCode();

  const order = await insert('orders', {
    code, userId: user.id, customer: { name, phone, address, district: districtInfo.district, zone: districtInfo.zone, username: user.username },
    items: lines, subtotal, discount, couponCode, bundleDiscount, bundlePercent, delivery, total,
    payment: 'Cash on Delivery', status: 'placed', createdAt: Date.now(),
  });

  const lowStock = [];
  for (const [productId, ml] of mlByProduct) {
    const p = products.find((x) => x.id === productId);
    const before = p.stockMl ?? 0;
    const remaining = Math.max(0, before - ml);
    await update('products', p.id, { stockMl: remaining });
    // Low-stock alert at <=30ml, but only when this order crosses the
    // threshold (or empties the product) so repeat orders while already
    // low don't spam the channel.
    if (remaining <= 30 && (before > 30 || remaining === 0)) {
      lowStock.push({ brand: p.brand, name: p.name, slug: p.slug, stockMl: remaining, orderCode: code });
    }
  }
  const cart = await findOne('carts', (c) => c.userId === user.id);
  if (cart) await update('carts', cart.id, { items: [], total: 0, updatedAt: Date.now(), discordNotifiedAt: 0 });

  // Discord notifications (own webhooks per event, fallback to the
  // main one; never throw, so they can never fail a placed order).
  await sendDiscordEmbed('order', order);
  for (const alert of lowStock) await sendDiscordEmbed('stock', alert);

  return NextResponse.json({ order });
}

export async function GET() {
  await ensureSeed();
  const session = await getSession();
  if (!session) return err('Please login first', 401);
  const orders = (await all('orders'))
    .filter((o) => o.userId === session.uid)
    .sort((a, b) => b.createdAt - a.createdAt);
  return NextResponse.json({ orders });
}
