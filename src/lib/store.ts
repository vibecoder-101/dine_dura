import { randomUUID } from 'node:crypto';
export { withDbTransaction, writeError } from './transactions';
import type { PoolClient } from 'pg';
import type { DatabaseState, Order } from './types';
import { database } from './postgres';
import { withoutRetired } from './retired';

const tables = {
  materials: 'materials',
  products: 'products',
  complianceDocs: 'compliance_docs',
  occasions: 'occasions',
  packages: 'packages',
  inventoryLedger: 'inventory_ledger',
  orders: 'orders',
  quotes: 'quotes',
  auditLogs: 'audit_logs',
} satisfies Record<keyof DatabaseState, string>;
const keys = Object.keys(tables) as (keyof DatabaseState)[];
const catalogue = keys.filter((k) =>
  ['materials', 'products', 'complianceDocs', 'occasions', 'packages'].includes(
    k,
  ),
);
function snapshotQuery(collections: typeof keys) {
  return (
    collections
      .map((k) => {
        const table = tables[k];
        const limit = k === 'inventoryLedger' ? 40 : k === 'auditLogs' ? 30 : 0;
        const query =
          "SELECT '" + k + "' AS collection,data,position FROM " + table;
        return limit
          ? '(' + query + ' ORDER BY position LIMIT ' + limit + ')'
          : query;
      })
      .join(' UNION ALL ') + ' ORDER BY position'
  );
}
export async function listRows(k: 'orders' | 'quotes') {
  const result = await database().query(
    'SELECT data FROM ' + tables[k] + ' ORDER BY position',
  );
  return result.rows.map((row) => row.data);
}
async function snapshot(client: Pick<PoolClient, 'query'>, all: boolean) {
  const result = await client.query(snapshotQuery(all ? keys : catalogue));
  const state = Object.fromEntries(
    keys.map((k) => [k, []]),
  ) as unknown as DatabaseState;

  for (const { collection, data } of result.rows) {
    const k = collection as keyof DatabaseState;
    const rows: Array<DatabaseState[keyof DatabaseState][number]> = state[k];
    rows.push(data);
  }
  return state;
}
export async function readDb(all = false) {
  return withoutRetired(await snapshot(database(), all));
}
export async function findOrder(id: string): Promise<Order | undefined> {
  const r = await database().query(
    'SELECT data FROM orders WHERE order_number=$1 OR id=$1',
    [id],
  );
  return r.rows[0]?.data;
}
export function generateId(prefix: string) {
  return prefix + '-' + randomUUID();
}
