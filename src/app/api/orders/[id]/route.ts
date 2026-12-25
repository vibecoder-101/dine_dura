import {canReadOrder} from '@/lib/admin-access';
import { NextResponse } from 'next/server';
import { findOrder } from '@/lib/store';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const order=await findOrder(id);
  if (!order || !await canReadOrder(order)) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }
  return NextResponse.json({ order });
}
