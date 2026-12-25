import type { PoolClient } from 'pg';
import type { DatabaseState, Order } from './types';
import type { z } from 'zod';
import type { cartItemSchema } from './checkout-eval';
import { database } from './postgres';
import { isDeepStrictEqual } from 'node:util';

type Scope =
  | {
      kind: 'checkout';
      key: string;
      fingerprint: string;
      items: z.infer<typeof cartItemSchema>[];
    }
  | {
      kind: 'webhook';
      eventId: string;
      fingerprint: string;
      orderId: string;
      amount: number;
      status: 'paid' | 'failed';
      currency: 'INR';
      paymentReference: string;
    }
  | { kind: 'order'; id: string; stock: boolean }
  | { kind: 'product' | 'material' | 'package'; id: string }
  | { kind: 'quote' };

type Context = {
  serial?: string;
  replay?: { fingerprint: string; order: Order };
};
const tables = {
  materials: 'materials',
  products: 'products',
  packages: 'packages',
  orders: 'orders',
  quotes: 'quotes',
  inventoryLedger: 'inventory_ledger',
  auditLogs: 'audit_logs',
};
function empty(): DatabaseState {
  return {
    materials: [],
    products: [],
    packages: [],
    orders: [],
    quotes: [],
    inventoryLedger: [],
    auditLogs: [],
    occasions: [],
    complianceDocs: [],
  };
}
async function loadRows(c: PoolClient, scope: Scope, ctx: Context) {
  const db = empty();
  if (scope.kind === 'checkout' || scope.kind === 'webhook') {
    const checkout = scope.kind === 'checkout';
    const key = checkout ? scope.key : scope.eventId;
    // Only competing deliveries of the same request wait here.
    await c.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [
      scope.kind + ':' + key,
    ]);
    const prior = await c.query(
      checkout
        ? 'SELECT r.fingerprint,o.data FROM checkout_requests r JOIN orders o ON r.order_id=o.id WHERE key_hash=$1'
        : 'SELECT r.fingerprint,o.data FROM payment_events r JOIN orders o ON r.order_id=o.id WHERE event_id=$1',
      [key],
    );
    if (prior.rowCount) {
      ctx.replay = {
        fingerprint: prior.rows[0].fingerprint,
        order: prior.rows[0].data,
      };
      return db;
    }
  }
  const rows = async (sql: string, params: unknown[] = []) =>
    (await c.query(sql, params)).rows.map((r) => r.data);
  switch (scope.kind) {
    case 'checkout': {
      const variants = new Set(
        scope.items.map((i) => i.packageVariantId).filter(Boolean),
      );
      const ids = new Set(
        scope.items.flatMap((i) =>
          i.productVariantId ? [i.productVariantId] : [],
        ),
      );
      if (variants.size) {
        db.packages = await rows(
          "SELECT data FROM packages WHERE EXISTS (SELECT 1 FROM jsonb_array_elements(data->'variants') v WHERE v->>'id'=ANY($1::text[])) ORDER BY id FOR SHARE",
          [[...variants]],
        );
        for (const p of db.packages)
          for (const v of p.variants)
            if (variants.has(v.id))
              for (const item of v.items) ids.add(item.productVariantId);
      }
      // Lock in a consistent order before calculating available quantities.
      db.products = await rows(
        'SELECT data FROM products WHERE id=ANY($1::text[]) ORDER BY id FOR UPDATE',
        [[...ids]],
      );
      db.materials = await rows(
        'SELECT data FROM materials WHERE id=ANY($1::text[])',
        [db.products.map((p) => p.materialId)],
      );
      ctx.serial = (
        await c.query("SELECT nextval('order_serial') AS serial")
      ).rows[0].serial;
      break;
    }
    case 'webhook':
    case 'order': {
      db.orders = await rows(
        'SELECT data FROM orders WHERE id=$1 OR order_number=$1 FOR UPDATE',
        [scope.kind === 'order' ? scope.id : scope.orderId],
      );
      if (db.orders.length && (scope.kind === 'webhook' || scope.stock)) {
        const skus = db.orders[0].items.flatMap((l) =>
          l.components.map((c) => c.sku),
        );
        db.products = await rows(
          'SELECT data FROM products WHERE sku=ANY($1::text[]) ORDER BY id FOR UPDATE',
          [skus],
        );
      }
      break;
    }
    case 'material':
      db.materials = await rows(
        'SELECT data FROM materials WHERE id=$1 FOR UPDATE',
        [scope.id],
      );
      break;
    case 'product':
      db.products = await rows(
        'SELECT data FROM products WHERE id=$1 FOR UPDATE',
        [scope.id],
      );
      break;
    case 'package':
      db.packages = await rows(
        'SELECT data FROM packages WHERE id=$1 FOR UPDATE',
        [scope.id],
      );
      db.products = await rows('SELECT data FROM products');
      break;
    case 'quote':
      db.products = await rows('SELECT data FROM products');
      break;
  }
  return db;
}

