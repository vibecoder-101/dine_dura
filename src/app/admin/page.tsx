'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FileText,
  Lock,
  Package,
  RefreshCw,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Warehouse,
} from 'lucide-react';
import { formatINR } from '@/lib/domain';
import {
  AuditLogEntry,
  ComplianceDocument,
  CustomQuoteEnquiry,
  InventoryLedgerEntry,
  Order,
  PackageTemplate,
  PackageVariant,
  ProductVariant,
} from '@/lib/types';

type Role = 'Super Admin' | 'Catalogue Manager' | 'Operations Manager' | 'Customer Support';

interface AdminOverviewData {
  metrics: {
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    lowStockCount: number;
    openQuotes: number;
    pendingDocs: number;
  };
  packages: Array<
    Omit<PackageTemplate, 'variants'> & {
      variants: Array<
        PackageVariant & {
          maxAvailablePacks: number;
          hasMandatoryLiner: boolean;
          linerCountTotal: number;
          limitingComponentName?: string;
        }
      >;
    }
  >;
  products: Array<ProductVariant & { availableStock: number; material?: string }>;
  orders: Order[];
  quotes: CustomQuoteEnquiry[];
  complianceDocs: ComplianceDocument[];
  inventoryLedger: InventoryLedgerEntry[];
  auditLogs: AuditLogEntry[];
}

