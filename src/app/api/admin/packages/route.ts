import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { validatePackageForPublishing } from '@/lib/domain';
import { generateId, withDbTransaction } from '@/lib/store';

const updatePackageSchema = z.object({
  packageId: z.string(),
  publishStatus: z.enum(['published', 'draft']).optional(),
  variantId: z.string().optional(),
  basePrice: z.number().positive().optional(),
  items: z
    .array(
      z.object({
        productVariantId: z.string(),
        quantity: z.number().int().min(1),
        mandatory: z.boolean(),
        displayLabel: z.string().optional(),
        sortOrder: z.number().int(),
      })
    )
    .optional(),
  actorRole: z
    .enum(['Super Admin', 'Catalogue Manager', 'Operations Manager', 'Customer Support'])
    .optional()
    .default('Catalogue Manager'),
});

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = updatePackageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid package update payload' }, { status: 400 });
    }

    // Role guard per Blueprint Section 11 & Acceptance Test: Support cannot alter package pricing
    if (parsed.data.actorRole === 'Customer Support') {
      return NextResponse.json(
        { error: 'Permission denied: Customer Support role cannot modify package templates or pricing.' },
        { status: 403 }
      );
    }

    const result = await withDbTransaction((db) => {
      const pkg = db.packages.find((p) => p.id === parsed.data.packageId);
      if (!pkg) {
        return { ok: false as const, status: 404, error: 'Package not found' };
      }

      // Clone for validation before committing
      const draftCopy = JSON.parse(JSON.stringify(pkg)) as typeof pkg;
      if (parsed.data.variantId) {
        const v = draftCopy.variants.find((x) => x.id === parsed.data.variantId);
        if (!v) return { ok: false as const, status: 404, error: 'Variant not found' };
        if (typeof parsed.data.basePrice === 'number') v.basePrice = parsed.data.basePrice;
        if (parsed.data.items) v.items = parsed.data.items;
      }
      if (parsed.data.publishStatus) draftCopy.publishStatus = parsed.data.publishStatus;

      // Enforce mandatory dustbin liner rule before publishing! (Acceptance Test #7)
      if (draftCopy.publishStatus === 'published') {
        const check = validatePackageForPublishing(db, draftCopy);
        if (!check.valid) {
          return {
            ok: false as const,
            status: 422,
            error: check.errors.join(' '),
            validationErrors: check.errors,
          };
        }
      }

      Object.assign(pkg, draftCopy);
      db.auditLogs.unshift({
        id: generateId('aud'),
        timestamp: new Date().toISOString(),
        actor: parsed.data.actorRole,
        role: parsed.data.actorRole,
        action: 'PACKAGE_UPDATED',
        entityType: 'package',
        entityId: pkg.id,
        summary: `Updated "${pkg.name}" (${pkg.publishStatus}). Historical order snapshots unchanged.`,
      });

      return { ok: true as const, package: pkg };
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, validationErrors: 'validationErrors' in result ? result.validationErrors : undefined },
        { status: result.status }
      );
    }

    return NextResponse.json({ package: result.package });
  } catch {
    return NextResponse.json({ error: 'Malformed JSON' }, { status: 400 });
  }
}
