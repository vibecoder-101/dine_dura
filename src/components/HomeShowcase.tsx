import { OccasionPicker } from './OccasionPicker';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { HeroFilm } from './HeroFilm';
import { MaterialJourney } from './MaterialJourney';
import type { Story } from '@/lib/materialStories';
import { Explore3D } from './Explore3D';
import { ProductPhoto } from './TableSetting';

type Pack = { slug: string; occasion: string; guests: string; price: string };
type Occasion = { slug: string; shortTitle: string; image: string };

export function HomeShowcase({
  pieces,
  occasions,
  packs,
}: {
  pieces: Story[];
  occasions: Occasion[];
  packs: Pack[];
}) {
  const featured = packs.find((p) => p.occasion === 'meal');
  return (
    <div className="storefront">
      <section className="canopy gardenHero">
        <Image
          src="/images/editorial/garden.jpg"
          alt=""
          fill
          unoptimized
          priority
          className="fronds"
        />
        <HeroFilm />
        <div className="intro">
          <span className="eyeline">Plant-based tableware</span>
          <h1>
            Gather around
            <br />
            <em>a greener table.</em>
          </h1>
          <p>
            Tableware made from sugarcane fibre and fallen palm leaves. Choose a
            ready-to-serve pack for your next gathering.
          </p>
          <div className="heroActions">
            <Link href="/packs">
              Shop packages <ArrowRight size={19} />
            </Link>
            <a href="#how-its-made" className="makingLink">
              How it’s made <ArrowRight size={17} />
            </a>
          </div>
        </div>
        {featured && (
          <Link className="heroPick" href={'/pack/' + featured.slug}>
            <div className="pickPhoto">
              <ProductPhoto
                src="/images/real/plate-areca-12in.jpg"
                name="Areca dinner plate"
              />
            </div>
            <div>
              <span>Meal party pack</span>
              <small>
                {featured.guests.replace('Persons', 'guests')} &nbsp; &middot;
                &nbsp; {featured.price}
              </small>
            </div>
            <ArrowUpRight size={22} />
          </Link>
        )}
        <Explore3D family="areca-palm-leaf" />
      </section>
      <OccasionPicker
        choices={occasions.map((o) => ({
          ...o,
          pack: packs.find((p) => p.occasion === o.slug),
        }))}
      />
      {pieces.length > 0 && <MaterialJourney pieces={pieces} />}
      <div className="bespoke" id="custom-pack">
        <h2>Planning a larger gathering?</h2>
        <Link href="/build-your-pack">
          Build a custom pack <ArrowUpRight size={20} />
        </Link>
      </div>
    </div>
  );
}
