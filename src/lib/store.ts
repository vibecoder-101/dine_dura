import fs from 'fs';
import path from 'path';
import { createSeedState } from './seed-data';
import { DatabaseState } from './types';

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'dine-dura-db.json');

// Use globalThis singleton to survive Next.js HMR reloads cleanly
const globalForStore = globalThis as unknown as {
  __dineDuraDb?: DatabaseState;
  __dineDuraWriteLock?: Promise<void>;
};

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDb(): DatabaseState {
  if (globalForStore.__dineDuraDb) {
    return globalForStore.__dineDuraDb;
  }

  try {
    ensureDir();
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseState;
      globalForStore.__dineDuraDb = parsed;
      return parsed;
    }
  } catch (err) {
    console.error('[dine-dura-store] Failed to read DB file, falling back to seed:', err);
  }

  const seeded = createSeedState();
  globalForStore.__dineDuraDb = seeded;
  try {
    ensureDir();
    fs.writeFileSync(DB_FILE, JSON.stringify(seeded, null, 2), 'utf-8');
  } catch {
    // Read-only filesystem fallback (e.g. serverless preview)
  }
  return seeded;
}

export async function withDbTransaction<T>(fn: (db: DatabaseState) => T | Promise<T>): Promise<T> {
  const previous = globalForStore.__dineDuraWriteLock ?? Promise.resolve();
  let release!: () => void;
  globalForStore.__dineDuraWriteLock = new Promise<void>((res) => {
    release = res;
  });

  await previous;
  try {
    const db = readDb();
    const result = await fn(db);
    globalForStore.__dineDuraDb = db;
    try {
      ensureDir();
      const tmp = `${DB_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf-8');
      fs.renameSync(tmp, DB_FILE);
    } catch {
      // Ignore write error in read-only env while preserving memory state
    }
    return result;
  } finally {
    release();
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
