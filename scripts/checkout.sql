-- Apply once, inside a transaction after importing existing orders.
CREATE SEQUENCE order_serial START 1001;
SELECT setval('order_serial', greatest(1001,coalesce(max(substring(order_number from '-([0-9]+)$')::bigint)+1,1001)),false) FROM orders;
CREATE SEQUENCE entry_serial;
SELECT setval('entry_serial', greatest(1,1-min(position)),false) FROM (
 SELECT position FROM inventory_ledger UNION ALL SELECT position FROM audit_logs
 UNION ALL SELECT position FROM orders UNION ALL SELECT position FROM quotes
) existing;
CREATE TABLE checkout_requests (
 key_hash text PRIMARY KEY,
 fingerprint text NOT NULL,
 order_id text NOT NULL UNIQUE REFERENCES orders(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE payment_events (
 event_id text PRIMARY KEY,
 fingerprint text NOT NULL,
 order_id text NOT NULL REFERENCES orders(id),
 status text NOT NULL CHECK(status IN ('paid','failed')),
 amount numeric(14,2) NOT NULL CHECK(amount>0),
 currency text NOT NULL CHECK(currency='INR'),
 payment_reference text NOT NULL,
 received_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON payment_events(order_id);
CREATE INDEX ON inventory_ledger(position);
CREATE INDEX ON audit_logs(position);
CREATE INDEX ON orders(position);
CREATE INDEX ON quotes(position);
