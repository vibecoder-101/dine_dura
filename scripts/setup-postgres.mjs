import { Client } from 'pg';
import { randomBytes } from 'node:crypto';
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const db = 'dine_dura',
  role = 'dine_dura_app';
const config = {
  host: '127.0.0.1',
  port: 5432,
  user: 'postgres',
  password: process.env.PGPASSWORD,
};
if (!config.password) throw Error('Provide PGPASSWORD for local setup.');
const envFile = '.env.local';
if (
  existsSync(envFile) &&
  /^DATABASE_URL=/m.test(readFileSync(envFile, 'utf8'))
)
  throw Error('Database already configured.');
const source = JSON.parse(readFileSync('.data/dine-dura-db.json', 'utf8'));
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
};
assert.deepEqual(Object.keys(source).sort(), Object.keys(tables).sort());
const root = new Client({ ...config, database: 'postgres' });
await root.connect();
try {
  if (
    (await root.query('SELECT 1 FROM pg_roles WHERE rolname=$1', [role]))
      .rowCount
  )
    throw Error('Application role already exists. Refusing to replace it.');
  if (
    !(await root.query('SELECT 1 FROM pg_database WHERE datname=$1', [db]))
      .rowCount
  )
    await root.query('CREATE DATABASE dine_dura');
} finally {
  await root.end();
}
const c = new Client({ ...config, database: db });
await c.connect();
const secret = randomBytes(32).toString('hex');
try {
  await c.query('BEGIN');
  await c.query(readFileSync('scripts/schema.sql', 'utf8'));
  for (const [key, table] of Object.entries(tables)) {
    const rows = source[key];
    for (const [i, row] of rows.entries())
      await c.query(
        'INSERT INTO ' + table + ' (id,position,data) VALUES ($1,$2,$3)',
        [row.id, i, row],
      );
    const result = await c.query(
      'SELECT data FROM ' + table + ' ORDER BY position',
    );
    assert.deepEqual(
      result.rows.map((r) => r.data),
      rows,
    );
    console.log('Verified', table, rows.length);
  }
  await c.query(readFileSync('scripts/checkout.sql', 'utf8'));
  await c.query(
    "CREATE ROLE dine_dura_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD '" +
      secret +
      "'",
  );
  await c.query(
    'GRANT CONNECT ON DATABASE dine_dura TO dine_dura_app; GRANT USAGE ON SCHEMA public TO dine_dura_app; GRANT SELECT,INSERT,UPDATE ON materials,products,compliance_docs,occasions,packages,orders,quotes TO dine_dura_app; GRANT SELECT,INSERT ON inventory_ledger,audit_logs,customers TO dine_dura_app; GRANT SELECT,INSERT,UPDATE,DELETE ON login_attempts,customer_sessions TO dine_dura_app',
  );
  await c.query(
    'GRANT USAGE ON SEQUENCE order_serial,entry_serial TO dine_dura_app; GRANT SELECT,INSERT ON checkout_requests,payment_events TO dine_dura_app',
  );
  await c.query('COMMIT');
  appendFileSync(
    envFile,
    '\nDATABASE_URL=postgresql://' +
      role +
      ':' +
      secret +
      '@127.0.0.1:5432/' +
      db +
      '\n',
    { mode: 0o600 },
  );
} catch (error) {
  await c.query('ROLLBACK');
  throw error;
} finally {
  await c.end();
}
