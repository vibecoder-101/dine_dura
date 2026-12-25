import { catalogue } from '@/lib/catalogue';
import { Catalogue } from '@/components/Catalogue';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Tableware by the piece | Dine Dura' };

export default async function ProductsPage() {
  return (
    <div className="piecesPage">
      <section className="catalogBanner piecesIntro">
        <div>
          <span className="eyeline">Individual pieces</span>
          <h1 className="title-page">Tableware by the piece</h1>
          <p>Choose the sizes and quantities you need for your table.</p>
        </div>
        <Link href="/packs" className="btn btn-outline">
          Shop complete packs <ArrowRight size={18} />
        </Link>
      </section>
      <Catalogue products={await catalogue()} />
    </div>
  );
}
