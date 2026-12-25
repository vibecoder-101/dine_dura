// Requires local schema creation privileges for the fixture only.
// All simulated route requests use the restricted runtime role.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Client, Pool } from 'pg';
import { randomUUID, createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load, loaded } from './load.mjs';

test('PostgreSQL concurrent checkout, payment delivery and failure recovery', async (t) => {
  assert.ok(process.env.PGPASSWORD && process.env.DATABASE_URL);
  const schema = 'dd_check_' + randomUUID().replaceAll('-', '');
  const setup = new Client({
    host: '127.0.0.1',
    user: 'postgres',
    database: 'dine_dura',
  });
  await setup.connect();
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    options: '-c search_path=' + schema,
    max: 8,
  });
  await setup.query('CREATE SCHEMA ' + schema);
  t.after(async () => {
    await pool.end();
    await setup.query('DROP SCHEMA ' + schema + ' CASCADE');
    await setup.end();
  });
  await setup.query('SET search_path TO ' + schema);
  await setup.query(readFileSync('scripts/schema.sql', 'utf8'));
  await setup.query(readFileSync('scripts/checkout.sql', 'utf8'));
  await setup.query(
    'GRANT USAGE ON SCHEMA ' +
      schema +
      ' TO dine_dura_app; GRANT SELECT,INSERT,UPDATE ON products,orders,packages,materials TO dine_dura_app; GRANT SELECT,INSERT ON inventory_ledger,audit_logs,payment_events,checkout_requests TO dine_dura_app; GRANT USAGE ON ALL SEQUENCES IN SCHEMA ' +
      schema +
      ' TO dine_dura_app',
  );
  assert.equal(
    (await pool.query('SELECT current_schema() AS s')).rows[0].s,
    schema,
  );
  loaded.set(resolve('src/lib/postgres'), { database: () => pool });
  const seed = load(resolve('src/lib/seed-data')).createSeedState();
  for (const table of ['products', 'materials', 'packages'].reverse()) {
    for (const row of seed[table])
      await setup.query(
        'INSERT INTO ' + table + '(id,position,data) VALUES($1,1,$2)',
        [row.id, row],
      );
  }
  process.env.NODE_ENV = 'development';
  const secret = (process.env.DINE_DURA_WEBHOOK_SECRET = randomUUID());
  const order = load(resolve('src/app/api/orders/route')).POST;
  const hook = load(resolve('src/app/api/payments/webhook/route')).POST;
  const payload = {
    customer: { name: 'Test buyer', phone: '9000000000' },
    delivery: {
      address: 'Test lane',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500033',
    },
    paymentMethod: 'cod',
    items: [
      {
        lineType: 'package',
        packageVariantId: 'var-travel-4-3ct',
        quantity: 1,
      },
    ],
  };
  const send = (key = randomUUID(), body = payload) =>
    order(
      new Request('http://localhost/api/orders', {
        method: 'POST',
        headers: { 'idempotency-key': key },
        body: JSON.stringify(body),
      }),
    );
  const webhook = (data, valid = true) => {
    const body = JSON.stringify(data);
    return hook(
      new Request('http://localhost/api/payments/webhook', {
        method: 'POST',
        headers: {
          'x-dinedura-signature': valid
            ? createHmac('sha256', secret).update(body).digest('hex')
            : 'invalid',
        },
        body,
      }),
    );
  };
  const value = async (sql) => (await setup.query(sql)).rows[0].v;
  const count = (table) => value('SELECT count(*)::int v FROM ' + table);
  const reserved = () =>
    value("SELECT reserved v FROM products WHERE id='sku-bag-10-3ct'");
  const base = await reserved();
  const key = randomUUID();
  const same = await Promise.all(Array.from({ length: 32 }, () => send(key)));
  assert.equal(same.filter((r) => r.status === 201).length, 1);
  assert.equal(same.filter((r) => r.status === 200).length, 31);
  assert.equal(
    new Set(
      await Promise.all(
        same.map(async (r) => (await r.json()).order.orderNumber),
      ),
    ).size,
    1,
  );
  assert.equal(await count('orders'), 1);
  assert.equal(await reserved(), base + 4);
  assert.equal(
    (await send(key, { ...payload, couponCode: 'different' })).status,
    409,
  );
  t.diagnostic(
    '32 simultaneous submissions, one order and one reservation per component',
  );
  const items = [
    { lineType: 'package', packageVariantId: 'var-meal-cls-15', quantity: 1 },
  ];
  await setup.query(
    "UPDATE products SET data=jsonb_set(data,'{stock}',to_jsonb(reserved+15)) WHERE id='sku-bag-7-plt'",
  );
  const race = await Promise.all(
    Array.from({ length: 24 }, () => send(randomUUID(), { ...payload, items })),
  );
  assert.equal(race.filter((r) => r.status === 201).length, 1);
  assert.equal(race.filter((r) => r.status === 400).length, 23);
  assert.equal(
    await value(
      "SELECT stock-reserved v FROM products WHERE id='sku-bag-7-plt'",
    ),
    0,
  );
  t.diagnostic(
    '24 distinct checkouts competed for the last pack, exactly one succeeded',
  );
  const locker = await pool.connect();
  try {
    await locker.query('BEGIN');
    await locker.query(
      "SELECT id FROM products WHERE id='sku-bag-7-plt' FOR UPDATE",
    );
    assert.equal((await send()).status, 201);
    t.diagnostic('Independent checkout completed while another SKU was locked');
  } finally {
    await locker.query('ROLLBACK');
    locker.release();
  }
  const start = await count('orders'),
    led = await count('inventory_ledger'),
    pending = await reserved();
  await setup.query(
    'ALTER TABLE audit_logs ADD CONSTRAINT inject_failure CHECK(false) NOT VALID',
  );
  const attempt = randomUUID();
  assert.equal((await send(attempt)).status, 503);
  assert.equal(await count('orders'), start);
  assert.equal(await reserved(), pending);
  assert.equal(await count('inventory_ledger'), led);
  await setup.query('ALTER TABLE audit_logs DROP CONSTRAINT inject_failure');
  assert.equal((await send(attempt)).status, 201);
  t.diagnostic(
    'Injected audit write failure rolled back the entire checkout, retry succeeded',
  );
  const simulate = async () => {
    const response = await send();
    assert.equal(response.status, 201);
    const orderId = (await response.json()).order.orderNumber;
    const row = (
      await setup.query('SELECT data FROM orders WHERE order_number=$1', [
        orderId,
      ])
    ).rows[0].data;
    row.status = 'Pending Payment';
    row.paymentMethod = 'upi';
    await setup.query('UPDATE orders SET data=$1 WHERE order_number=$2', [
      row,
      orderId,
    ]);
    return {
      eventId: randomUUID(),
      orderId,
      status: 'paid',
      paymentReference: randomUUID(),
      currency: 'INR',
      amount: row.totalAmount,
    };
  };
  const paid = await simulate(),
    before = await reserved();
  assert.equal((await webhook(paid, false)).status, 401);
  assert.equal((await webhook({ ...paid, amount: 1 })).status, 409);
  const results = await Promise.all(
    Array.from({ length: 20 }, () => webhook(paid)),
  );
  assert.ok(results.every((r) => r.status === 200));
  assert.equal(await reserved(), before - 4);
  assert.equal(await count('payment_events'), 1);
  assert.equal((await webhook({ ...paid, eventId: randomUUID() })).status, 409);
  const failed = { ...(await simulate()), status: 'failed' };
  assert.equal(
    (await webhook({ ...failed, eventId: paid.eventId })).status,
    409,
  );
  assert.equal((await webhook(failed)).status, 200);
  assert.equal(await reserved(), before - 4);
  assert.equal(await count('payment_events'), 2);
  t.diagnostic(
    '20 signed test event deliveries settled once. Invalid signatures, changed amounts and reused event IDs rejected. Failed payment released stock.',
  );

  // Local route timings include database waits, but exclude HTTP and any provider.
  const times = [];
  const initial = await count('orders');
  await setup.query(
    "UPDATE products SET data=jsonb_set(data,'{stock}',to_jsonb(reserved+5000))",
  );
  const started = performance.now();
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      for (let n = 0; n < 15; n++) {
        const begin = performance.now();
        const r = await send();
        assert.equal(r.status, 201);
        times.push(performance.now() - begin);
      }
    }),
  );
  const duration = performance.now() - started;
  assert.equal(await count('orders'), initial + 120);
  times.sort((a, b) => a - b);
  t.diagnostic(
    '120 same-pack orders / 8 concurrent workers, ' +
      Math.round(120000 / duration) +
      ' orders/s, p95 ' +
      times[113].toFixed(1) +
      ' ms',
  );
});
