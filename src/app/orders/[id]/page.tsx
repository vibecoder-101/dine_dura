import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, Lock, Package, Trash2, Truck } from 'lucide-react';
import { formatINR } from '@/lib/domain';
import { readDb } from '@/lib/store';

export const dynamic = 'force-dynamic';

const TIMELINE = ['Pending Payment', 'Paid / Confirmed', 'Picking', 'Packed', 'Dispatched', 'Delivered'];

export default async function OrderStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = readDb();
  const order = db.orders.find((o) => o.id === id || o.orderNumber === id);
  if (!order) notFound();

  const currentIdx = Math.max(0, TIMELINE.indexOf(order.status));

  return (
    <div className="bg-[#F6F0E4] min-h-screen py-12 pb-20">
      <div className="max-w-[980px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-3xl bg-[#132619] text-[#F6F0E4] p-7 sm:p-9 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CFE84F] text-[#112418] px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" /> {order.status}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl mt-3">Order {order.orderNumber}</h1>
              <p className="text-xs text-[#C5D0BE] mt-1">
                Placed on {new Date(order.createdAt).toLocaleString('en-IN')} · Immutable composition snapshot saved.
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#C5D0BE]">Total Paid</div>
              <div className="text-3xl font-bold text-[#CFE84F]">{formatINR(order.totalAmount)}</div>
              <div className="text-[11px] text-[#C5D0BE] uppercase mt-0.5">
                {order.paymentMethod} · {order.paymentStatus}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-6 gap-2">
            {TIMELINE.map((step, i) => {
              const done = i <= currentIdx;
              return (
                <div
                  key={step}
                  className={`rounded-xl px-2.5 py-2 text-[10px] font-semibold text-center border ${
                    done
                      ? 'bg-[#CFE84F]/15 border-[#CFE84F] text-[#CFE84F]'
                      : 'bg-white/5 border-white/10 text-white/45'
                  }`}
                >
                  {step}
                </div>
              );
            })}
          </div>
        </div>

        {/* Immutable Order Snapshot */}
        <div className="rounded-3xl bg-white border border-[#E6DFD2] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-2xl text-[#173A24] flex items-center gap-2">
              <Package className="w-5 h-5 text-[#24532E]" /> Order Snapshot & Component Checklist
            </h2>
            <span className="text-[11px] text-[#5A6358] inline-flex items-center gap-1">
              <Lock className="w-3 h-3" /> Frozen at purchase
            </span>
          </div>

          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="rounded-2xl border border-[#ECE6DA] overflow-hidden">
                <div className="px-4 py-3 bg-[#FAF7F1] flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-[#173A24]">
                      {item.quantity}× {item.nameSnapshot}
                    </div>
                    <div className="text-xs text-[#5A6358]">{item.variantLabelSnapshot} · SKU {item.sku}</div>
                  </div>
                  <div className="font-bold text-base text-[#173A24]">{formatINR(item.lineTotalSnapshot)}</div>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {item.components.map((c, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl px-3 py-2 flex items-center justify-between ${
                        c.isLiner ? 'bg-[#F5EDE1] text-[#70401F] font-semibold' : 'bg-[#FAF8F4] text-[#2F382E]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        {c.isLiner && <Trash2 className="w-3.5 h-3.5 shrink-0" />}
                        <span className="truncate">{c.nameSnapshot}</span>
                      </span>
                      <span className="font-bold ml-2 shrink-0">× {c.quantitySnapshot}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-[#ECE6DA] grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div>
              <div className="font-bold text-[#173A24] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#24532E]" /> Delivery Address
              </div>
              <div className="text-[#3B443A] leading-relaxed">
                <div className="font-semibold">{order.customer.name} · {order.customer.phone}</div>
                <div>{order.delivery.address}</div>
                <div>{order.delivery.city}, {order.delivery.state} — {order.delivery.pincode}</div>
                <div className="text-[#24532E] font-medium mt-1">Est. {order.delivery.estimatedDays}</div>
              </div>
            </div>
            <div className="space-y-1 text-right">
              <div>Subtotal: <strong>{formatINR(order.subtotal)}</strong></div>
              {order.discountAmount > 0 && (
                <div className="text-emerald-700">Discount: <strong>-{formatINR(order.discountAmount)}</strong></div>
              )}
              <div>GST: <strong>{formatINR(order.gstAmount)}</strong></div>
              <div>Shipping: <strong>{order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}</strong></div>
              <div className="text-base font-bold text-[#173A24] pt-1">Total: {formatINR(order.totalAmount)}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 justify-between">
          <Link href="/packs" className="rounded-full border border-[#173A24] px-5 py-2.5 text-xs font-bold text-[#173A24]">
            ← Continue Shopping
          </Link>
          <Link href="/admin" className="rounded-full bg-[#173A24] text-white px-5 py-2.5 text-xs font-bold">
            View Picking List in Admin Console →
          </Link>
        </div>
      </div>
    </div>
  );
}
