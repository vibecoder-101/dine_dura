CREATE TABLE customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL CHECK (email=lower(email)),
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE customer_sessions (
  token_hash text PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES customers ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX ON customer_sessions(expires_at);
CREATE INDEX ON customer_sessions(customer_id);
CREATE TABLE login_attempts (bucket text PRIMARY KEY, attempts integer NOT NULL, expires_at timestamptz NOT NULL);
CREATE INDEX ON login_attempts(expires_at);

-- One row per entity. Keep pack contents and order snapshots as JSONB.
CREATE TABLE materials (id text PRIMARY KEY, position bigint NOT NULL, data jsonb NOT NULL CHECK (id=data->>'id'));
CREATE TABLE products (LIKE materials INCLUDING ALL,
 sku text GENERATED ALWAYS AS (data->>'sku') STORED UNIQUE,
 material_id text GENERATED ALWAYS AS (data->>'materialId') STORED REFERENCES materials,
 stock integer GENERATED ALWAYS AS ((data->>'stock')::integer) STORED NOT NULL,
 reserved integer GENERATED ALWAYS AS ((data->>'reservedStock')::integer) STORED NOT NULL,
 CHECK (stock>=reserved AND reserved>=0));
CREATE TABLE compliance_docs (LIKE materials INCLUDING ALL);
CREATE TABLE occasions (LIKE materials INCLUDING ALL);
CREATE TABLE packages (LIKE materials INCLUDING ALL);
CREATE TABLE inventory_ledger (LIKE materials INCLUDING ALL);
CREATE TABLE orders (LIKE materials INCLUDING ALL,
 order_number text GENERATED ALWAYS AS (data->>'orderNumber') STORED UNIQUE NOT NULL,
 customer_id uuid GENERATED ALWAYS AS ((data->>'customerId')::uuid) STORED REFERENCES customers,
 status text GENERATED ALWAYS AS (data->>'status') STORED NOT NULL,
 payment_status text GENERATED ALWAYS AS (data->>'paymentStatus') STORED NOT NULL,
 total numeric(14,2) GENERATED ALWAYS AS ((data->>'totalAmount')::numeric) STORED NOT NULL CHECK(total>=0));
CREATE INDEX ON orders(customer_id,position);
CREATE UNIQUE INDEX receipt_once ON orders(lower(data->>'paymentReference')) WHERE data->>'paymentReference' IS NOT NULL;
CREATE TABLE quotes (LIKE materials INCLUDING ALL);
CREATE TABLE audit_logs (LIKE materials INCLUDING ALL);
