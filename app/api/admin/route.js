import { NextResponse } from 'next/server';
import { all, findOne, insert, update, remove, ensureSeed, getSettings } from '../../../lib/db';
import { getSession } from '../../../lib/auth';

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
  const [orders, products, coupons, carts, users, settings] = await Promise.all([
    all('orders'), all('products'), all('coupons'), all('carts'), all('users'), getSettings(),
  ]);
  const sorted = orders.sort((a, b) => b.createdAt - a.createdAt);
  return NextResponse.json({
    orders: sorted,
    products,
    coupons,
    abandonedCarts: carts.filter((c) => c.items?.length).sort((a, b) => b.updatedAt - a.updatedAt),
    settings,
    stats: {
      revenue: sorted.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
      orders: sorted.length,
      newOrders: sorted.filter((o) => o.status === 'placed').length,
      customers: users.filter((u) => u.role !== 'admin').length,
      products: products.length,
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
    const updated = await update('orders', order.id, { status: body.status, statusAt: Date.now() });
    return NextResponse.json({ order: updated });
  }

  if (action === 'saveProduct') {
    const p = body.product || {};
    const sizes = [3, 5, 10, 15, 30].map((ml) => ({
      ml, price: Math.max(0, Number(p.prices?.[ml]) || 0),
    })).filter((s) => s.price > 0);
    if (!String(p.name || '').trim() || !sizes.length) return err('Product name and at least one size price required');
    const data = {
      name: String(p.name).trim(), brand: String(p.brand || '').trim() || 'ScentHabit',
      categories: Array.isArray(p.categories) ? p.categories : [],
      description: String(p.description || ''), image: String(p.image || ''),
      sizes, stockMl: Math.max(0, Number(p.stockMl) || 0), active: p.active !== false,
    };
    if (p.id) return NextResponse.json({ product: await update('products', p.id, data) });
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);
    return NextResponse.json({ product: await insert('products', { ...data, slug }) });
  }

  if (action === 'deleteProduct') {
    await remove('products', body.id);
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
      freeOver: Math.max(0, Number(body.freeOver) || 0),
      whatsapp: String(body.whatsapp || '').replace(/\D/g, ''),
    };
    const settings = current.id ? await update('settings', current.id, data) : await insert('settings', data);
    return NextResponse.json({ settings });
  }

  return err('Unknown action');
}
