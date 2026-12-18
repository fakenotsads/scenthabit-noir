import { NextResponse } from 'next/server';
import { all, findOne, insert, update, ensureSeed } from '../../../lib/db';
import { getSession } from '../../../lib/auth';
import { sendDiscordEmbed } from '../../../lib/discord';

export const dynamic = 'force-dynamic';
const err = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

// Public shape of a review — never any user id / secret fields.
const pub = (r) => ({
  id: r.id,
  slug: r.slug,
  productName: r.productName,
  brand: r.brand,
  name: r.name,
  username: r.username,
  orderCode: r.orderCode,
  rating: r.rating,
  text: r.text,
  photo: r.photo || '',
  hidden: r.hidden === true,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt || r.createdAt,
  verified: true,
});

export async function GET(req) {
  await ensureSeed();
  const url = new URL(req.url);
  const slug = url.searchParams.get('slug');
  const mine = url.searchParams.get('mine');
  const reviews = await all('reviews');

  if (mine) {
    const session = await getSession();
    if (!session) return err('Please login first', 401);
    return NextResponse.json({
      reviews: reviews.filter((r) => r.userId === session.uid).map(pub),
    });
  }

  if (!slug) return err('Product slug required');
  const visible = reviews
    .filter((r) => r.slug === slug && r.hidden !== true)
    .sort((a, b) => b.createdAt - a.createdAt);
  const count = visible.length;
  const avg = count ? Math.round((visible.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
  return NextResponse.json({ reviews: visible.map(pub), summary: { count, avg } });
}

export async function POST(req) {
  await ensureSeed();
  const session = await getSession();
  if (!session) return err('Please login to write a review', 401);
  const user = await findOne('users', (u) => u.id === session.uid);
  if (!user) return err('Please login again', 401);
  const body = await req.json().catch(() => ({}));

  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return err('Please choose a star rating (1–5)');
  }
  const text = String(body.text || '').trim();
  if (text.length < 2) return err('Please write a few words about the perfume');
  if (text.length > 500) return err('Review is too long (max 500 characters)');

  // Optional review photo. No blob storage on this stack, so the client
  // compresses to a small JPEG data URL (max 900px) and we store it in
  // Mongo with a strict cap: ~300k chars ≈ 225KB binary per photo.
  // body.photo === undefined keeps the existing photo on edit,
  // '' removes it, a data URL replaces it. Magic bytes are checked so
  // a renamed non-image cannot be stored/served as a photo.
  let photo; // undefined = keep existing
  if (body.photo !== undefined) {
    photo = String(body.photo || '');
    if (photo) {
      const m = photo.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
      if (!m) return err('Photo must be a JPG, PNG or WebP image');
      if (photo.length > 300000) return err('Photo is too large (max ~225KB after compression)');
      const head = Buffer.from(m[2].slice(0, 24), 'base64');
      const magicOk =
        (m[1] === 'jpeg' && head[0] === 0xff && head[1] === 0xd8) ||
        (m[1] === 'png' && head[0] === 0x89 && head[1] === 0x50) ||
        (m[1] === 'webp' && head.toString('ascii', 0, 4) === 'RIFF' && head.toString('ascii', 8, 12) === 'WEBP');
      if (!magicOk) return err('That file is not a valid image');
    }
  }

  // Verified buyer only: the order must belong to this user and contain
  // the product being reviewed. One review per product per order (editable).
  const order = await findOne('orders', (o) => o.id === body.orderId);
  if (!order) return err('Order not found', 404);
  if (order.userId !== user.id) return err('You can only review products from your own orders', 403);
  if (order.status === 'cancelled') return err('Cancelled orders cannot be reviewed');
  const item = (order.items || []).find(
    (i) => i.productId === body.productId || i.slug === body.slug,
  );
  if (!item) return err('That product is not in this order');

  const existing = await findOne('reviews', (r) =>
    r.userId === user.id && r.orderId === order.id && r.slug === item.slug);
  const data = {
    productId: item.productId,
    slug: item.slug,
    productName: item.name,
    brand: item.brand || '',
    userId: user.id,
    name: user.name || '',
    username: user.username || '',
    orderId: order.id,
    orderCode: order.code,
    rating,
    text,
    ...(photo !== undefined ? { photo } : {}),
    updatedAt: Date.now(),
  };
  const review = existing
    ? await update('reviews', existing.id, data)
    : await insert('reviews', { ...data, hidden: false, createdAt: Date.now() });
  // Discord notification for NEW reviews only (edits stay silent; own
  // webhook with fallback; never throws / never fails the review).
  if (!existing) {
    await sendDiscordEmbed('review', { ...review, customerName: user.name || review.name });
  }
  return NextResponse.json({ review: pub(review) });
}
