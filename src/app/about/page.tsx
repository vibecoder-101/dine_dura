import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Explore3D } from '@/components/Explore3D';

export default function AboutPage() {
  return (
    <div className="storefront">
      <section className="grid md:grid-cols-2 items-stretch">
        <div className="px-[10%] py-16 lg:py-28">
          <span className="eyeline">About Dine Dura</span>
          <h1 className="!text-[clamp(55px,6vw,116px)]">
            A place at <br />
            <i>every table.</i>
          </h1>
          <p>
            A roadside lunch for four needs a different set of tableware from a
            pooja for fifty. We bring the pieces together so you can plan around
            the people coming.
          </p>
          <div className="heroActions">
            <Link className="!bg-[#173b27] !text-white" href="/packs">
              Find your pack <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        <div className="relative min-h-80">
          <Image
            src="/images/editorial/meal.jpg"
            fill
            unoptimized
            alt="A shared garden table set for a gathering"
            className="object-cover"
          />
        </div>
      </section>
      <section className="grid md:grid-cols-2 bg-[#e1e6ce] items-center px-[5%] py-14 gap-8">
        <h2>What’s in the box?</h2>
        <div>
          <p>
            Each pack lists the sizes, materials and counts of the pieces
            inside, including a liner for cleanup. Look for sugarcane fibre in
            the trays and the natural grain of areca leaves in our palm plates.
          </p>
          <div className="heroActions">
            <Link href="/materials">
              Our materials <ArrowRight size={18} />
            </Link>
            <Explore3D />
          </div>
        </div>
      </section>
    </div>
  );
}
