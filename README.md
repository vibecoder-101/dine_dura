# Dine Dura

The local app uses PostgreSQL 18 on 127.0.0.1 port 5432. Start with `npm run dev -- -p 3002`. Visit `/account` for customer sign-in and `/admin` for owner operations. The existing database is already initialized.

The server loads DATABASE_URL and DINE_DURA_ADMIN_KEY from the ignored .env.local file. Keep them private. The application connects as dine_dura_app. The PostgreSQL administrator password is only required for initial provisioning.

For a new instance, install dependencies, supply a private .data/dine-dura-db.json export, set PGPASSWORD temporarily in the setup process and run `node scripts/setup-postgres.mjs`. The setup creates the dine_dura database and application role, verifies the imported rows and appends a generated connection string to .env.local. Configure a separate randomly generated DINE_DURA_ADMIN_KEY of at least 24 characters. Never run initial setup against an existing installation.

## Putting the site online

A hosted site cannot reach the PostgreSQL on this computer, so it needs its own online database.

1. In the Vercel project, open Storage, create a Postgres database and connect it to the project. This adds DATABASE_URL to the project. Choose a region close to where the site's functions run.
2. Put the same connection string in a file named `.env.online` in this folder, as `ONLINE_DATABASE_URL=...`. Git ignores this file.
3. Run `npm run db:online`. It creates the tables and copies the materials, products, packs, occasions and compliance records. Local orders, quotes, customers and logs are not copied. It stops without changing anything if the online database already has tables.
4. Add DINE_DURA_ADMIN_KEY to the Vercel project (at least 24 characters, different from the local one), then redeploy.

Run `npm run test:operations` for isolated PostgreSQL integration tests using temporary tables and seeded records. See [the operations plan](BACKEND-PLAN.md) for deployment work. Development checkout simulates online payments and changes inventory. Use a separate database for public orders.
