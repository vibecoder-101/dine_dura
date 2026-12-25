import { currentCustomer } from './customer';
import { cookies } from 'next/headers';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

const runtime = globalThis as typeof globalThis & {
  ddSessions?: Map<string, number>;
};
const sessions = (runtime.ddSessions ??= new Map<string, number>());
const cookieName = 'dd_owner';
const lifetime = 8 * 3600;

export async function isOwner() {
  const token = (await cookies()).get(cookieName)?.value;
  return !!token && (sessions.get(token) ?? 0) > Date.now();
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
  const jar = await cookies();
  sessions.delete(jar.get(cookieName)?.value ?? '');
  jar.delete(cookieName);
}
export async function signIn(key: unknown) {
  const expected = process.env.DINE_DURA_ADMIN_KEY;
  if (
    !expected ||
    expected.length < 24 ||
    typeof key !== 'string' ||
    Buffer.byteLength(key) !== Buffer.byteLength(expected) ||
    !timingSafeEqual(Buffer.from(key), Buffer.from(expected))
  )
    return false;
  await signOut();
  for (const [id, until] of sessions)
    if (until <= Date.now()) sessions.delete(id);
  const token = randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + lifetime * 1000);
  (await cookies()).set(cookieName, token, {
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
