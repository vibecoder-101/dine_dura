'use client';
import { packName } from '@/lib/catalogNames';
import { useState, useEffect, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ClipboardList,
  Wallet,
  Leaf,
  Boxes,
  Package,
  Mail,
  History,
  RefreshCw,
  LogOut,
  ArrowUpRight,
  ChevronRight,
  Search,
  Printer,
  Download,
  ArrowUpDown,
} from 'lucide-react';
import { DineDuraLogo } from '@/components/Logo';
import type { DatabaseState, Order, Material } from '@/lib/types';
import { formatINR as money } from '@/lib/domain';
import { nextStep, canCancel, collectible } from '@/lib/fulfilment';
import './admin.css';

const menu = {
  Orders: ClipboardList,
  Payments: Wallet,
  Materials: Leaf,
  Inventory: Boxes,
  Packages: Package,
  Enquiries: Mail,
  Activity: History,
};
type Tab = keyof typeof menu;
type Overview = Omit<DatabaseState, 'packages'> & {
  packages: Array<
    Omit<DatabaseState['packages'][number], 'variants'> & {
      variants: Array<
        DatabaseState['packages'][number]['variants'][number] & {
          maxAvailablePacks: number;
          limitingComponentName?: string;
        }
      >;
    }
  >;
  metrics: {
    pendingOrders: number;
    totalRevenue: number;
    lowStockCount: number;
    openQuotes: number;
  };
};
type Save = (path: string, body: object, method?: string) => Promise<boolean>;
const when = (time: string) =>
  new Date(time).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
const fields = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
};
const includes = (text: string, q: string) =>
  text.toLowerCase().includes(q.trim().toLowerCase());
const payment = (o: Order) =>
  o.paymentMethod !== 'cod'
    ? 'Demo · ' + o.paymentStatus
    : o.status === 'Cancelled'
      ? 'Cancelled'
      : o.paymentStatus === 'paid'
        ? 'Collected'
        : collectible(o)
          ? 'Awaiting receipt'
          : 'Due on delivery';

