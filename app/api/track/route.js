import { NextResponse } from 'next/server';
import { findOne, ensureSeed } from '../../../lib/db';
import { normPhone } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  await ensureSeed();
  const body = await req.json().catch(() => ({}));
  const code = String(body.code || '').trim().toUpperCase();
  const phone = normPhone(body.phone);
  const order = await findOne('orders', (o) => o.code === code && o.customer.phone === phone);
  if (!order) return NextResponse.json({ error: 'Order not found — check order ID and phone number' }, { status: 404 });
  return NextResponse.json({
    order: {
      code: order.code, status: order.status, items: order.items,
      subtotal: order.subtotal, discount: order.discount, couponCode: order.couponCode || '',
      bundleDiscount: order.bundleDiscount || 0, bundlePercent: order.bundlePercent || 0,
      delivery: order.delivery,
      total: order.total, createdAt: order.createdAt,
    },
  });
}