export default function AdminConsolePage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<'orders' | 'packages' | 'inventory' | 'compliance' | 'quotes' | 'audit'>('orders');
  const [role, setRole] = useState<Role>('Super Admin');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [stockDelta, setStockDelta] = useState<Record<string, number>>({});

  const flash = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const load = async () => {
    const res = await fetch('/api/admin/overview');
    const json = await res.json();
    setData(json);
  };

  useEffect(() => {
    load();
  }, []);

  const updateOrderStatus = async (orderId: string, status: string) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, actorRole: role }),
    });
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Action denied');
    flash('ok', `Order updated to "${status}".`);
    load();
  };

  const togglePickItem = async (orderId: string, orderItemId: string, componentSku: string) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ togglePick: { orderItemId, componentSku }, actorRole: role }),
    });
    if (!res.ok) return flash('err', 'Could not update pick state.');
    load();
  };

  const adjustInventory = async (productVariantId: string, delta: number, reason: string) => {
    const res = await fetch('/api/admin/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productVariantId,
        quantityDelta: delta,
        movementType: delta > 0 ? 'purchase' : 'adjustment',
        reason,
        actorRole: role,
      }),
    });
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Stock adjustment failed');
    flash('ok', `Stock adjusted for ${json.product.sku}. Package availabilities recalculated.`);
    load();
  };

  const testPublishWithoutLiner = async (pkgId: string, variant: PackageVariant) => {
    const strippedItems = variant.items.filter(
      (i) => !i.productVariantId.includes('lin-')
    );
    const res = await fetch('/api/admin/packages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        packageId: pkgId,
        variantId: variant.id,
        publishStatus: 'published',
        items: strippedItems,
        actorRole: role,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      flash('err', `Guardrail Active (HTTP ${res.status}): ${json.error}`);
    } else {
      flash('ok', 'Published unexpectedly.');
    }
  };

  const updatePackagePrice = async (pkgId: string, variantId: string, basePrice: number) => {
    const res = await fetch('/api/admin/packages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ packageId: pkgId, variantId, basePrice, actorRole: role }),
    });
    const json = await res.json();
    if (!res.ok) return flash('err', json.error || 'Update denied');
    flash('ok', `Price updated to ${formatINR(basePrice)}. Existing order snapshots remain frozen.`);
    load();
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-[#F6F0E4] p-12 text-center text-sm text-[#5A6358]">
        Loading DINE DURA Operations Console…
      </div>
    );
  }

  return (
    <div className="bg-[#F6F0E4] min-h-screen pb-20">
      {/* Admin Top Header */}
      <div className="w-full bg-[#0E1812] text-[#FBF9F5] py-8 border-b border-white/10">
        <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#CFE84F]">
              <ShieldCheck className="w-3.5 h-3.5" /> Back-Office Operations & Compliance
            </span>
            <h1 className="font-display text-3xl mt-1">DINE DURA Admin Console</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white/10 rounded-full px-3.5 py-1.5 text-xs">
              <span className="text-[#C5D0BE]">Active Role:</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="bg-transparent font-bold text-[#CFE84F] focus:outline-none cursor-pointer"
              >
                <option className="text-black" value="Super Admin">Super Admin</option>
                <option className="text-black" value="Catalogue Manager">Catalogue Manager</option>
                <option className="text-black" value="Operations Manager">Operations Manager</option>
                <option className="text-black" value="Customer Support">Customer Support (Restricted)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-medium hover:bg-white/10"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 mt-6 space-y-6">
        {toast && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2 border shadow-sm ${
              toast.type === 'ok'
                ? 'bg-[#EAF1E7] border-[#B6CCB0] text-[#173A24]'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {toast.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            { label: 'Total Orders', val: data.metrics.totalOrders, icon: ClipboardList },
            { label: 'Verified Revenue', val: formatINR(data.metrics.totalRevenue), icon: TrendingUp },
            { label: 'Fulfilment Queue', val: data.metrics.pendingOrders, icon: Package },
            { label: 'Low Stock SKUs', val: data.metrics.lowStockCount, icon: Warehouse },
            { label: 'Open Bulk Quotes', val: data.metrics.openQuotes, icon: Trash2 },
            { label: 'Pending Docs', val: data.metrics.pendingDocs, icon: FileText },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="rounded-2xl bg-white border border-[#E6DFD2] p-4 shadow-sm">
                <Icon className="w-4 h-4 text-[#24532E] mb-2" />
                <div className="text-xl font-bold text-[#173A24]">{k.val}</div>
                <div className="text-[11px] text-[#5A6358] mt-0.5">{k.label}</div>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'orders', label: 'Orders & Pick/Pack' },
            { id: 'packages', label: 'Package Builder & Rules' },
            { id: 'inventory', label: 'SKU Inventory Ledger' },
            { id: 'compliance', label: 'Material & Compliance' },
            { id: 'quotes', label: `Bulk Quotes (${data.quotes.length})` },
            { id: 'audit', label: 'Audit Trail' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-[#173A24] text-white'
                  : 'bg-white border border-[#DFD7C8] text-[#1F271E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ORDERS & PICK/PACK CHECKLIST */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {data.orders.map((ord) => (
              <div key={ord.id} className="rounded-3xl bg-white border border-[#E6DFD2] p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Link href={`/orders/${ord.id}`} className="font-bold text-base text-[#173A24] hover:underline">
                        {ord.orderNumber}
                      </Link>
                      <span className="rounded-full bg-[#EAF1E7] text-[#173A24] text-[10px] font-bold px-2.5 py-0.5">
                        {ord.status}
                      </span>
                      <span className="rounded-full bg-stone-100 text-stone-700 text-[10px] font-bold px-2 py-0.5 uppercase">
                        {ord.paymentStatus}
                      </span>
                    </div>
                    <div className="text-xs text-[#5A6358] mt-1">
                      {ord.customer.name} · {ord.customer.phone} · {ord.delivery.city} ({ord.delivery.pincode}) ·{' '}
                      <strong>{formatINR(ord.totalAmount)}</strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Paid / Confirmed', 'Picking', 'Packed', 'Dispatched', 'Delivered', 'Refunded'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateOrderStatus(ord.id, st)}
                        className={`rounded-full px-3 py-1 text-[10px] font-bold border transition ${
                          ord.status === st
                            ? 'bg-[#173A24] text-white border-[#173A24]'
                            : 'bg-[#FAF8F4] text-[#3B443A] border-[#DFD7C8] hover:border-[#173A24]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pick/Pack Checklist expanded from immutable snapshot */}
                {ord.items.map((line) => (
                  <div key={line.id} className="rounded-2xl bg-[#FAF7F1] border border-[#ECE6DA] p-4">
                    <div className="text-xs font-bold text-[#173A24] mb-2">
                      Pick List Snapshot: {line.quantity}× {line.nameSnapshot} ({line.variantLabelSnapshot})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {line.components.map((comp) => (
                        <button
                          key={comp.sku}
                          type="button"
                          onClick={() => togglePickItem(ord.id, line.id, comp.sku)}
                          className={`text-left rounded-xl px-3 py-2 text-xs border flex items-center justify-between gap-2 transition ${
                            comp.picked
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                              : comp.isLiner
                              ? 'bg-[#F5EDE1] border-[#D8BFA0] text-[#70401F]'
                              : 'bg-white border-[#E5DED0] text-[#1F271E]'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <input type="checkbox" readOnly checked={!!comp.picked} className="accent-[#173A24]" />
                            <span className="truncate font-medium">
                              {comp.isLiner ? 'LINER: ' : ''}
                              {comp.nameSnapshot}
                            </span>
                          </span>
                          <span className="font-bold shrink-0">×{comp.quantitySnapshot}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* PACKAGE BUILDER & MANDATORY LINER PUBLISH GUARD */}
        {tab === 'packages' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.packages.map((pkg) => (
              <div key={pkg.id} className="rounded-3xl bg-white border border-[#E6DFD2] p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#24532E]">{pkg.badgeText}</span>
                    <h2 className="font-display text-2xl text-[#173A24]">{pkg.name}</h2>
                  </div>
                  <span className="rounded-full bg-emerald-100 text-emerald-900 px-3 py-1 text-[10px] font-bold uppercase">
                    {pkg.publishStatus}
                  </span>
                </div>

                <div className="space-y-3">
                  {pkg.variants.map((v) => (
                    <div key={v.id} className="rounded-2xl bg-[#FAF7F1] border border-[#ECE6DA] p-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#173A24]">{v.label}</span>
                        <span className="font-bold text-[#24532E]">{formatINR(v.basePrice)}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-[11px] text-[#5A6358]">
                        <span>Stock ready: <strong>{v.maxAvailablePacks} packs</strong></span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-[#70401F] font-semibold">
                          <Lock className="w-3 h-3" /> {v.linerCountTotal} liner(s) locked
                        </span>
                      </div>
                      {v.limitingComponentName && (
                        <div className="text-[10px] text-[#758073]">
                          Bottleneck SKU: {v.limitingComponentName}
                        </div>
                      )}
                      <div className="pt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => updatePackagePrice(pkg.id, v.id, v.basePrice + 10)}
                          className="rounded-full border border-[#173A24] px-3 py-1 text-[10px] font-bold text-[#173A24] hover:bg-[#EAF1E7]"
                        >
                          Test Price +₹10
                        </button>
                        <button
                          type="button"
                          onClick={() => testPublishWithoutLiner(pkg.id, v)}
                          className="rounded-full border border-red-300 bg-red-50 px-3 py-1 text-[10px] font-bold text-red-900 hover:bg-red-100"
                        >
                          Test Publish w/o Liner
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* INVENTORY LEDGER */}
        {tab === 'inventory' && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white border border-[#E6DFD2] p-6 shadow-sm overflow-x-auto">
              <h2 className="font-display text-2xl text-[#173A24] mb-4">Warehouse SKU Stock (Live Bottleneck Engine)</h2>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5DED0] text-[#5A6358] text-[10px] uppercase tracking-wider">
                    <th className="py-2 pr-3">SKU</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">On Hand</th>
                    <th className="py-2 pr-3">Reserved</th>
                    <th className="py-2 pr-3">Available</th>
                    <th className="py-2">Adjust Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1ECE2]">
                  {data.products.map((p) => {
                    const low = p.availableStock <= p.reorderThreshold;
                    return (
                      <tr key={p.id}>
                        <td className="py-2.5 pr-3 font-mono font-semibold text-[#173A24]">{p.sku}</td>
                        <td className="py-2.5 pr-3 font-medium">
                          {p.name}
                          {p.category === 'dustbin-liner' && (
                            <span className="ml-2 rounded-full bg-[#70401F] text-white text-[9px] px-2 py-0.5 font-bold">
                              LINER
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 pr-3">{p.stock}</td>
                        <td className="py-2.5 pr-3 text-[#70401F]">{p.reservedStock}</td>
                        <td className={`py-2.5 pr-3 font-bold ${low ? 'text-red-700' : 'text-emerald-800'}`}>
                          {p.availableStock}
                        </td>
                        <td className="py-2.5 flex items-center gap-1.5">
                          <input
                            type="number"
                            value={stockDelta[p.id] ?? 50}
                            onChange={(e) => setStockDelta((s) => ({ ...s, [p.id]: Number(e.target.value) }))}
                            className="w-16 rounded-lg border border-[#D7CFC0] px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => adjustInventory(p.id, stockDelta[p.id] ?? 50, 'Manual warehouse restock')}
                            className="rounded-full bg-[#173A24] text-white px-3 py-1 text-[10px] font-bold"
                          >
                            Apply
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustInventory(p.id, -p.stock, 'Simulate zero-stock test')}
                            className="rounded-full border border-red-200 text-red-800 px-2.5 py-1 text-[10px] font-semibold"
                          >
                            Zero
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="rounded-3xl bg-white border border-[#E6DFD2] p-6 shadow-sm">
              <h3 className="font-bold text-sm text-[#173A24] mb-3">Recent Ledger Movements</h3>
              <div className="space-y-2 text-xs">
                {data.inventoryLedger.slice(0, 12).map((l) => (
                  <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-[#F2ECE2]">
                    <div>
                      <span className="font-mono font-bold text-[#173A24]">{l.sku}</span>{' '}
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] uppercase font-semibold">{l.movementType}</span>{' '}
                      <span className="text-[#5A6358]">{l.reason} ({l.reference})</span>
                    </div>
                    <div className={`font-bold ${l.quantityDelta >= 0 ? 'text-emerald-700' : 'text-[#70401F]'}`}>
                      {l.quantityDelta > 0 ? `+${l.quantityDelta}` : l.quantityDelta}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* COMPLIANCE */}
        {tab === 'compliance' && (
          <div className="rounded-3xl bg-white border border-[#E6DFD2] p-6 shadow-sm space-y-4">
            <h2 className="font-display text-2xl text-[#173A24]">Material Evidence & Approval Queue</h2>
            <div className="space-y-3">
              {data.complianceDocs.map((doc) => (
                <div key={doc.id} className="rounded-2xl bg-[#FAF7F1] border border-[#ECE6DA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#173A24]">{doc.sku}</span>
                      <span className="font-bold">{doc.title}</span>
                    </div>
                    <p className="text-[#5A6358] mt-1">{doc.notes}</p>
                    <p className="text-[11px] text-[#758073] mt-0.5">
                      Issuer: {doc.issuer} · Report: {doc.reportNo} · Reviewer: {doc.reviewer}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase shrink-0 ${doc.status === 'verified' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BULK QUOTES */}
        {tab === 'quotes' && (
          <div className="rounded-3xl bg-white border border-[#E6DFD2] p-6 shadow-sm">
            <h2 className="font-display text-2xl text-[#173A24] mb-4">Custom & Bulk Event Enquiries</h2>
            {data.quotes.length === 0 ? (
              <p className="text-sm text-[#5A6358]">
                No custom quote enquiries yet. Submit one from <Link href="/build-your-pack" className="underline text-[#24532E]">Build Your Own Pack</Link>.
              </p>
            ) : (
              <div className="space-y-3">
                {data.quotes.map((q) => (
                  <div key={q.id} className="rounded-2xl bg-[#FAF7F1] border border-[#ECE6DA] p-4 text-xs space-y-1">
                    <div className="flex justify-between font-bold text-[#173A24]">
                      <span>{q.occasion} — {q.guestCount} Guests ({q.contactName})</span>
                      <span>Est. {formatINR(q.estimatedTotal)}</span>
                    </div>
                    <div className="text-[#5A6358]">{q.phone} · Pincode {q.pincode} · Liner auto-included: ✓</div>
                    <div className="text-[#758073]">{q.selectedItems.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AUDIT LOG */}
        {tab === 'audit' && (
          <div className="rounded-3xl bg-white border border-[#E6DFD2] p-6 shadow-sm space-y-2">
            <h2 className="font-display text-2xl text-[#173A24] mb-3">System Audit Trail</h2>
            {data.auditLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap justify-between gap-2 py-2 border-b border-[#F2ECE2] text-xs">
                <div>
                  <span className="font-bold text-[#173A24]">[{log.action}]</span>{' '}
                  <span className="text-[#3B443A]">{log.summary}</span>
                </div>
                <div className="text-[#758073]">
                  {log.actor} · {new Date(log.timestamp).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
