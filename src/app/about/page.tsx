import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  HairlineDraw,
  MediaCurtain,
  ParallaxFrame,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/MotionPrimitives';
import { CertificationsStrip } from '@/components/CertificationsShowcase';
import s from './about.module.css';

const TABLEWARE_LINEUP = [
  { src: '/images/catalog/ARE-12-PLT.webp', label: 'Areca palm leaf plate', note: 'Fallen palm sheath', href: '/products?material=areca' },
  { src: '/images/catalog/BAG-10-3CT.webp', label: 'Sugarcane meal tray', note: 'Sugarcane bagasse', href: '/products?material=bagasse' },
  { src: '/images/catalog/ARE-4-BWL.webp', label: 'Areca palm leaf bowl', note: 'Prasad & sides', href: '/products?material=areca' },
  { src: '/images/catalog/BAG-180-BWL.webp', label: 'Sugarcane bowl', note: 'Gravies & desserts', href: '/products?material=bagasse' },
  { src: '/images/catalog/CUT-SPN-140.webp', label: 'Wooden spoon', note: 'Smooth edge finish', href: '/products?category=cutlery' },
  { src: '/images/catalog/CUP-210-RIP.webp', label: 'Ripple paper cup', note: 'Insulated kraft', href: '/products?category=cup' },
];

export default function AboutPage() {
  return (
    <div className={s.page}>
      {/* 1. Calm Two-Column Editorial Hero */}
      <section className={s.hero} aria-labelledby="vision-heading">
        <div className={s.heroCopy}>
          <Reveal y={10}>
            <span className={s.eyebrow}>Our Vision</span>
          </Reveal>

          <Reveal y={14} delay={0.05} className="mt-[22px]">
            <h1 id="vision-heading" className={`${s.headline} !mt-0`}>
              A Greener Tomorrow, <em>One Dining Moment at a Time.</em>
            </h1>
          </Reveal>

          <Reveal delay={0.14} y={16}>
            <p className={s.lead}>
              Driven by a simple vision to make sustainable dining more
              accessible, convenient and thoughtfully organised, DINE DURA brings
              together nature-inspired materials, thoughtful design and
              convenient dining solutions for modern lifestyles.
            </p>
          </Reveal>

          <Reveal delay={0.22} y={14}>
            <div className={s.actions}>
              <Link href="/packs" className="btn btn-primary">
                Explore packages <ArrowRight size={17} />
              </Link>
              <Link href="/materials" className="link">
                Our materials <ArrowUpRight size={15} />
              </Link>
            </div>
          </Reveal>

          <HairlineDraw delay={0.26} className="h-px w-full bg-line mt-11" />
          <Reveal delay={0.3} y={12}>
            <div className={`${s.signature} !mt-5 !pt-0 !border-t-0`}>
              <strong>Dr. Uma Devi</strong>
              <span>Founder &middot; Dine Dura</span>
            </div>
          </Reveal>
        </div>

        <MediaCurtain immediate delay={0.08} className={s.heroMedia}>
          <img
            src="/images/atelier/meal-mixed.webp"
            alt="Arranged Dine Dura Areca palm-leaf plate, sugarcane bagasse plate and bowl, kraft ripple cups, and wooden cutlery on folded linen"
          />
        </MediaCurtain>
      </section>

      {/* 2. Full-Bleed Editorial Motto Band */}
      <section className={s.mottoBand} aria-label="Brand motto">
        <Reveal y={24}>
          <blockquote>
            &ldquo;Thoughtful Choices. A Better Way to Dine. A Better Tomorrow.&rdquo;
          </blockquote>
        </Reveal>
        <Reveal delay={0.14} y={12}>
          <p>Dr. Uma Devi &middot; Founder, Dine Dura</p>
        </Reveal>
      </section>

      {/* 3. Flush Studio Product Collection */}
      <section className={s.collection}>
        <div className={`${s.sectionHead} !border-b-0 !pb-6`}>
          <div>
            <Reveal y={12}>
              <span className={s.eyebrow}>What we serve</span>
            </Reveal>
            <Reveal y={18} delay={0.06}>
              <h2>Honest tableware, clearly packed.</h2>
            </Reveal>
          </div>
          <Reveal delay={0.12} y={12}>
            <Link href="/products" className="link">
              View all products <ArrowUpRight size={16} />
            </Link>
          </Reveal>
        </div>
        <HairlineDraw className="h-px w-full bg-line mb-8" />

        <StaggerGroup className={s.productGrid} stagger={0.055}>
          {TABLEWARE_LINEUP.map((item) => (
            <StaggerItem key={item.label}>
              <Link href={item.href} className={s.productTile}>
                <div className={s.tilePhoto}>
                  <img src={item.src} alt={item.label} />
                </div>
                <div className={s.tileTitle}>{item.label}</div>
                <div className={s.tileMeta}>{item.note}</div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* 4. Three Service Pillars — Hairline Draw + Stagger */}
      <StaggerGroup className={s.pillars} stagger={0.09}>
        {[
          {
            num: '01',
            title: 'Ready-to-use occasion packs',
            desc: 'From a travel meal for four to a pooja or function for fifty, every box arrives pre-counted so you never guess quantities.',
          },
          {
            num: '02',
            title: 'Waste bag always included',
            desc: 'Every published package carries a sized waste disposal bag inside the set so post-meal cleanup is planned from the start.',
          },
          {
            num: '03',
            title: 'Material clarity first',
            desc: 'We separate sugarcane bagasse fibre from areca palm-leaf items and list exact sizes, materials and counts before you order.',
          },
        ].map((p, idx) => (
          <StaggerItem key={p.num} className={`${s.pillar} !border-t-0 !pt-0`}>
            <HairlineDraw delay={idx * 0.08} className="h-px w-full bg-line mb-5" />
            <span className={s.pillarNum}>{p.num}</span>
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
          </StaggerItem>
        ))}
      </StaggerGroup>

      {/* 5. Real Meal Scene — Continuous Parallax */}
      <section className={s.inUseBand}>
        <ParallaxFrame offset={26} className={s.inUseMedia}>
          <img
            src="/images/atelier/scene-meal.webp"
            alt="Pulao, raita and grilled skewers served on a Dine Dura Areca palm-leaf plate and bowl alongside a kraft cup and wooden cutlery"
            className="w-full h-full object-cover"
          />
        </ParallaxFrame>
        <div className={s.inUseCopy}>
          <Reveal y={12}>
            <span className={s.eyebrow}>Made for real meals</span>
          </Reveal>
          <Reveal y={18} delay={0.06}>
            <h2>Planned around the people coming to your table.</h2>
          </Reveal>
          <Reveal delay={0.14} y={14}>
            <p>
              Compare Classic bagasse, Elite areca, or Eco Fusion editions for your
              occasion — or build a custom kit for larger gatherings and bulk
              events with exact counts calculated automatically.
            </p>
            <div className={s.actions}>
              <Link href="/build-your-pack" className="btn btn-primary">
                Build a custom pack <ArrowRight size={17} />
              </Link>
              <Link href="/packs" className="link">
                Browse all packs
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
      <CertificationsStrip />
    </div>
  );
}
