import { NextResponse } from 'next/server';
import { all, findOne, insert, update, ensureSeed } from '../../../lib/db';
import { hashPassword, verifyPassword, normPhone, setSessionCookie, clearSessionCookie, getSession, publicUser } from '../../../lib/auth';
import { findDistrict } from '../../../lib/districts';
import { sendDiscordEmbed } from '../../../lib/discord';

export const dynamic = 'force-dynamic';
const err = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

async function seedAdmin(identifier, password) {
  const adminPhone = normPhone(process.env.ADMIN_PHONE || '01610844204');
  const adminPass = process.env.ADMIN_PASSWORD;
  if (!adminPass) return null;
  const idOk = normPhone(identifier) === adminPhone || String(identifier).toLowerCase() === 'admin';
  if (!idOk || password !== adminPass) return null;
  let admin = await findOne('users', (u) => u.role === 'admin');
  // Existing admin: sync login fields only, so profile edits (name,
  // email, address, district) survive every login instead of being
  // reset to defaults. Defaults are inserted only for a new admin.
  const sync = { username: 'admin', phone: adminPhone, role: 'admin', passwordHash: hashPassword(adminPass) };
  admin = admin ? await update('users', admin.id, sync) : await insert('users', { ...sync, name: 'Admin', email: '', address: '', district: '', createdAt: Date.now() });
  return admin;
}

export async function POST(req) {
  await ensureSeed();
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  if (action === 'register') {
    const name = String(body.name || '').trim();
    const username = String(body.username || '').trim().toLowerCase();
    const phone = normPhone(body.phone);
    const password = String(body.password || '');
    if (!name) return err('Name is required');
    if (!username) return err('Username is required');
    if (!/^01\d{9}$/.test(phone)) return err('Enter a valid phone number (01XXXXXXXXX)');
    if (password.length < 6) return err('Password must be at least 6 characters');
    const users = await all('users');
    if (users.some((u) => u.username === username)) return err('Username already taken');
    if (users.some((u) => u.phone === phone)) return err('Phone number already registered — please login');
    const user = await insert('users', {
      name, username, phone, email: String(body.email || '').trim(), address: '', district: '',
      role: 'customer', passwordHash: hashPassword(password), createdAt: Date.now(),
    });
    await setSessionCookie({ uid: user.id, role: 'customer' }, body.remember !== false);
    // Discord notification (no-op without DISCORD_WEBHOOK_URL; never
    // throws, so it can never fail a registration).
    await sendDiscordEmbed('account', user);
    return NextResponse.json({ user: publicUser(user) });
  }

  if (action === 'login') {
    const identifier = String(body.identifier || '').trim();
    const password = String(body.password || '');
    if (!identifier || !password) return err('Phone/username and password required');
    let user = await seedAdmin(identifier, password);
    if (!user) {
      const users = await all('users');
      user = users.find((u) => u.username === identifier.toLowerCase() || u.phone === normPhone(identifier));
      if (!user || !verifyPassword(password, user.passwordHash)) return err('Wrong phone/username or password', 401);
    }
    await setSessionCookie({ uid: user.id, role: user.role || 'customer' }, !!body.remember);
    return NextResponse.json({ user: publicUser(user) });
  }

  if (action === 'logout') {
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  }

  if (action === 'updateProfile') {
    const session = await getSession();
    if (!session) return err('Please login first', 401);
    const patch = {
      name: String(body.name || '').trim(),
      email: String(body.email || '').trim(),
      address: String(body.address || '').trim(),
      district: findDistrict(body.district) || '',
    };
    if (!patch.name) return err('Name is required');
    const user = await update('users', session.uid, patch);
    return NextResponse.json({ user: publicUser(user) });
  }

  return err('Unknown action');
}

export async function GET() {
  await ensureSeed();
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null });
  const user = await findOne('users', (u) => u.id === session.uid);
  return NextResponse.json({ user: publicUser(user) });
}
