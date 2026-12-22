import { NextRequest, NextResponse } from 'next/server';
import { lookupPincode } from '@/lib/domain';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code') || '';
  return NextResponse.json(lookupPincode(code));
}
