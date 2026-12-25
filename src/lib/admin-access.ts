import { currentCustomer } from './customer';
import { cookies } from 'next/headers';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

const cookieName = 'dd_owner';
const lifetime = 8 * 3600;

// The hosted site runs on several servers that share no memory, so the cookie
// itself carries the sign-in: "expiry.random.signature". Only a server that knows
// the admin key can sign one, and changing the key ends every sign-in.
function adminKey() {
  const key = process.env.DINE_DURA_ADMIN_KEY;
  return key && key.length >= 24 ? key : undefined;
}
const sign = (key: string, session: string) =>
  createHmac('sha256', key).update('dd_owner:' + session).digest('hex');
function sameText(a: string, b: string) {
  const [left, right] = [Buffer.from(a), Buffer.from(b)];
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function isOwner() {
  const key = adminKey();
  const token = (await cookies()).get(cookieName)?.value;
  const parts = /^((\d{13})\.[0-9a-f]{32})\.([0-9a-f]{64})$/.exec(token ?? '');
  if (!key || !parts) return false;
  const [, session, expires, signature] = parts;
  return sameText(signature, sign(key, session)) && Number(expires) > Date.now();
}
export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  return (
    !!origin &&
    URL.canParse(origin) &&
    new URL(origin).host === req.headers.get('host') &&
    new URL(origin).protocol === new URL(req.url).protocol &&
    req.headers.get('sec-fetch-site') !== 'cross-site'
  );
}
export async function guard(req: Request) {
  if (!(await isOwner()))
    return NextResponse.json(
      { error: 'Sign in to continue.' },
      { status: 401 },
    );
  if (req.method !== 'GET' && !sameOrigin(req))
    return NextResponse.json(
      { error: 'Invalid request origin.' },
      { status: 403 },
    );
}
export async function signOut() {
  (await cookies()).delete(cookieName);
}
export async function signIn(key: unknown) {
  const expected = adminKey();
  if (!expected || typeof key !== 'string' || !sameText(key, expected))
    return false;
  const session =
    Date.now() + lifetime * 1000 + '.' + randomBytes(16).toString('hex');
  (await cookies()).set(cookieName, session + '.' + sign(expected, session), {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: lifetime,
  });
  return true;
}
export async function canReadOrder(order: {
  orderNumber: string;
  id: string;
  customerId?: string;
}) {
  if (order.customerId)
    return (
      (await currentCustomer())?.id === order.customerId || (await isOwner())
    );
  return (
    (await isOwner()) ||
    (order.id.length >= 40 &&
      (await cookies()).get('dd_' + order.orderNumber)?.value === order.id)
  );
}
