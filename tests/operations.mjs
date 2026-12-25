// Run with node --env-file=.env.local --test tests/operations.mjs. Only temporary tables are visible.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Client } from 'pg';
import { resolve } from 'node:path';
import { jar, loaded, load } from './load.mjs';
test('owner access, materials, fulfilment and reconciliation', async (t) => {
  assert.ok(process.env.DATABASE_URL);
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  t.after(() => client.end());
  await client.query('SET search_path TO pg_temp');
  await client.query(
    readFileSync('scripts/schema.sql', 'utf8').replaceAll(
      'CREATE TABLE',
      'CREATE TEMP TABLE',
    ),
  );
  loaded.set(resolve('src/lib/postgres'), {
    database: () => ({
      query: client.query.bind(client),
      connect: async () => ({
        query: client.query.bind(client),
        release: () => {},
      }),
    }),
  });
  const seed = load(resolve('src/lib/seed-data')).createSeedState();
  await client.query(
    readFileSync('scripts/checkout.sql', 'utf8')
      .replaceAll('CREATE TABLE', 'CREATE TEMP TABLE')
      .replaceAll('CREATE SEQUENCE', 'CREATE TEMP SEQUENCE'),
  );
  for (const [key, rows] of Object.entries(seed)) {
    const table = key.replace(/[A-Z]/g, (m) => '_' + m.toLowerCase());
    for (const [index, row] of rows.entries())
      await client.query(
        'INSERT INTO ' + table + '(id,position,data) VALUES($1,$2,$3)',
        [row.id, index, row],
      );
  }
  await client.query("SELECT setval('order_serial',1002,false)");
  process.env.DINE_DURA_ADMIN_KEY = crypto.randomUUID();
  process.env.NODE_ENV = 'development';
  const api = (name, method = 'GET', data, id) =>
    load(resolve('src/app/api', name, 'route'))[method](
      new Request('http://localhost/api/' + name, {
        method,
        headers: {
          origin: 'http://localhost',
          host: 'localhost',
          'idempotency-key': crypto.randomUUID(),
        },
        body: JSON.stringify(data),
      }),
      { params: Promise.resolve({ id }) },
    );
  assert.equal((await api('admin/overview')).status, 401);
  assert.equal(
    (
      await api('admin/session', 'POST', {
        key: process.env.DINE_DURA_ADMIN_KEY,
      })
    ).status,
    200,
  );
  // Sign-ins must hold on every server, so nothing may depend on module memory.
  const signedIn = jar.get('dd_owner');
  const accessWith = async (token) => {
    jar.set('dd_owner', token);
    return (await api('admin/overview')).status;
  };
  const adminKey = process.env.DINE_DURA_ADMIN_KEY;
  const [expires, random, signature] = signedIn.split('.');
  const past = Date.now() - 1000 + '.' + random;
  const expired = createHmac('sha256', adminKey)
    .update('dd_owner:' + past)
    .digest('hex');
  assert.equal(await accessWith(past + '.' + expired), 401);
  assert.equal(
    await accessWith([Number(expires) + 1, random, signature].join('.')),
    401,
  );
  process.env.DINE_DURA_ADMIN_KEY = crypto.randomUUID();
  assert.equal(await accessWith(signedIn), 401);
  process.env.DINE_DURA_ADMIN_KEY = adminKey;
  assert.equal(await accessWith(signedIn), 200);
  const overview = async () => await (await api('admin/overview')).json();
  const original = await overview();
  const {
    id,
    name,
    shortName,
    tagline,
    description,
    sourceStory,
    useGuidance,
    disposalGuidance,
  } = original.materials[0];
  const material = {
    id,
    name,
    shortName,
    tagline,
    description,
    sourceStory,
    useGuidance,
    disposalGuidance,
  };
  assert.equal(
    (
      await api('admin/materials', 'PATCH', {
        ...material,
        verificationStatus: 'verified',
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await api('admin/materials', 'PATCH', {
        ...material,
        tagline: 'Pilot test',
      })
    ).status,
    200,
  );
  assert.equal((await overview()).materials[0].tagline, 'Pilot test');
  const payload = {
    customer: { name: 'Test shopper', phone: '9000000000' },
    delivery: {
      address: 'Test street',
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
  const create = async (body = payload) => {
    const r = await api('orders', 'POST', body);
    const d = await r.json();
    assert.equal(r.status, 201, d.error);
    return d.order.orderNumber;
  };
  // Only packs for a group are sold, even if an old page sends something else.
  for (const line of [
    { lineType: 'package', packageVariantId: 'var-solo-1', quantity: 1 },
    { lineType: 'addon', productVariantId: 'sku-bag-7-plt', quantity: 1 },
  ])
    assert.equal(
      (await api('orders', 'POST', { ...payload, items: [line] })).status,
      400,
    );
  const number = await create();
  const owner = jar.get('dd_owner');
  jar.delete('dd_owner');
  assert.equal(
    (await api('orders/[id]', 'GET', undefined, number)).status,
    404,
  );
  jar.set('dd_owner', owner);
  const order = async () =>
    (await overview()).orders.find((o) => o.orderNumber === number);
  const first = await order();
  jar.delete('dd_owner');
  jar.set('dd_' + number, first.id);
  assert.equal(
    (await api('orders/[id]', 'GET', undefined, number)).status,
    200,
  );
  jar.set('dd_owner', owner);
  assert.equal(first.paymentStatus, 'pending');
  const change = async (action, data = {}, status = 200, o) => {
    o ??= await order();
    const result = await api(
      'admin/orders/[id]',
      'PATCH',
      { action, updatedAt: o.updatedAt, ...data },
      o.id,
    );
    assert.equal(result.status, status, await result.text());
  };
  await change('collect', { receipt: 'test', amount: first.totalAmount }, 409);
  await change('advance');
  await change('advance', {}, 409, first);
  await change('advance', {}, 409);
  for (const line of first.items)
    for (const c of line.components)
      await change('pick', { line: line.id, sku: c.sku, picked: true });
  await change('advance');
  await change('advance', {}, 409);
  await change('advance', { tracking: 'TRACK1' });
  await change('advance');
  await change('collect', { receipt: 'test', amount: 1 }, 409);
  await change('collect', { receipt: 'test', amount: first.totalAmount });
  await change('collect', { receipt: 'test', amount: first.totalAmount }, 409);
  const second = await create();
  await change(
    'cancel',
    { reason: 'Test cancel' },
    200,
    (await overview()).orders.find((o) => o.orderNumber === second),
  );
  const state = await overview();
  for (const product of original.products) {
    const updated = state.products.find((p) => p.id === product.id);
    assert.equal(updated.reservedStock, product.reservedStock);
    assert.equal(
      updated.stock,
      product.stock -
        (first.items[0].components.find((c) => c.sku === product.sku)
          ?.quantitySnapshot || 0),
    );
  }
  await create({ ...payload, paymentMethod: 'upi' });
  assert.equal((await overview()).metrics.totalRevenue, first.totalAmount);
  jar.delete('dd_owner');
  const credentials = {
    name: 'Test Shopper',
    email: 'case@example.test',
    password: crypto.randomUUID(),
  };
  const register = async (data) =>
    api('customer/session', 'POST', { ...data, action: 'register' });
  assert.equal((await register(credentials)).status, 200);
  const mine = await create();
  const readMine = async () =>
    (await api('orders/[id]', 'GET', undefined, mine)).status;
  assert.equal(await readMine(), 200);
  await api('customer/session', 'DELETE');
  assert.equal(await readMine(), 404);
  assert.equal(
    (await register({ ...credentials, email: 'other@example.test' })).status,
    200,
  );
  assert.equal(await readMine(), 404);
  await api('customer/session', 'DELETE');
  assert.equal((await register(credentials)).status, 401);
  assert.equal(
    (
      await api('customer/session', 'POST', {
        ...credentials,
        action: 'login',
        password: crypto.randomUUID(),
      })
    ).status,
    401,
  );
  assert.equal(
    (await api('customer/session', 'POST', { ...credentials, action: 'login' }))
      .status,
    200,
  );
  assert.equal(await readMine(), 200);
  assert.equal((await api('admin/overview')).status, 401);
  jar.set('dd_owner', owner);
  process.env.NODE_ENV = 'production';
  assert.equal(
    (await api('orders', 'POST', { ...payload, paymentMethod: 'upi' })).status,
    409,
  );
  assert.equal((await api('payments/webhook', 'POST', {})).status, 503);
  await api('admin/session', 'DELETE');
  assert.equal(
    (await api('admin/inventory', 'POST', { actorRole: 'Super Admin' })).status,
    401,
  );
});
