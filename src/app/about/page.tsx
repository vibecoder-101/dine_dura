import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PlayOnView } from '@/components/PlayOnView';
import s from './about.module.css';

export const metadata = {
  title: 'About Dine Dura',
  description: 'Meet Dine Dura, discover our areca palm and sugarcane tableware, and see how we put together occasion packs for Indian gatherings.',
};

const materials = [
  {
    name: 'Areca palm leaf',
    image: 'ARE-12-PLT',
    alt: 'Warm brown streaks across a round areca plate',
    text: 'Each plate begins as a fallen leaf sheath. Cleaning, drying and pressing it into shape leaves the natural grain visible. Look closely and you’ll see how it varies from plate to plate.',
    filter: 'areca',
  },
  {
    name: 'Sugarcane bagasse',
    image: 'BAG-10-3CT',
    alt: 'Pale moulded sugarcane tray with three compartments',
    text: 'After the juice is pressed from sugarcane, the fibre left behind is called bagasse. It can be moulded into shapes like this tray, with separate spaces for rice, dal and a side.',
    filter: 'bagasse',
  },
];

export default function AboutPage() {
  return (
    <div className={s.page}>
      <section className={s.hero} aria-labelledby="about-title">
        <div className={s.intro}>
          <span className={s.label}>About Dine Dura</span>
          <h1 id="about-title">More time at<br /><em>the table.</em></h1>
          <p>We put together tableware for Indian gatherings, from a picnic for four to a pooja for fifty. We count the plates, bowls and cutlery so the host can sit down with everyone else.</p>
          <Link className="link" href="/packs">Explore occasion packs <ArrowRight size={17} /></Link>
        </div>
        <div className={s.photo}>
          <Image src="/images/editorial/about-lunch.webp" alt="Hands passing a palm leaf plate of rice across a family lunch table" fill preload sizes="(max-width: 760px) 100vw, (min-width: 1600px) 800px, 50vw" />
        </div>
      </section>

      <figure className={s.quote}>
        <PlayOnView className={s.reveal}>
          <blockquote>“Thoughtful Choices. A Better Way to Dine. <em>A Better Tomorrow.”</em></blockquote>
        </PlayOnView>
        <figcaption>Dr. Uma Devi <span>Founder, Dine Dura</span></figcaption>
      </figure>

      <section className={s.section} aria-labelledby="materials-title">
        <div className={s.heading}>
          <div>
            <span className={s.label}>Our materials</span>
            <h2 id="materials-title">From leaf and fibre.</h2>
          </div>
          <Link className="link" href="/products">All tableware <ArrowUpRight size={16} /></Link>
        </div>
        <div className={s.pair}>
          {materials.map(item => (
            <PlayOnView className={s.reveal} key={item.filter}>
              <Link href={'/products?material=' + item.filter} className={s.material}>
                <div className={s.detail}>
                  <Image src={'/images/atelier/' + item.image + '.webp'} alt={item.alt} fill sizes="(max-width: 760px) 100vw, (min-width: 1600px) 680px, 44vw" />
                </div>
                <h3>{item.name}<ArrowUpRight size={22} /></h3>
              </Link>
              <p>{item.text}</p>
            </PlayOnView>
          ))}
        </div>
        <div className={s.note}>
          <span>Food-contact testing for our areca pieces is still pending.</span>
          <Link className="link" href="/materials#certifications">Materials and certifications <ArrowUpRight size={16} /></Link>
        </div>
      </section>

      <section className={s.example} aria-labelledby="travel-title">
        <PlayOnView className={s.reveal}>
          <div className={s.travelPhoto}>
            <Image src="/images/occasions/travel-3ct.webp" alt="A family sharing a roadside picnic with compartment trays" fill sizes="(max-width: 760px) 100vw, (min-width: 1600px) 800px, 50vw" />
          </div>
        </PlayOnView>
        <div className={s.copy}>
          <span className={s.label}>Inside a pack</span>
          <h2 id="travel-title">Lunch for four, <em>on the road.</em></h2>
          <p>For a family picnic, we pack four three-compartment trays with a wooden fork and spoon for each person. A pocket pack of 15 tissues and a waste bag take care of the little spills and the clean-up.</p>
          <Link className="link" href="/pack/dd-travel-pack?variant=DD-TRV-4-3CT">See the Travel Pack <ArrowRight size={17} /></Link>
        </div>
      </section>
      <section className={s.close}>
        <h2>How many are coming?</h2>
        <div>
          <Link className="btn btn-primary" href="/build-your-pack">Build your pack <ArrowRight size={17} /></Link>
          <Link className="link" href="/catalog">Browse the catalog <ArrowUpRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}
