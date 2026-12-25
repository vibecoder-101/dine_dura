import { NextResponse } from 'next/server';
import { readDb } from '@/lib/store';

export async function GET() {
  const db = await readDb();
  const occasions = db.occasions
    .filter((o) => o.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return NextResponse.json({ occasions });
}
