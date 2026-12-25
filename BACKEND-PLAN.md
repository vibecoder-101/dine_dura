# Dine Dura operations plan

## 1. Local operations, first release

One owner signs in at /admin with DINE_DURA_ADMIN_KEY from .env.local. Use the value after the equals sign. Keep this file private. Restarting the development server clears owner sessions. Customer sessions expire after 14 days or at sign-out. Sign out on shared devices.

| Area | Daily task | Completion check |
| --- | --- | --- |
| Materials | Edit descriptions, origin, use and disposal guidance. Review evidence separately. | Storefront reflects published text. Prior order snapshots remain unchanged. |
| Inventory | Adjust stock with a reason. Review reservations and shortages. | Available units never fall below zero. |
| Orders | Check delivery details, pick each component including the liner, record tracking, then deliver. | An incomplete pick cannot ship. |
| Payments | Reconcile cash on delivery against a receipt after delivery. Inspect test payments separately. | A receipt updates one order once. Simulated payments stay out of collections. |
| Catalogue | Review capacity and change prices or publication state. | Published packs still satisfy the liner rule. |

PostgreSQL now stores catalogue, order, inventory, audit and customer records. Each order retains its item snapshots. The JSON file is the original import backup. Customer accounts use /account. Only orders placed while signed in appear there. The seed order and online checkout in development are demonstrations. No money moves through the application. Production online checkout remains disabled. Retain the original box art only for its matching edition.

## 2. Before accepting customer orders

1. Schedule PostgreSQL backups and verify restoration. Business writes now use scoped transactions with ordered row locks. Paginate admin order and payment history as volume grows. Add email verification and account recovery before public registration.
2. Use named staff accounts, MFA and server-enforced access by job. Catalogue staff edit materials, operations handle picking and dispatch, finance reconciles collections and refunds, support gets limited customer details. Record the individual actor and change history. Add sign-in throttling, session revocation and retention rules.
3. Add independent evidence review before publishing new environmental or safety claims. Store supplier documents privately and track expiry. Add stock reservation expiry and reconciliation for abandoned orders. Define cancellation, returns and damaged stock procedures.
4. Repeat the concurrency suite against the launch environment and exercise delayed provider responses, connection loss during commit and restoration from backup. Alert on payment mismatches and transaction timeouts.

## 3. Online payments and launch

Choose the merchant gateway and settlement account with the owner. Use hosted checkout and server-created payment orders in INR. Verify provider events against the original body, expected amount, currency and order before marking payment captured. Record each event once and reconcile settlement reports daily. Model partial refunds separately from physical returns. Never collect raw card credentials in the admin.

Run sandbox tests for success, abandonment, failure, duplicate events, delayed capture, chargebacks and refunds. Require a verified test settlement and refund before enabling live credentials. Alert on reconciliation mismatches and missing stock. Run a pilot with one delivery zone, then expand after the first stock and payment reconciliation.



## Checkout recovery and testing

The browser sends a UUIDv4 in the Idempotency-Key header for each checkout attempt and keeps it in session storage until confirmation. A retry with the same key, identity and validated fields returns the original order. Changing the details of a committed request returns HTTP 409. After a timeout, retry in the same tab. Verify the existing order before starting a new checkout in another tab. Treat order numbers as identifiers that may have gaps.

Inventory, order data, audit entries and the request record commit together. Order edits and payment events lock the affected order before product rows. Checkout locks the selected pack definitions for reading and then locks the product rows in ID order. PostgreSQL enforces unique payment references and event IDs. The signed webhook route is development-only and uses INR amounts in rupees. Test events use a pending order fixture. A real provider requires its own payment lifecycle, signature verification and settlement reconciliation.

Run `npm run test:operations` for the single-connection regression suite. For local multi-connection checks, run `node --env-file=.env.local --test tests/concurrency.mjs` with PGPASSWORD temporarily available to the local fixture creator. The suite creates and removes a random isolated schema and sends requests through the application role. An expected database error 23514 is deliberately injected to verify rollback. Timings measure in-process local route calls, excluding network traffic and payment gateways.

The local pilot has already applied scripts/checkout.sql. New databases use scripts/setup-postgres.mjs. For upgrades of an earlier database, pause writes, back up and run scripts/checkout.sql once as the schema owner in one transaction, then grant the runtime role the sequence and table privileges listed in setup-postgres.mjs. Avoid mixed versions of checkout clients and servers during rollout.
