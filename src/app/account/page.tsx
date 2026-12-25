import { packName } from '@/lib/catalogNames';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Package } from 'lucide-react';
import { currentCustomer } from '@/lib/customer';
import { database } from '@/lib/postgres';
import { formatINR } from '@/lib/domain';
import { AccessForm, SignOut } from './AccessForm';
import './account.css';

export const metadata = {
  title: 'My account | Dine Dura',
  robots: { index: false },
};
export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const customer = await currentCustomer();
  const checkout = (await searchParams).next === 'checkout';
  if (!customer)
    return (
      <div className="accountPage">
        <div className="accountIntro">
          <div className="accountScene">
            <Image
              src="/images/atelier/scene-meal.webp"
              fill
              unoptimized
              priority
              className="object-cover"
              alt="A garden lunch served on palm leaf tableware"
            />
          </div>
          <AccessForm checkout={checkout} />
        </div>
      </div>
    );
  const { rows } = await database().query(
    `SELECT order_number,status,total,payment_status,data->>'createdAt' AS placed,data->>'trackingRef' AS tracking,data->'items'->0->>'nameSnapshot' AS first_item,data->'items'->0->>'variantLabelSnapshot' AS first_label,jsonb_array_length(data->'items') AS lines FROM orders WHERE customer_id=$1 ORDER BY position`,
    [customer.id],
  );
  return (
    <div className="accountPage">
      <section className="accountHistory">
        <header>
          <div>
            <small>My account</small>
            <h1>{customer.name}</h1>
            <p>{customer.email}</p>
          </div>
          <SignOut />
        </header>
        {checkout && (
          <Link href="/checkout" className="btn btn-primary">
            Return to checkout <ArrowRight size={17} />
          </Link>
        )}
        <h2>Order history</h2>
        {rows.length === 0 ? (
          <div className="accountEmpty">
            <Package size={32} strokeWidth={1.4} />
            <h3>No orders yet</h3>
            <p>Orders placed while signed in will appear here.</p>
            <Link className="btn btn-primary" href="/packs">
              Shop packages <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          rows.map((o) => (
            <Link
              prefetch={false}
              key={o.order_number}
              href={'/orders/' + o.order_number}
              className="accountOrder"
            >
              <div>
                <strong>
                  {packName(o.first_item, o.first_label)}
                  {o.lines > 1 ? ' + ' + (o.lines - 1) + ' more' : ''}
                </strong>
                <p>
                  {o.order_number} ·{' '}
                  {new Date(o.placed).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <div>
                {o.status}
                {o.tracking && <p>Tracking · {o.tracking}</p>}
              </div>
              <strong>{formatINR(Number(o.total))}</strong>
              <ArrowRight size={18} />
            </Link>
          ))
        )}
      </section>
    </div>
  );
}
