import { canReadOrder, isOwner } from '@/lib/admin-access';
import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, Lock, Package, Trash2, Truck } from 'lucide-react';
import { cartUnit, packName, shopLabel, shopName } from '@/lib/catalogNames';
import { formatINR } from '@/lib/domain';
import { findOrder } from '@/lib/store';

export const dynamic = 'force-dynamic';



export default async function OrderStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order=await findOrder(id);
  if (!order || !await canReadOrder(order)) notFound();

  const owner = await isOwner();
  const cancelled=order.status==='Cancelled'
  const TIMELINE = [order.paymentMethod==='cod'?'Confirmed':'Paid / Confirmed', 'Picking', 'Packed', 'Dispatched', 'Delivered'];
  const currentIdx = TIMELINE.indexOf(order.status);

  return (
    <div className="bg-paper min-h-screen py-12 pb-20">
      <div className="max-w-[980px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-xl bg-forest text-cream p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="badge bg-lime text-ink">
                <CheckCircle2 className="w-3.5 h-3.5" /> {order.status}
              </span>
              <h1 className="title-page mt-3">Order {order.orderNumber}</h1>
              <p className="text-sm text-cream-muted mt-1">
                Placed on {new Date(order.createdAt).toLocaleString('en-IN')}{order.trackingRef&&' / Tracking '+order.trackingRef}
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-cream-muted">{cancelled?'Cancelled order value':order.paymentStatus==='paid'?(order.paymentMethod==='cod'?'Total paid':'Simulated total'):'Total due'}</div>
              <div className="text-2xl font-bold text-lime">{formatINR(order.totalAmount)}</div>
              <div className="text-sm text-cream-muted uppercase mt-0.5">
                {order.paymentMethod} · {cancelled?'No payment due':order.paymentStatus}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-5 gap-2">
            {TIMELINE.map((step, i) => {
              const done = i <= currentIdx;
              return (
                <div
                  key={step}
                  className={`rounded-lg px-2.5 py-2 text-xs font-semibold text-center border ${
                    done
                      ? 'bg-lime/15 border-lime text-lime'
                      : 'border-white/20 text-cream-muted'
                  }`}
                >
                  {step}
                </div>
              );
            })}
          </div>
        </div>

        {/* Immutable Order Snapshot */}
        <div className="card p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="title-card text-ink flex items-center gap-2">
              <Package className="w-5 h-5 text-leaf" /> Your order contents
            </h2>
            <span className="text-xs text-muted inline-flex items-center gap-1">
              <Lock className="w-3 h-3" /> As ordered
            </span>
          </div>

          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="rounded-lg border border-line overflow-hidden">
                <div className="px-4 py-3 bg-paper flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-ink">
                      {item.quantity / cartUnit(item)}× {item.lineType === 'addon' ? shopName(item.nameSnapshot) : packName(item.nameSnapshot, item.variantLabelSnapshot)}
                    </div>
                    <div className="text-xs text-muted">{shopLabel(item.variantLabelSnapshot)} · SKU {item.sku}</div>
                  </div>
                  <div className="font-bold text-base text-ink">{formatINR(item.lineTotalSnapshot)}</div>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  {item.components.map((c, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg px-3 py-2 flex items-center justify-between ${
                        c.isLiner ? 'bg-clay-tint text-clay font-semibold' : 'bg-paper text-ink'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        {c.isLiner && <Trash2 className="w-3.5 h-3.5 shrink-0" />}
                        <span>{shopName(c.nameSnapshot)}</span>
                      </span>
                      <span className="font-bold ml-2 shrink-0">× {c.quantitySnapshot}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-line grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <div className="font-semibold text-ink mb-1.5 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-leaf" /> Delivery address
              </div>
              <div className="text-ink leading-relaxed">
                <div className="font-semibold">{order.customer.name} · {order.customer.phone}</div>
                <div>{order.delivery.address}</div>
                <div>{order.delivery.city}, {order.delivery.state} — {order.delivery.pincode}</div>
                <div className="text-leaf font-medium mt-1">Est. {order.delivery.estimatedDays}</div>
              </div>
            </div>
            <div className="space-y-1 text-right">
              <div>Subtotal: <strong>{formatINR(order.subtotal)}</strong></div>
              {order.discountAmount > 0 && (
                <div className="text-leaf">Discount: <strong>-{formatINR(order.discountAmount)}</strong></div>
              )}
              <div>GST: <strong>{formatINR(order.gstAmount)}</strong></div>
              <div>Shipping: <strong>{order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}</strong></div>
              <div className="text-base font-bold text-ink pt-1">Total: {formatINR(order.totalAmount)}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 justify-between">
          <Link href="/packs" className="btn btn-outline">
            Continue shopping
          </Link>
          {owner && (
            <Link href="/admin" className="btn btn-primary">
              View picking list in admin console
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
