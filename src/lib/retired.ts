import type { DatabaseState } from './types';

/**
 * Dine Dura sells packs for a group only. The one-person pack stays in the
 * database, because past orders point to it, but nobody can see or buy it.
 */
const RETIRED_OCCASIONS = new Set(['individual']);
const RETIRED_VARIANTS = new Set(['var-solo-1']);

export function isRetired(item: { occasionSlug: string }) {
  return RETIRED_OCCASIONS.has(item.occasionSlug);
}

export function withoutRetired(db: DatabaseState): DatabaseState {
  return {
    ...db,
    packages: db.packages.filter((pack) => !isRetired(pack)),
    occasions: db.occasions.filter((o) => !RETIRED_OCCASIONS.has(o.slug)),
  };
}

/** Carts saved in a browser may still hold single pieces or the solo pack. */
export function stillSold(line: { lineType: string; packageVariantId?: string }) {
  return line.lineType === 'package' && !RETIRED_VARIANTS.has(line.packageVariantId ?? '');
}
