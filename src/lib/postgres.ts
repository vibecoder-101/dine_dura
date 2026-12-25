import { Pool } from 'pg';
import { databaseConnection } from './databaseConnection';

const runtime = globalThis as typeof globalThis & { ddPool?: Pool };
export function database() {
  if (!process.env.DATABASE_URL) throw Error('DATABASE_URL is missing');
  if (!runtime.ddPool) {
    runtime.ddPool = new Pool({
      ...databaseConnection(process.env.DATABASE_URL),
      max: 8,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
      // Timed here, not by a startup setting: hosted connection poolers refuse
      // statement_timeout at connect. Transactions set their own limits.
      query_timeout: 10000,
      keepAlive: true,
    });
    runtime.ddPool.on('error', (err) =>
      console.error('Idle database connection failed', err.name),
    );
  }
  return runtime.ddPool;
}
