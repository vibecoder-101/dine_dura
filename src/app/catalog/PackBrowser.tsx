import { occasionPhotos } from '@/lib/occasionPhotos';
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

/** Everything in the box, with a count for each guest number. */
export function PackContents({ style }: { style: PlaceSetting }) {
  return (
    <ul>
      {style.contents.map((item) => (
        <li key={item.sku}>
          {item.name} <b>{item.counts.join(' / ')}</b>
        </li>
      ))}
    </ul>
  );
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
        <h2 id="cat-packs">Packs</h2>
        <p>Every pack by its exact name, with everything that is in the box.</p>
      </header>
      {sections.map(({ title, scene, occasions }, index) => {
        const group = occasions.flatMap((occasion) =>
          packs.filter((pack) => pack.occasion === occasion),
        );
        if (!group.length) return null;
        const views: Record<string, string[]> = {
          meal: ['meal-classic', 'meal-elite'],
          snacks: ['snacks-classic', 'family'],
          prasad: ['prasad', 'pooja'],
          travel: ['travel-circular', 'travel-3ct'],
        };
        const scenes = (views[scene] ?? ['pooja']).map((view) => occasionPhotos(view)[0]);
        return (
          <PlayOnView className="catSpread" key={scene}>
            <div className="catServing">
              {scenes.map((photo) => (
                <div key={photo.src}>
                  <Image src={photo.src} fill unoptimized alt={photo.alt} />
                </div>
              ))}
            </div>
            <div className="catSpecs">
              <h3><span>0{index + 1}</span>{title}</h3>
              {group.map((pack) => pack.styles.map((style) => (
                <Link
                  key={style.key}
                  href={'/pack/' + pack.slug + '?variant=' + encodeURIComponent(style.sku)}
                  className="catSpec"
                >
                  <Image src={style.poster} width={300} height={240} alt="" sizes="(max-width: 600px) 30vw, 150px" />
                  <div>
                    <h4>
                      {style.title}
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </h4>
                    <strong>
                      {pack.occasion === 'travel' && style.name + ', '}
                      {guestLabel(style.guests)}
                    </strong>
                    <PackContents style={style} />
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
