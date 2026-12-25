import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { MaterialFlow } from '@/components/materials/MaterialFlow';
import { packName, shopName, travelStyle } from '@/lib/catalogNames';
import { customerText } from '@/lib/customerCopy';
import { materialFlow } from '@/lib/materialFlow';
import { readDb } from '@/lib/store';
import type { DatabaseState } from '@/lib/types';
import s from './materials.module.css';

export const dynamic = 'force-dynamic';

/** What each material becomes, and which packs it comes in. */
function inPacks(db: DatabaseState) {
  const packs = new Map<
    string,
    { name: string; style: string; href: string; items: Set<string> }
  >();
  for (const pkg of db.packages) {
    if (pkg.publishStatus !== 'published') continue;
    for (const v of pkg.variants) {
      if (!v.active) continue;
      const name = packName(pkg.name, v.edition);
      const style = pkg.occasionSlug === 'travel' ? travelStyle(v.edition) : '';
      const pack = packs.get(name + style) ?? {
        name,
        style,
        href: `/pack/${pkg.slug}?variant=${encodeURIComponent(v.sku)}`,
        items: new Set<string>(),
      };
      v.items.forEach((item) => pack.items.add(item.productVariantId));
      packs.set(name + style, pack);
    }
  }
  const all = [...packs.values()];
  return (materialId: string) => {
    const pieces = db.products.filter(
      (p) =>
        p.materialId === materialId &&
        p.active &&
        all.some((pack) => pack.items.has(p.id)),
    );
    const found = all.filter((pack) =>
      pieces.some((p) => pack.items.has(p.id)),
    );
    return { pieces, packs: found, every: found.length === all.length };
  };
}

export default async function MaterialsPage() {
  const db = await readDb();
  const used = inPacks(db);

  return (
    <div className={s.page}>
      <MaterialFlow chapters={materialFlow} />

      <section className={s.notes} aria-labelledby="material-notes">
        <header className={s.head}>
          <h2 id="material-notes">Before you serve</h2>
          <p>
            What each material suits, and what to do with it after the meal.
          </p>
        </header>

        {db.materials.map((mat) => {
          const chapter = materialFlow.find((c) => c.slug === mat.slug);
          const { pieces, packs, every } = used(mat.id);
          return (
            <article key={mat.id} id={mat.slug} className={s.note}>
              {chapter ? (
                <div className={s.picture} style={{ background: chapter.tone }}>
                  <Image
                    src={`/images/materials/${chapter.key}.webp`}
                    alt={chapter.shown}
                    width={1200}
                    height={960}
                    sizes="(max-width: 900px) 92vw, 40vw"
                  />
                </div>
              ) : (
                <h3 className={s.aside}>{shopName(mat.name)}</h3>
              )}
              <div className={s.body}>
                {chapter && <h3>{chapter.word}</h3>}
                <p className={s.story}>{customerText(mat.description)}</p>

                {mat.safetyNotice && (
                  <div className={s.safety}>
                    <ShieldAlert size={22} aria-hidden="true" />
                    <div>
                      <h4>Safety note</h4>
                      <p>{customerText(mat.safetyNotice)}</p>
                      {mat.id === 'mat-areca' && (
                        <a
                          href="https://www.accessdata.fda.gov/cms_ia/importalert_1139.html"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Read the FDA import alert
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <dl className={s.facts}>
                  <div>
                    <dt>How to use</dt>
                    <dd>{customerText(mat.useGuidance)}</dd>
                  </div>
                  <div>
                    <dt>After use</dt>
                    <dd>{customerText(mat.disposalGuidance)}</dd>
                  </div>
                  <div>
                    <dt>Pieces</dt>
                    <dd>
                      <ul>
                        {pieces.map((p) => (
                          <li key={p.id}>{shopName(p.name)}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>

                <div className={s.packs}>
                  <h4>{every ? 'Comes in every pack' : 'Comes in'}</h4>
                  {every ? (
                    <Link href="/packs">
                      See all packs <ArrowRight size={15} />
                    </Link>
                  ) : (
                    packs.map((pack) => (
                      <Link key={pack.href} href={pack.href}>
                        {pack.name}
                        {pack.style && <small>{pack.style}</small>}
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
