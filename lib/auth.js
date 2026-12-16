import crypto from 'crypto';
import { cookies } from 'next/headers';

const SECRET = process.env.SESSION_SECRET || 'dev-only-secret-change-in-vercel';
export const normPhone = (p) => {
  let s = String(p || '').replace(/[\s-]/g, '');
  if (s.startsWith('+880')) s = '0' + s.slice(4);
  if (s.startsWith('880') && s.length === 13) s = '0' + s.slice(3);
  return s;
};

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const calc = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(calc));
}

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
export function signToken(payload, days) {
  const body = b64({ ...payload, exp: Date.now() + days * 864e5 });
  const sig = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}
export function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expect = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  if (sig.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    return payload.exp > Date.now() ? payload : null;
  } catch { return null; }
}

export async function setSessionCookie(payload, remember) {
  const days = remember ? 30 : 0.5;
  const jar = await cookies();
  jar.set('noir_session', signToken(payload, days), {
    httpOnly: true, sameSite: 'lax', path: '/',
    ...(remember ? { maxAge: 30 * 86400 } : {}),
  });
}
export async function clearSessionCookie() {
  (await cookies()).delete('noir_session');
}
export async function getSession() {
  const jar = await cookies();
  return verifyToken(jar.get('noir_session')?.value);
}
export const publicUser = (u) => u && ({
  id: u.id, name: u.name, username: u.username, phone: u.phone,
  email: u.email || '', address: u.address || '', district: u.district || '', role: u.role || 'customer',
});
