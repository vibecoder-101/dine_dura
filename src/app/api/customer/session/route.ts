import { z } from 'zod';
import { sameOrigin } from '@/lib/admin-access';
import { authenticate, currentCustomer, endSession } from '@/lib/customer';
const fields = z.object({
  action: z.enum(['login', 'register']),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).max(128),
  name: z.string().trim().min(2).max(100).optional(),
});
export async function GET() {
  const user = await currentCustomer();
  return Response.json(
    { customer: user && { name: user.name, email: user.email } },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  const result = fields.safeParse(await req.json().catch(() => null));
  if (!result.success)
    return Response.json(
      { error: 'Enter a valid email and a password of 12 to 128 characters.' },
      { status: 400 },
    );
  const { action, name, email, password } = result.data;
  if (action === 'register' && !name)
    return Response.json({ error: 'Enter your full name.' }, { status: 400 });
  const user = await authenticate(
    email,
    password,
    action === 'register' ? name : undefined,
  );
  if (!user)
    return Response.json(
      {
        error:
          action === 'register'
            ? 'Account creation failed. Try signing in or try again later.'
            : 'Check your email and password. After repeated attempts, wait 10 minutes.',
      },
      { status: 401 },
    );
  return Response.json({ ok: true });
}
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  await endSession();
  return Response.json({ ok: true });
}
