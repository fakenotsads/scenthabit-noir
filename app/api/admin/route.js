import { NextResponse } from 'next/server';
import { all, findOne, insert, update, remove, ensureSeed, getSettings, getProfitConfig } from '../../../lib/db';
import { orderProfit, PROFIT_SIZES } from '../../../lib/profit';
import { getSession } from '../../../lib/auth';
import { sendDiscordEmbed } from '../../../lib/discord';

export const dynamic = 'force-dynamic';
const err = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
const STATUSES = ['placed', 'confirmed', 'dispatched', 'delivered', 'cancelled'];

async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== 'admin') return null;
  return session;
}

export async function GET() {
  await ensureSeed();
  if (!(await requireAdmin())) return err('Admin login required', 401);
  const [orders, products, coupons, carts, users, settings, reviews, profit] = await Promise.all([
    all('orders'), all('products'), all('coupons'), all('carts'), all('users'), getSettings(), all('reviews'), getProfitConfig(),
  ]);
  for (const o of orders) o.estProfit = orderProfit(profit, o);
  const sorted = orders.sort((a, b) => b.createdAt - a.createdAt);
  // Customer list for the admin CUSTOMERS tab. Only safe fields are exposed —
  // never passwordHash or any other secret/internal field.
  const customerUsers = users.filter((u) => u.role !== 'admin');
  const byId = new Map(customerUsers.map((u) => [u.id, u]));
  const byUsername = new Map(customerUsers.filter((u) => u.username).map((u) => [u.username, u]));
  const byPhone = new Map(customerUsers.filter((u) => u.phone).map((u) => [u.phone, u]));
  const ordersByCustomer = new Map(customerUsers.map((u) => [u.id, []]));
  for (const o of sorted) {
    const owner = byId.get(o.userId) || byUsername.get(o.customer?.username) || byPhone.get(o.customer?.phone);
    if (owner) ordersByCustomer.get(owner.id).push(o);
  }
  const customers = customerUsers
    .map((u) => {
      const mine = ordersByCustomer.get(u.id) || [];
      const last = mine[0] || null;
      return {
        id: u.id,
        name: u.name || '',
        username: u.username || '',
        phone: u.phone || '',
        email: u.email || '',
        address: u.address || '',
        createdAt: u.createdAt || null,
        totalOrders: mine.length,
        totalSpent: mine.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0),
        lastOrderCode: last?.code || '',
        lastOrderAt: last?.createdAt || null,
        lastOrderStatus: last?.status || '',
      };
    })
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return NextResponse.json({
    orders: sorted,
    customers,
    products,
    coupons,
    reviews: reviews
      .map((r) => ({
        id: r.id, slug: r.slug, productName: r.productName, brand: r.brand,
        name: r.name, username: r.username, orderCode: r.orderCode,
        rating: r.rating, text: r.text, photo: r.photo || '', hidden: r.hidden === true,
        createdAt: r.createdAt, updatedAt: r.updatedAt || r.createdAt,
      }))
      .sort((a, b) => b.createdAt - a.createdAt),
    abandonedCarts: carts.filter((c) => c.items?.length).sort((a, b) => b.updatedAt - a.updatedAt),
    settings,
    profit,
    stats: {
      revenue: sorted.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
      estProfit: Math.round(sorted.reduce((s, o) => s + (o.estProfit || 0), 0)),
      orders: sorted.length,
      newOrders: sorted.filter((o) => o.status === 'placed').length,
      customers: users.filter((u) => u.role !== 'admin').length,
      products: products.length,
      reviews: reviews.length,
    },
  });
}

