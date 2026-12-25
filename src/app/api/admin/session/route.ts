import { sameOrigin, signIn, signOut } from '@/lib/admin-access';
export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  const body = await req.json().catch(() => null);
  if (!(await signIn(body?.key)))
    return Response.json({ error: 'Invalid access key.' }, { status: 401 });
  return Response.json({ ok: true });
}
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  await signOut();
  return Response.json({ ok: true });
}