function OrderDetails({ order: o, save }: { order: Order; save: Save }) {
  const update = (input: object) =>
    save('orders/' + o.id, { ...input, updatedAt: o.updatedAt });
  const next = nextStep(o);
  const incomplete = o.items.some((l) => l.components.some((c) => !c.picked));
  const stickerFile =
    o.orderNumber.replace(/[^a-zA-Z0-9_-]/g, '-') + '-box-sticker.html';
  return (
    <div className="dd-detail">
      <div className="dd-sticker-actions-bar">
        <span>
          <strong>Box Sticker</strong> · Ready to print for {o.orderNumber}
        </span>
        <div>
          <a
            href={'/admin/sticker/' + encodeURIComponent(o.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="dd-sticker-link"
          >
            <Printer size={15} /> Print / Save PDF
          </a>
          <a
            href={
              '/api/admin/orders/' +
              encodeURIComponent(o.id) +
              '/sticker?download=1'
            }
            download={stickerFile}
            className="dd-sticker-link dd-sticker-link-primary"
          >
            <Download size={15} /> Download ({stickerFile})
          </a>
        </div>
      </div>
      <div className="dd-pair">
        <section>
          <h3>Delivery</h3>
          {o.customer.name} · {o.customer.phone}
          <p>{o.customer.email}</p>
          <p>
            {[
              o.delivery.address,
              o.delivery.landmark,
              o.delivery.city,
              o.delivery.state,
              o.delivery.pincode,
            ]
              .filter(Boolean)
              .join(', ')}
          </p>
          {o.trackingRef && <p>Tracking · {o.trackingRef}</p>}
        </section>
        <section>
          <h3>
            {o.paymentMethod.toUpperCase()} · {payment(o)}
          </h3>
          <p>{o.paymentReference || 'No receipt yet'}</p>
          <p>
            Items {money(o.subtotal)} · Discount {money(o.discountAmount)} · GST{' '}
            {money(o.gstAmount)} · Shipping {money(o.shippingFee)}
          </p>
          <strong>Total {money(o.totalAmount)}</strong>
        </section>
      </div>
      {o.items.map((l) => (
        <section key={l.id}>
          <h3>
            {l.quantity} × {packName(l.nameSnapshot, l.variantLabelSnapshot)} · {l.variantLabelSnapshot}
          </h3>
          <div className="dd-checks">
            {l.components.map((c) => (
              <label key={c.sku}>
                <input
                  type="checkbox"
                  checked={!!c.picked}
                  disabled={o.status !== 'Picking'}
                  onChange={(e) =>
                    update({
                      action: 'pick',
                      line: l.id,
                      sku: c.sku,
                      picked: e.target.checked,
                    })
                  }
                />
                {c.quantitySnapshot} × {c.nameSnapshot}
              </label>
            ))}
          </div>
        </section>
      ))}
      {next && (
        <form onSubmit={(e) => update({ ...fields(e), action: 'advance' })}>
          {next === 'Dispatched' && (
            <input
              name="tracking"
              placeholder="Tracking reference"
              aria-label="Tracking reference"
              required
              maxLength={100}
            />
          )}
          <button
            className="dd-primary"
            disabled={next === 'Packed' && incomplete}
          >
            {next === 'Picking'
              ? 'Start picking'
              : 'Mark as ' + next.toLowerCase()}
          </button>
          {next === 'Packed' && incomplete && (
            <small>Check each item before packing.</small>
          )}
        </form>
      )}
      {collectible(o) && (
        <form
          onSubmit={(e) => {
            const f = fields(e);
            if (
              confirm(
                'Record receipt of ' +
                  money(o.totalAmount) +
                  ' for ' +
                  o.orderNumber +
                  '?',
              )
            )
              update({
                action: 'collect',
                receipt: f.receipt,
                amount: Number(f.amount),
              });
          }}
        >
          <input
            type="number"
            required
            name="amount"
            placeholder="Cash received (₹)"
            aria-label="Cash received"
            step="0.01"
          />
          <input
            required
            minLength={3}
            name="receipt"
            placeholder="Receipt reference"
            aria-label="Receipt reference"
          />
          <button className="dd-primary">Record cash received</button>
        </form>
      )}
      {canCancel(o) && (
        <details>
          <summary>Cancel order</summary>
          <form
            onSubmit={(e) => {
              const f = fields(e);
              if (confirm('Cancel this order and release its reserved stock?'))
                update({ action: 'cancel', ...f });
            }}
          >
            <input
              name="reason"
              minLength={3}
              required
              placeholder="Reason for cancellation"
            />
            <button>Cancel and release stock</button>
          </form>
        </details>
      )}
      <details>
        <summary>Order history</summary>
        {o.statusHistory.map((h, i) => (
          <p key={i}>
            {when(h.timestamp)} · {h.status} · {h.note}
          </p>
        ))}
      </details>
    </div>
  );
}
const editFields = {
  name: 'Material name',
  shortName: 'Short name',
  tagline: 'Tagline',
  description: 'Description',
  sourceStory: 'Origin',
  useGuidance: 'Use guidance',
  disposalGuidance: 'Disposal instructions',
};
function MaterialEditor({ m, save }: { m: Material; save: Save }) {
  return (
    <form
      className="dd-edit"
      onSubmit={(e) => save('materials', { id: m.id, ...fields(e) })}
    >
      {(Object.keys(editFields) as (keyof typeof editFields)[]).map((k, i) => (
        <label key={k}>
          {editFields[k]}
          {i < 3 ? (
            <input
              name={k}
              defaultValue={m[k]}
              required
              maxLength={[100, 60, 180][i]}
            />
          ) : (
            <textarea
              name={k}
              defaultValue={m[k]}
              required
              rows={3}
              maxLength={2500}
            />
          )}
        </label>
      ))}
      <button className="dd-primary">Save material</button>
      <Link href={'/materials#' + m.slug}>View on site ↗</Link>
    </form>
  );
}
async function load(signal?: AbortSignal) {
  const res = await fetch('/api/admin/overview', {
    cache: 'no-store',
    signal,
  });
  if (res.status === 401) {
    return null;
  }
  if (!res.ok) throw Error('Could not load the workspace.');
  return (await res.json()) as Overview;
}

export default function Admin() {
  const [data, setData] = useState<Overview | null>();
  const [tab, setTab] = useState<Tab>('Orders');
  const [q, search] = useState('');
  const [filter, setFilter] = useState('All');
  const [orderSort, setOrderSort] = useState<'asc' | 'desc'>('asc');
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState('');
  const [error, fail] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then((d) => {
        if (!controller.signal.aborted) setData(d);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setData(null);
          fail('Could not load the workspace.');
        }
      });
    return () => controller.abort();
  }, []);
  const save: Save = async (path, body, method = 'PATCH') => {
    if (busy) return false;
    setBusy(true);
    fail('');
    notify('');
    try {
      if (path) {
        const response = await fetch('/api/admin/' + path, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!response.ok) {
          if (response.status === 401) setData(null);
          throw Error(
            (await response.json().catch(() => null))?.error ||
              'Unable to save changes.',
          );
        }
        if (path === 'session' && method === 'DELETE') {
          setData(null);
          search('');
          setTab('Orders');
          setFilter('All');
          return true;
        }
      }
      setData(await load());
      if (path && path !== 'session') notify('Changes saved');
      return true;
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Connection failed.');
      return false;
    } finally {
      setBusy(false);
    }
  };
  function open(t: Tab) {
    setTab(t);
    search('');
    setFilter('All');
    notify('');
    fail('');
  }
  if (!data)
    return (
      <div className="dd-admin dd-login">
        <section>
          <DineDuraLogo variant="dark" />
          <h1>Store administration</h1>
          {data === undefined ? (
            'Opening workspace…'
          ) : (
            <form onSubmit={(e) => save('session', fields(e), 'POST')}>
              <label>
                Owner access key
                <input
                  autoComplete="current-password"
                  type="password"
                  name="key"
                  required
                />
              </label>
              <button className="dd-primary" disabled={busy}>
                Sign in
              </button>
              {error && <p role="alert">{error}</p>}
            </form>
          )}
          <Link href="/">Return to store ↗</Link>
        </section>
      </div>
    );
  const { metrics: m } = data;
  const orders = data.orders
    .filter(
      (o) =>
        includes(
          [
            o.orderNumber,
            o.customer.name,
            o.customer.phone,
            o.trackingRef,
            o.paymentReference,
            o.paymentMethod,
            o.status,
            payment(o),
          ].join(' '),
          q,
        ) &&
        (filter === 'All' ||
          (tab === 'Orders' ? o.status : payment(o)) === filter),
    )
    .sort((a, b) => {
      const cmp = a.orderNumber.localeCompare(b.orderNumber, undefined, {
        numeric: true,
        sensitivity: 'base',
      });
      return orderSort === 'asc' ? cmp : -cmp;
    });
  const filters = Array.from(
    new Set(data.orders.map((o) => (tab === 'Orders' ? o.status : payment(o)))),
  );
  return (
    <div className="dd-admin dd-shell">
      <aside>
        <Link href="/">
          <DineDuraLogo />
        </Link>
        <nav>
          {(Object.keys(menu) as Tab[]).map((t) => {
            const Icon = menu[t];
            return (
              <button
                key={t}
                aria-current={t === tab ? 'page' : undefined}
                onClick={() => open(t)}
              >
                <Icon size={18} />
                {t}
              </button>
            );
          })}
        </nav>
        <Link href="/">
          View store <ArrowUpRight size={16} />
        </Link>
      </aside>
      <div className="dd-main">
        <header>
          <div>
            <small>Dine Dura / Operations</small>
            <h1>{tab}</h1>
          </div>
          <div>
            <button
              disabled={busy}
              onClick={() => save('', {})}
              aria-label="Refresh data"
            >
              <RefreshCw size={16} />
            </button>
            <button
              disabled={busy}
              onClick={() => save('session', {}, 'DELETE')}
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </header>
        {tab === 'Payments' ? (
          <div className="dd-stats">
            {['Due on delivery', 'Awaiting receipt', 'Collected', 'Demo'].map(
              (group) => {
                const matches = data.orders.filter((o) =>
                  payment(o).startsWith(group),
                );
                return (
                  <button
                    key={group}
                    onClick={() => {
                      search(group === 'Demo' ? 'Demo' : '');
                      setFilter(group === 'Demo' ? 'All' : group);
                    }}
                  >
                    <span>{group}</span>
                    <strong>
                      {money(
                        matches.reduce((acc, o) => acc + o.totalAmount, 0),
                      )}
                    </strong>
                    <small>
                      {matches.length}{' '}
                      {matches.length === 1 ? 'order' : 'orders'}
                    </small>
                  </button>
                );
              },
            )}
          </div>
        ) : (
          <div className="dd-stats">
            {(
              [
                ['Orders', 'Open orders', m.pendingOrders],
                ['Payments', 'Cash collected', money(m.totalRevenue)],
                ['Inventory', 'Low stock', m.lowStockCount],
                ['Enquiries', 'New enquiries', m.openQuotes],
              ] as const
            ).map(([t, name, value]) => (
              <button key={t} onClick={() => open(t)}>
                <span>{name}</span>
                <strong>{value}</strong>
              </button>
            ))}
          </div>
        )}
        {tab === 'Payments' && (
          <p className="dd-hint">
            Live online payments are disabled. Cash collections require a
            delivered order, the full amount and a unique receipt. Recording a
            receipt does not transfer money.
          </p>
        )}
        {tab === 'Materials' && (
          <p className="dd-hint">
            Saved text appears on the storefront. Verification and safety
            notices stay linked to the evidence on file.
          </p>
        )}
        <div className="dd-toolbar">
          <label>
            <Search size={17} />
            <input
              value={q}
              placeholder={'Search ' + tab.toLowerCase()}
              aria-label={'Search ' + tab}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {['Orders', 'Payments'].includes(tab) && (
            <>
              <select
                aria-label="Filter status"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All statuses</option>
                {Array.from(
                  new Set([
                    ...filters,
                    ...(tab === 'Payments'
                      ? ['Due on delivery', 'Awaiting receipt', 'Collected']
                      : []),
                  ]),
                ).map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  setOrderSort((s) => (s === 'asc' ? 'desc' : 'asc'))
                }
                title="Sort orders by Order ID"
              >
                <ArrowUpDown size={15} />
                Order ID {orderSort === 'asc' ? '↑' : '↓'}
              </button>
            </>
          )}
          <span role="status">{busy ? 'Updating…' : message}</span>
        </div>
        {error && <p role="alert">{error}</p>}
        <fieldset className="dd-panel" key={tab} disabled={busy}>
          {(tab === 'Orders' || tab === 'Payments') &&
            orders.map((o) => (
              <details key={o.id}>
                <summary className="dd-row">
                  <span>
                    <strong>{o.orderNumber}</strong>
                    <small>{when(o.createdAt)}</small>
                  </span>
                  <span>
                    {o.customer.name}
                    <small>
                      {tab === 'Orders'
                        ? o.delivery.city
                        : o.paymentReference || 'No reference'}
                    </small>
                  </span>
                  <span>
                    {o.paymentMethod.toUpperCase()}
                    <small>{tab === 'Orders' ? payment(o) : o.status}</small>
                  </span>
                  <span className="dd-status">
                    {tab === 'Orders' ? o.status : payment(o)}
                  </span>
                  <strong>{money(o.totalAmount)}</strong>
                  <ChevronRight size={17} />
                </summary>
                <OrderDetails order={o} save={save} />
              </details>
            ))}
          {tab === 'Materials' &&
            data.materials
              .filter((m) => includes(m.name + ' ' + m.shortName, q))
              .map((m) => (
                <details key={m.id}>
                  <summary>
                    <span>
                      <strong>{m.name}</strong>
                      <small>
                        {
                          data.products.filter((p) => p.materialId === m.id)
                            .length
                        }{' '}
                        products
                      </small>
                    </span>
                    <span className="dd-status">
                      {m.verificationStatus.replaceAll('_', ' ')}
                    </span>
                    <ChevronRight size={17} />
                  </summary>
                  <div className="dd-detail">
                    <MaterialEditor key={JSON.stringify(m)} m={m} save={save} />
                    <h3>Supporting documents</h3>
                    {m.safetyNotice && <p>{m.safetyNotice}</p>}
                    {data.complianceDocs
                      .filter((d) => d.materialId === m.id)
                      .map((d) => (
                        <p key={d.id}>
                          {d.title} · {d.issuer} · {d.reportNo} · {d.status} ·{' '}
                          {d.validUntil}
                        </p>
                      ))}
                  </div>
                </details>
              ))}
          {tab === 'Inventory' &&
            data.products
              .filter((p) => includes(p.name + p.sku, q))
              .map((p) => (
                <details key={p.id}>
                  <summary>
                    <span>
                      <strong>{p.name}</strong>
                      <small>
                        {p.sku} · {p.stock} on hand · {p.reservedStock} reserved
                      </small>
                    </span>
                    <span className="dd-status">
                      {p.stock - p.reservedStock} available{' '}
                      {p.stock - p.reservedStock <= p.reorderThreshold
                        ? '· Low'
                        : ''}
                    </span>
                    <ChevronRight size={17} />
                  </summary>
                  <div className="dd-detail">
                    <form
                      onSubmit={async (e) => {
                        const form = e.currentTarget,
                          f = fields(e);
                        if (
                          await save(
                            'inventory',
                            {
                              productVariantId: p.id,
                              quantityDelta: Number(f.delta),
                              reason: f.reason,
                              movementType: 'adjustment',
                            },
                            'POST',
                          )
                        )
                          form.reset();
                      }}
                    >
                      <input
                        type="number"
                        required
                        name="delta"
                        placeholder="Change (+ or − units)"
                      />
                      <input
                        name="reason"
                        required
                        minLength={3}
                        placeholder="Reason"
                      />
                      <button className="dd-primary">Adjust stock</button>
                    </form>
                    {data.inventoryLedger
                      .filter((l) => l.productVariantId === p.id)
                      .map((l) => (
                        <p key={l.id}>
                          {when(l.createdAt)} · {l.quantityDelta} · {l.reason}
                        </p>
                      ))}
                  </div>
                </details>
              ))}
          {tab === 'Packages' &&
            data.packages
              .filter((p) => includes(p.name, q))
              .map((p) => (
                <details key={p.id}>
                  <summary>
                    <strong>{p.name}</strong>
                    <span className="dd-status">{p.publishStatus}</span>
                    <ChevronRight size={17} />
                  </summary>
                  <div className="dd-detail">
                    {p.variants.map((v) => (
                      <form
                        key={v.id}
                        onSubmit={(e) =>
                          save('packages', {
                            packageId: p.id,
                            variantId: v.id,
                            basePrice: Number(fields(e).price),
                          })
                        }
                      >
                        <label>
                          {v.label} · ₹{' '}
                          <input
                            type="number"
                            min={1}
                            required
                            name="price"
                            key={v.basePrice}
                            defaultValue={v.basePrice}
                          />
                        </label>
                        <button>Save price</button>
                        <small>
                          {v.maxAvailablePacks} packs available{' '}
                          {v.limitingComponentName &&
                            ' / Limited by ' + v.limitingComponentName}
                        </small>
                      </form>
                    ))}
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            'Change storefront visibility for ' + p.name + '?',
                          )
                        )
                          save('packages', {
                            packageId: p.id,
                            publishStatus:
                              p.publishStatus === 'published'
                                ? 'draft'
                                : 'published',
                          });
                      }}
                    >
                      {p.publishStatus === 'published'
                        ? 'Move to draft'
                        : 'Publish package'}
                    </button>
                  </div>
                </details>
              ))}
          {tab === 'Enquiries' &&
            data.quotes
              .filter((x) => includes(x.contactName + x.phone + x.occasion, q))
              .map((x) => (
                <details key={x.id}>
                  <summary>
                    <span>
                      {x.contactName}
                      <small>
                        {x.occasion} · {x.guestCount} guests
                      </small>
                    </span>
                    {money(x.estimatedTotal)}
                    <ChevronRight size={17} />
                  </summary>
                  <div className="dd-detail">
                    {x.phone} · {x.email} · {x.pincode} · {x.eventDate}
                    <p>{x.notes}</p>
                    {x.selectedItems.map((i) => (
                      <p key={i.sku}>
                        {i.quantity} × {i.name}
                      </p>
                    ))}
                  </div>
                </details>
              ))}
          {tab === 'Activity' &&
            data.auditLogs
              .filter((a) => includes(a.entityId + a.summary + a.actor, q))
              .map((a) => (
                <article key={a.id}>
                  <small>
                    {when(a.timestamp)} · {a.actor} · {a.entityId}
                  </small>
                  {a.summary}
                </article>
              ))}
        </fieldset>
      </div>
    </div>
  );
}
