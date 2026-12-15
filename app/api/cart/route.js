import { NextResponse } from 'next/server';
import { findOne, insert, update, ensureSeed } from '../../../lib/db';
import { getSession } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

// Saves the logged-in customer's cart so admin can see abandoned carts.
export async function POST(req) {
  await ensureSeed();
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false });
  const user = await findOne('users', (u) => u.id === session.uid);
  if (!user || user.role === 'admin') return NextResponse.json({ ok: false });
  const body = await req.json().catch(() => ({}));
  const items = Array.isArray(body.items) ? body.items : [];
  const data = {
    userId: user.id, name: user.name, username: user.username, phone: user.phone,
    items, total: Number(body.total) || 0, updatedAt: Date.now(),
  };
  const existing = await findOne('carts', (c) => c.userId === user.id);
  if (existing) await update('carts', existing.id, data);
  else await insert('carts', data);
  return NextResponse.json({ ok: true });
}
