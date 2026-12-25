// Creates the tables in an empty online database and copies the catalogue into it.
// Run with: npm run db:online   (see "Putting the site online" in README.md)
// The local database is only read. Everything online happens in one transaction,
// so a failure part-way leaves the online database as it was.
import { Client } from 'pg';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { databaseConnection } from '../src/lib/databaseConnection.ts';

const { DATABASE_URL: from, ONLINE_DATABASE_URL: to } = process.env;
if (!from) throw Error('DATABASE_URL is missing from .env.local.');
if (!to) throw Error('ONLINE_DATABASE_URL is missing from .env.online.');
const place = (url) => {
  const { hostname, port, pathname } = new URL(url);
  return hostname + ':' + (port || 5432) + pathname;
};
if (place(from) === place(to))
  throw Error('ONLINE_DATABASE_URL points to the local database.');

// Parents first: products refer to materials.
const catalogue = [
  'materials',
  'products',
  'compliance_docs',
  'occasions',
  'packages',
];
const publicTables = async () =>
  (
    await online.query(
      "SELECT relname FROM pg_class WHERE relnamespace='public'::regnamespace AND relkind IN ('r','S')",
    )
  ).rows.map((row) => row.relname);
const local = new Client({ connectionString: from });
const online = new Client({
  ...databaseConnection(to),
  connectionTimeoutMillis: 15000,
});
try {
  await local.connect();
  await online.connect();
  const existing = await online.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name = ANY($1)",
    [[...catalogue, 'orders', 'customers']],
  );
  if (existing.rowCount)
    throw Error('The online database already has Dine Dura tables. Nothing was changed.');

  await online.query('BEGIN');
  const before = await publicTables();
  await online.query(readFileSync('scripts/schema.sql', 'utf8'));
  for (const table of catalogue) {
    const { rows } = await local.query(
      'SELECT id,position,data FROM ' + table + ' ORDER BY position',
    );
    // Local orders stay behind, so the stock they were holding is free again.
    if (table === 'products') for (const row of rows) row.data.reservedStock = 0;
    await online.query(
      'INSERT INTO ' +
        table +
        "(id,position,data) SELECT v->>'id',(v->>'position')::bigint,v->'data' FROM jsonb_array_elements($1::jsonb) v",
      [JSON.stringify(rows)],
    );
    const copied = await online.query(
      'SELECT id,position,data FROM ' + table + ' ORDER BY position',
    );
    assert.deepEqual(copied.rows, rows);
    console.log('Copied and checked', table, rows.length);
  }
  await online.query(readFileSync('scripts/checkout.sql', 'utf8'));

  // Supabase opens new tables to its public web API. The site never uses that
  // API, so close it: only the database owner can reach these tables.
  const created = (await publicTables()).filter((name) => !before.includes(name));
  const { rows: apiRoles } = await online.query(
    "SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated')",
  );
  for (const name of created) {
    const sequence = name.endsWith('_serial');
    if (!sequence)
      await online.query('ALTER TABLE ' + name + ' ENABLE ROW LEVEL SECURITY');
    for (const { rolname } of apiRoles)
      await online.query(
        'REVOKE ALL ON ' + (sequence ? 'SEQUENCE ' : 'TABLE ') + name + ' FROM ' + rolname,
      );
  }
  console.log('Closed to public API access', created.length);
  await online.query('COMMIT');
  console.log('The online database is ready.');
} finally {
  await local.end().catch(() => {});
  await online.end().catch(() => {});
}
