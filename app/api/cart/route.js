import { NextResponse } from 'next/server';
import { findOne, insert, update, ensureSeed } from '../../../lib/db';
import { getSession } from '../../../lib/auth';
import { sendDiscordEmbed } from '../../../lib/discord';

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
  // Abandoned-cart Discord alert, deduped: at most once per customer
  // per 24h while the cart stays non-empty (cart saves fire on every
  // change, so without this the channel would spam). Emptying the
  // cart (or ordering, which clears it) resets the timer, so the next
  // abandoned cart alerts again.
  const DAY = 24 * 60 * 60 * 1000;
  const shouldAlert = items.length > 0
    && (!existing?.discordNotifiedAt || Date.now() - existing.discordNotifiedAt > DAY);
  if (items.length === 0) data.discordNotifiedAt = 0;
  else if (shouldAlert) data.discordNotifiedAt = Date.now();
  if (existing) await update('carts', existing.id, data);
  else await insert('carts', data);
  if (shouldAlert) await sendDiscordEmbed('cart', data);
  return NextResponse.json({ ok: true });
}