async function persist(
  c: PoolClient,
  before: DatabaseState,
  draft: DatabaseState,
) {
  for (const k of Object.keys(tables) as (keyof typeof tables)[]) {
    const old = new Map<string, unknown>(before[k].map((r) => [r.id, r]));
    const changed = draft[k].filter(
      (row) => !isDeepStrictEqual(old.get(row.id), row),
    );
    if (!changed.length) continue;
    const inserts = changed.filter((row) => !old.has(row.id)).reverse();
    const updates = changed.filter((row) => old.has(row.id));
    if (inserts.length)
      await c.query(
        'INSERT INTO ' +
          tables[k] +
          "(id,position,data) SELECT value->>'id',-nextval('entry_serial'),value FROM jsonb_array_elements($1::jsonb)",
        [JSON.stringify(inserts)],
      );
    if (updates.length)
      await c.query(
        'UPDATE ' +
          tables[k] +
          " t SET data=v.value FROM jsonb_array_elements($1::jsonb) v WHERE t.id=v.value->>'id'",
        [JSON.stringify(updates)],
      );
  }
}
export async function withDbTransaction<T>(
  scope: Scope,
  fn: (db: DatabaseState, ctx: Context) => T | Promise<T>,
): Promise<T> {
  const client = await database().connect();
  let discard = false;
  try {
    await client.query('BEGIN');
    await client.query(
      "SET LOCAL lock_timeout='3s'; SET LOCAL statement_timeout='8s'; SET LOCAL idle_in_transaction_session_timeout='12s'",
    );
    const ctx: Context = {};
    const before = await loadRows(client, scope, ctx);
    const db = structuredClone(before);
    const result = await fn(db, ctx);
    if (
      ctx.replay ||
      result === false ||
      (result &&
        typeof result === 'object' &&
        'ok' in result &&
        result.ok === false)
    ) {
      await client.query('ROLLBACK');
      return result;
    }
    await persist(client, before, db);
    if (scope.kind === 'checkout')
      await client.query(
        'INSERT INTO checkout_requests(key_hash,fingerprint,order_id) VALUES($1,$2,$3)',
        [scope.key, scope.fingerprint, db.orders[0].id],
      );
    if (scope.kind === 'webhook')
      await client.query(
        'INSERT INTO payment_events(event_id,fingerprint,order_id,status,amount,currency,payment_reference) VALUES($1,$2,$3,$4,$5,$6,$7)',
        [
          scope.eventId,
          scope.fingerprint,
          db.orders[0].id,
          scope.status,
          scope.amount,
          scope.currency,
          scope.paymentReference,
        ],
      );
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      discard = true;
    }
    throw error;
  } finally {
    client.release(discard);
  }
}
export function writeError(error: unknown) {
  if (error instanceof SyntaxError)
    return Response.json({ error: 'Invalid JSON.' }, { status: 400 });
  const code = (error as { code?: string })?.code;
  if (code === '23505')
    return Response.json(
      {
        error:
          'Reference already recorded. Refresh and check the existing record.',
      },
      { status: 409 },
    );
  console.error('Database operation failed', code || 'unknown');
  return Response.json(
    { error: 'Could not confirm the operation. Retry using the same details.' },
    { status: 503, headers: { 'Retry-After': '2' } },
  );
}
