import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { PlayOnView } from '@/components/PlayOnView';
import { guestLabel, type CatalogPack, type PlaceSetting } from '@/lib/placeSettings';

const spreads = [
  { title: 'Meal Party', scene: 'meal', occasions: ['meal'] },
  { title: 'Snacks & family', scene: 'snacks', occasions: ['snacks', 'family'] },
  { title: 'Ceremonies & events', scene: 'prasad', occasions: ['prasad', 'pooja', 'function'] },
  { title: 'Travel & solo', scene: 'travel', occasions: ['travel', 'individual'] },
];

function tableware(style: PlaceSetting) {
  const parts = style.pieces.map((piece) => {
    const material = piece.kind === 'cup' ? 'paper' : piece.areca ? 'areca' : 'sugarcane';
    const kind = piece.kind === 'tray' ? '3-compartment tray' : piece.kind;
    return piece.size + ' ' + material + ' ' + kind;
  });
  if (style.spoon) parts.push(style.fork ? 'Wooden spoon and fork' : 'Wooden spoon');
  return parts;
}

export default function PackBrowser({ packs }: { packs: CatalogPack[] }) {
  const sections = [...spreads];
  const extra = packs.filter((pack) => !spreads.some((s) => s.occasions.includes(pack.occasion)));
  if (extra.length) {
    sections.push({ title: 'Other occasions', scene: 'pooja', occasions: extra.map((p) => p.occasion) });
  }

  return (
    <section className="catBrowser" aria-labelledby="cat-packs">
      <header>
        <h2 id="cat-packs">Packs by occasion</h2>
        <p>Compare tableware sizes and guest counts. Open a pack for quantities and pricing.</p>
      </header>
      {sections.map(({ title, scene, occasions }, index) => {
        const group = occasions.flatMap((occasion) =>
          packs.filter((pack) => pack.occasion === occasion),
        );
        if (!group.length) return null;
        return (
          <PlayOnView className="catSpread" key={scene}>
            <div className="catServing">
              <Image src={'/images/atelier/scene-' + scene + '.webp'} fill unoptimized alt="" />
            </div>
            <div className="catSpecs">
              <h3><span>0{index + 1}</span>{title}</h3>
              {group.map((pack) => pack.styles.map((style) => (
                <Link
                  key={style.key}
                  href={'/pack/' + pack.slug + '?variant=' + encodeURIComponent(style.sku)}
                  className="catSpec"
                >
                  <Image src={style.poster} width={150} height={165} alt="" sizes="(max-width: 600px) 30vw, 150px" />
                  <div>
                    <h4>
                      {pack.name}{pack.styles.length > 1 && ' \u00b7 ' + style.name}
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </h4>
                    <strong>{guestLabel(style.guests)}</strong>
                    <ul>
                      {tableware(style).map((piece) => <li key={piece}>{piece}</li>)}
                    </ul>
                  </div>
                </Link>
              )))}
            </div>
          </PlayOnView>
        );
      })}
    </section>
  );
}
