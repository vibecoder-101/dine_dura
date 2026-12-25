import { writeError } from '@/lib/store';
import { z } from 'zod';
import { guard } from '@/lib/admin-access';
import { generateId, withDbTransaction } from '@/lib/store';
const text = z.string().trim().min(1).max(2500);
const schema = z
  .object({
    id: z.string(),
    name: text.max(100),
    shortName: text.max(60),
    tagline: text.max(180),
    description: text,
    sourceStory: text,
    useGuidance: text,
    disposalGuidance: text,
  })
  .strict();
export async function PATCH(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success)
    return Response.json(
      { error: 'Complete all fields and check their lengths.' },
      { status: 400 },
    );
  try {
    const found = await withDbTransaction(
      { kind: 'material', id: input.data.id },
      (db) => {
        const mat = db.materials.find((m) => m.id === input.data.id);
        if (!mat) return false;
        Object.assign(mat, input.data);
        db.auditLogs.unshift({
          id: generateId('aud'),
          timestamp: new Date().toISOString(),
          actor: 'Owner',
          role: 'Super Admin',
          action: 'MATERIAL_UPDATED',
          entityType: 'material',
          entityId: mat.id,
          summary: 'Updated guidance for ' + mat.name,
        });
        return true;
      },
    );
    return found
      ? Response.json({ ok: true })
      : Response.json({ error: 'Material missing.' }, { status: 404 });
  } catch (error) {
    return writeError(error);
  }
}
