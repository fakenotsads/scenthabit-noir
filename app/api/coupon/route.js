import { NextResponse } from 'next/server';
import { findOne, ensureSeed } from '../../../lib/db';

export const dynamic = 'force-dynamic';

// Coupon percent lookup so checkout can preview bundle-vs-coupon (they
// never stack; whichever discount is bigger applies). Codes are public
// marketing codes; the order API still revalidates at order creation.
export async function POST(req) {
  await ensureSeed();
  const body = await req.json().catch(() => ({}));
  const code = String(body.code || '').trim().toUpperCase();
  if (!code) return NextResponse.json({ error: 'Enter a coupon code' }, { status: 400 });
  const coupon = await findOne('coupons', (c) => c.code === code && c.active !== false);
  if (!coupon) return NextResponse.json({ error: 'Invalid coupon code' }, { status: 400 });
  return NextResponse.json({ code: coupon.code, percent: coupon.percent });
}
