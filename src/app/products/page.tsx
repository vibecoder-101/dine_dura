import { catalogue } from '@/lib/catalogue';
import { Catalogue } from '@/components/Catalogue';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Tableware by the piece | Dine Dura' };

export default function ProductsPage() {
  return (
    <div className="piecesPage">
      <section className="catalogBanner piecesIntro">
        <div>
          <span className="eyeline">Individual pieces</span>
          <h1 className="font-display">Tableware by the piece</h1>
          <p>Choose the sizes and quantities you need for your table.</p>
        </div>
        <Link href="/packs">
          Shop complete packs <ArrowRight size={18} />
        </Link>
      </section>
      <Catalogue products={catalogue()} />
    </div>
  );
}