export async function POST(req) {
  await ensureSeed();
  if (!(await requireAdmin())) return err('Admin login required', 401);
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  if (action === 'setStatus') {
    if (!STATUSES.includes(body.status)) return err('Invalid status');
    const order = await findOne('orders', (o) => o.id === body.orderId);
    if (!order) return err('Order not found', 404);
    // Cancelled is final: status is closed and cannot be reverted.
    if (order.status === 'cancelled') return err('This order is cancelled — its status is closed and cannot be reverted');
    const oldStatus = order.status;
    const updated = await update('orders', order.id, { status: body.status, statusAt: Date.now() });
    // Discord status notification (own webhook, fallback to the main
    // one; never throws, so it can never fail a status change). Only
    // when the status actually changed.
    if (oldStatus !== body.status) {
      await sendDiscordEmbed('status', { order: updated, oldStatus, newStatus: body.status, statusAt: updated.statusAt });
    }
    return NextResponse.json({ order: updated });
  }

  if (action === 'saveProduct') {
    const p = body.product || {};
    if (!String(p.name || '').trim()) return err('Product name required');
    const sizes = [];
    for (const ml of [3, 5, 10, 15, 30]) {
      const raw = p.prices?.[ml];
      if (raw === '' || raw === null || raw === undefined) continue;
      const price = Number(raw);
      if (!Number.isFinite(price) || price < 0) return err(`Invalid price for ${ml}ml — enter a number 0 or more`);
      if (price > 0) sizes.push({ ml, price });
    }
    if (!sizes.length) return err('At least one size price required');
    const stockMl = p.stockMl === '' || p.stockMl === null || p.stockMl === undefined
      ? 0 : Number(p.stockMl);
    if (!Number.isFinite(stockMl) || stockMl < 0) return err('Invalid stock — enter ml as a number 0 or more');
    const existing = p.id ? await findOne('products', (x) => x.id === p.id) : null;
    if (p.id && !existing) return err('Product not found', 404);
    // Multiple images: first is the main photo (kept in `image` too, so
    // cards/cart/old code keep working with single-image products).
    const images = (Array.isArray(p.images) ? p.images : [])
      .map((s) => String(s || '').trim()).filter(Boolean).slice(0, 10);
    const image = images[0]
      || (p.image !== undefined ? String(p.image) : (existing?.image || ''));
    // Colours (atomizer): editable name+photo list. Omitted = preserve
    // existing; provided list is sanitised + deduped by name.
    let colors = existing?.colors || [];
    if (Array.isArray(p.colors)) {
      const seen = new Set();
      colors = [];
      for (const c of p.colors.slice(0, 10)) {
        const name = String(c?.name || '').trim().slice(0, 40);
        if (!name || seen.has(name.toLowerCase())) continue;
        seen.add(name.toLowerCase());
        colors.push({ name, image: String(c?.image || '').trim() });
      }
    }
    const data = {
      name: String(p.name).trim(),
      brand: String(p.brand || '').trim() || existing?.brand || 'ScentHabit',
      categories: Array.isArray(p.categories) ? p.categories : (existing?.categories || []),
      description: p.description !== undefined ? String(p.description) : (existing?.description || ''),
      image,
      images: images.length ? images : (image ? [image] : []),
      colors,
      badge: String(p.badge || '').trim().slice(0, 40),
      sizes, stockMl, active: p.active !== false,
    };
    if (p.id) return NextResponse.json({ product: await update('products', p.id, data) });
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);
    return NextResponse.json({ product: await insert('products', { ...data, slug }) });
  }

  if (action === 'deleteProduct') {
    const existing = await findOne('products', (x) => x.id === body.id);
    if (!existing) return err('Product not found', 404);
    // Orders keep their own item snapshots, so deleting never breaks past orders.
    await remove('products', body.id);
    return NextResponse.json({ ok: true });
  }

  if (action === 'toggleReview') {
    const existing = await findOne('reviews', (r) => r.id === body.id);
    if (!existing) return err('Review not found', 404);
    const review = await update('reviews', body.id, { hidden: body.hidden === true });
    return NextResponse.json({ review: { id: review.id, hidden: review.hidden === true } });
  }

  if (action === 'deleteReviewPhoto') {
    const existing = await findOne('reviews', (r) => r.id === body.id);
    if (!existing) return err('Review not found', 404);
    await update('reviews', body.id, { photo: '' });
    return NextResponse.json({ ok: true });
  }

  if (action === 'deleteReview') {
    const existing = await findOne('reviews', (r) => r.id === body.id);
    if (!existing) return err('Review not found', 404);
    await remove('reviews', body.id);
    return NextResponse.json({ ok: true });
  }

  if (action === 'saveCoupon') {
    const code = String(body.code || '').trim().toUpperCase();
    const percent = Math.min(90, Math.max(1, Number(body.percent) || 0));
    if (!code || !percent) return err('Coupon code and percent required');
    const existing = await findOne('coupons', (c) => c.code === code);
    const coupon = existing
      ? await update('coupons', existing.id, { percent, active: body.active !== false })
      : await insert('coupons', { code, percent, active: true });
    return NextResponse.json({ coupon });
  }

  if (action === 'deleteCoupon') {
    await remove('coupons', body.id);
    return NextResponse.json({ ok: true });
  }

  if (action === 'saveSettings') {
    const current = await getSettings();
    const data = {
      key: 'shop',
      dhaka: Math.max(0, Number(body.dhaka) || 0),
      outside: Math.max(0, Number(body.outside) || 0),
      freeOver: 0, // free delivery removed (Sad 2026-12-16)
      whatsapp: String(body.whatsapp || '').replace(/\D/g, ''),
      premiumBottleUpgrade: Math.min(1000, Math.max(0, Number(body.premiumBottleUpgrade) || 0)),
    };
    const settings = current.id ? await update('settings', current.id, data) : await insert('settings', data);
    return NextResponse.json({ settings });
  }

  if (action === 'saveProfit') {
    const num = (v) => Math.max(0, Number(v) || 0);
    const emptyBottle = {};
    for (const ml of PROFIT_SIZES) emptyBottle[ml] = num(body.emptyBottle?.[ml]);
    const products = {};
    for (const [slug, p] of Object.entries(body.products || {})) {
      if (!/^[a-z0-9-]+$/.test(slug)) continue;
      const signature = {};
      for (const ml of PROFIT_SIZES) {
        const v = num(p?.signature?.[ml]);
        if (v > 0) signature[ml] = v;
      }
      products[slug] = {
        basePrice: num(p?.basePrice), bottleMl: num(p?.bottleMl) || 100, signature,
        source: String(p?.source || '').slice(0, 300),
        signatureSource: String(p?.signatureSource || '').slice(0, 300),
        checkedAt: String(p?.checkedAt || '').slice(0, 20),
        signatureRange: String(p?.signatureRange || '').slice(0, 60),
      };
    }
    const current = await findOne('settings', (s) => s.key === 'profit');
    const data = { key: 'profit', emptyBottle, products };
    const saved = current ? await update('settings', current.id, data) : await insert('settings', data);
    return NextResponse.json({ profit: { emptyBottle: saved.emptyBottle, products: saved.products } });
  }

  return err('Unknown action');
}
