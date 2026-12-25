import { OccasionPicker, type OccasionPackData } from './OccasionPicker';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { HeroShowcase } from './HeroShowcase';
import { MaterialJourney } from './MaterialJourney';
import { HairlineDraw, Reveal, ScrollDepthBand } from './MotionPrimitives';
import { CertificationsStrip } from './CertificationsShowcase';
import type { Story } from '@/lib/materialStories';

type Occasion = { slug: string; shortTitle: string; image: string };

export function HomeShowcase({
  pieces,
  occasions,
  packs,
}: {
  pieces: Story[];
  occasions: Occasion[];
  packs: OccasionPackData[];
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
      <HairlineDraw className="h-px w-full bg-line" />
      {pieces.length > 0 && <MaterialJourney pieces={pieces} />}
      <HairlineDraw className="h-px w-full bg-line" />
      <ScrollDepthBand>
        <Reveal className="bespoke" y={28}>
          <div id="custom-pack" className="contents">
            <h2>Planning a larger gathering?</h2>
            <Link href="/build-your-pack" className="btn btn-primary">
              Build a custom pack <ArrowUpRight size={20} />
            </Link>
          </div>
        </Reveal>
      </ScrollDepthBand>
      <CertificationsStrip />
    </div>
  );
}
