import React from 'react';
import { notFound } from 'next/navigation';
import { computePackageBreakdown } from '@/lib/domain';
import { readDb } from '@/lib/store';
import { PackageDetailClient } from '@/components/PackageDetailClient';

export const dynamic = 'force-dynamic';

export default async function PackageDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const { slug } = await params;
  const { variant: variantSku } = await searchParams;
  const db = await readDb();
  const pkg = db.packages.find((p) => p.slug === slug && p.publishStatus === 'published');
  if (!pkg) notFound();

  const variants = pkg.variants
    .filter((v) => v.active)
    .map((v) => {
      const b = computePackageBreakdown(db, v, 1);
      return {
        ...v,
        maxAvailablePacks: b.maxAvailablePacks,
        limitingComponent: b.limitingComponent,
        hasMandatoryLiner: b.hasMandatoryLiner,
        linerCountTotal: b.linerCountTotal,
        breakdown: b.items,
      };
    });

  return (
    <PackageDetailClient
      pkg={{ ...pkg, variants }}
      materials={db.materials}
      initialVariantSku={variantSku}
    />
  );
}
