import type { HomePack } from '@/lib/homePacks';
import { CustomPack } from './home/CustomPack';
import { GuestPicker } from './home/GuestPicker';
import { PackFinishes } from './home/PackFinishes';
import { PackOpener } from './home/PackOpener';
import { HeroShowcase } from './HeroShowcase';
import { HairlineDraw } from './MotionPrimitives';
import { OccasionPicker, type OccasionPackData } from './OccasionPicker';

type Occasion = { slug: string; shortTitle: string; image: string };

export function HomeShowcase({
  occasions,
  packs,
  range,
}: {
  occasions: Occasion[];
  packs: OccasionPackData[];
  range: HomePack[];
}) {
  const featured = packs.find((p) => p.occasion === 'meal');
  return (
    <div className="storefront">
      <HeroShowcase
        featured={
          featured
            ? {
                slug: featured.slug,
                guests: featured.guests,
                price: featured.price,
              }
            : undefined
        }
      />
      <HairlineDraw className="h-px w-full bg-line" />
      <OccasionPicker
        choices={occasions.map((o) => ({
          ...o,
          pack: packs.find((p) => p.occasion === o.slug),
        }))}
      />
      {range.length > 0 && (
        <>
          <PackOpener packs={range} />
          <GuestPicker packs={range} />
          <PackFinishes packs={range} />
        </>
      )}
      <HairlineDraw className="h-px w-full bg-line" />
      <CustomPack />
    </div>
  );
}
