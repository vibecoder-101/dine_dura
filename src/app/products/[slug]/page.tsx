import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { shopName } from '@/lib/catalogNames';
import { catalogue } from '@/lib/catalogue';
import { groupPieces } from '@/lib/pieceGroups';
import { readDb } from '@/lib/store';
import { PieceCard } from '@/components/Catalogue';
import { PieceDetail } from '@/components/PieceDetail';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const piece = (await catalogue()).find((p) => p.slug === slug);
  return {
    title: (piece?.name || 'Product') + ' | Dine Dura',
    description: piece?.guidance,
  };
}

export default async function Detail({ params }: Props) {
  const { slug } = await params;
  const all = await catalogue();
  const p = all.find((item) => item.slug === slug);
  if (!p) notFound();
  const groups = groupPieces(all);
  const group = groups.find((g) => g.options.some((o) => o.piece.id === p.id))!;
  const sameMaterial = (g: typeof group) =>
    Number(g.options[0].piece.material === p.material);
  const related = groups
    .filter((g) => g !== group)
    .sort((a, b) => sameMaterial(b) - sameMaterial(a))
    .slice(0, 4);
  const packs = (await readDb()).packages.filter(
    (pack) =>
      pack.publishStatus === 'published' &&
      pack.variants.some(
        (v) =>
          v.active && v.items.some((item) => item.productVariantId === p.id),
      ),
  );
  return (
    <div className="pieceWrap detailWrap">
      <nav aria-label="Breadcrumb" className="pieceCrumbs">
        <Link href="/">Home</Link>
        <ChevronRight />
        <Link href="/products">Products</Link>
        <ChevronRight />
        <span>{p.name}</span>
      </nav>
      <PieceDetail key={p.id} piece={p} group={group} />
      {packs.length > 0 && (
        <section className="piecePacks">
          <h2>Find it in a pack</h2>
          <div>
            <p>
              Selected editions include this item. Check the contents for your
              guest count.
            </p>
            {packs.map((pack) => (
              <Link key={pack.slug} href={'/pack/' + pack.slug}>
                {shopName(pack.name)} <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className="relatedPieces">
        <div className="sectionHeading">
          <h2>Complete your table</h2>
          <Link href="/products">
            All pieces <ArrowRight size={17} />
          </Link>
        </div>
        <div className="pieceGrid">
          {related.map((g) => (
            <PieceCard key={g.key} group={g} />
          ))}
        </div>
      </section>
    </div>
  );
}
