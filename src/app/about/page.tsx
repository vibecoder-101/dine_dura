import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/MotionPrimitives';
import { PackJourney } from '@/components/PackJourney';
import { PlayOnView } from '@/components/PlayOnView';
import s from './about.module.css';

export const metadata = {
  title: 'About Dine Dura',
  description:
    'Our vision, what goes into a Dine Dura pack, and how areca palm leaf and sugarcane fibre become a counted box of tableware for your guests.',
};

const occasions = [
  {
    photo: 'meal-classic-3',
    alt: 'A family sharing dinner at home on white sugarcane plates',
    title: 'Family Meals',
    href: '/packs?occasion=meal',
  },
  {
    photo: 'snacks-classic',
    alt: 'Children eating birthday snacks from sugarcane plates',
    title: 'Birthdays & Snacks',
    href: '/packs?occasion=snacks',
  },
  {
    photo: 'distribution',
    alt: 'A volunteer serving prasadam in a temple courtyard',
    title: 'Pooja & Prasad',
    href: '/packs?occasion=prasad',
  },
  {
    photo: 'travel-circular',
    alt: 'A family eating lunch by a lake on round sugarcane plates',
    title: 'Travel & Picnics',
    href: '/packs?occasion=travel',
  },
];

const ways = [
  {
    title: 'Pick a Ready Pack',
    text: 'Choose the occasion, the material and the number of guests. The price and full contents are on every pack.',
    link: 'Shop packs',
    href: '/packs',
  },
  {
    title: 'Ask for a Custom Pack',
    text: 'Tell us your guest count and the pieces you want. We reply with one price for the whole pack.',
    link: 'Plan a custom pack',
    href: '/build-your-pack',
  },
  {
    title: 'See the Full Catalogue',
    text: 'Every pack on one page, with what it is made from. You can also download it to share.',
    link: 'Open the catalogue',
    href: '/catalog',
  },
];

function Swoosh() {
  return (
    <svg className={s.swoosh} viewBox="0 0 300 24" aria-hidden="true">
      <path d="M0 23C72 5 196-7 300 18 200 3 92 6 0 23Z" />
    </svg>
  );
}

export default function AboutPage() {
  return (
    <div className={s.page}>
      <section className={s.vision} aria-labelledby="about-title">
        <picture>
          <source media="(max-width: 899px)" srcSet="/images/about/vision-phone.webp" width={710} height={780} />
          {/* eslint-disable-next-line @next/next/no-img-element -- a different crop on phones needs <picture> */}
          <img
            src="/images/about/vision.webp"
            width={1599}
            height={902}
            fetchPriority="high"
            alt="A desk with palm leaf and sugarcane tableware under a framed quote: Thoughtful Choices. A Better Way to Dine. A Better Tomorrow."
          />
        </picture>
        <div className={s.visionCopy}>
          <span className={s.pill}>Our Vision</span>
          <h1 id="about-title">
            A Greener Tomorrow, <span>One Dining Moment at a Time.</span>
          </h1>
          <Swoosh />
          <p className={s.lead}>
            Driven by a simple vision to make sustainable dining more accessible,
            convenient and thoughtfully organised, DINE DURA brings together
            nature-inspired materials, thoughtful design and convenient dining
            solutions for modern lifestyles.
          </p>
          <div className={s.founder}>
            <strong>Dr. Uma Devi</strong>
            <span className={s.pill}>Founder &ndash; Dine Dura</span>
          </div>
        </div>
      </section>

      <section className={s.split} aria-labelledby="about-what">
        <Reveal y={20}>
          <span className={s.pill}>What We Do</span>
          <h2 id="about-what">Complete Packs, Counted for Your Guests.</h2>
          <Swoosh />
          <p className={s.lead}>
            We pack tableware for a whole gathering in one box. Each pack is
            counted for a set number of guests, from 4 to 50, with plates or
            trays, wooden cutlery, napkins or tissues and a waste bag. You choose
            the occasion and we do the counting.
          </p>
        </Reveal>
        <Reveal delay={0.08} y={24}>
          <div className={s.frame}>
            <Image
              src="/images/occasions/meal-mixed-2.webp"
              alt="A family meal with stacks of palm leaf plates, sugarcane plates and bowls, paper cups and wooden cutlery on the table"
              fill
              sizes="(max-width: 899px) 92vw, 48vw"
            />
          </div>
        </Reveal>
      </section>

      <section className={s.make} aria-labelledby="about-how">
        <Reveal y={18}>
          <header>
            <span className={s.pill}>How We Make It Happen</span>
            <h2 id="about-how">Two Plants, One Box.</h2>
            <Swoosh />
            <p>
              Follow the green cord for sugarcane and the brown cord for areca palm
              leaf. They meet where Dine Dura packs your order.
            </p>
          </header>
        </Reveal>
        <PackJourney />
      </section>

      <section className={s.fit} aria-labelledby="about-fit">
        <Reveal y={18}>
          <header>
            <span className={s.pill}>Who We Pack For</span>
            <h2 id="about-fit">A Pack for Every Gathering.</h2>
            <Swoosh />
          </header>
        </Reveal>
        <PlayOnView className={s.photos}>
          {occasions.map((item) => (
            <Link key={item.photo} href={item.href}>
              <span className={s.frame}>
                <Image
                  src={'/images/occasions/' + item.photo + '.webp'}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 899px) 46vw, 23vw"
                />
              </span>
              <h3>
                {item.title} <ArrowRight size={18} aria-hidden="true" />
              </h3>
            </Link>
          ))}
        </PlayOnView>
      </section>

      <section className={s.close} aria-labelledby="about-start">
        <svg className={s.wave} viewBox="0 0 1600 130" preserveAspectRatio="none" aria-hidden="true">
          <path className={s.gold} d="M0 18C230 120 520 92 800 88 1100 84 1390 130 1600 34V130H0Z" />
          <path className={s.green} d="M0 32C230 130 520 102 800 98 1100 94 1390 138 1600 46V131H0Z" />
        </svg>
        <div>
          <Reveal y={18}>
            <h2 id="about-start">Three Ways to Start.</h2>
            <ul>
              {ways.map((way) => (
                <li key={way.href}>
                  <h3>{way.title}</h3>
                  <p>{way.text}</p>
                  <Link href={way.href}>
                    {way.link} <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
