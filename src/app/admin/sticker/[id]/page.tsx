import { notFound, redirect } from 'next/navigation';
import { isOwner } from '@/lib/admin-access';
import { findOrder } from '@/lib/store';
import { buildOrderStickerBoxes, stickerFilename } from '@/lib/sticker';
import { StickerPrintClient } from './StickerPrintClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await findOrder(id);
  return {
    title: order ? stickerFilename(order.orderNumber, '').replace(/\.$/, '') : 'Box Sticker',
  };
}

export default async function AdminOrderStickerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isOwner())) {
    redirect('/admin');
  }
  const { id } = await params;
  const order = await findOrder(id);
  if (!order) notFound();

  const boxes = buildOrderStickerBoxes(order);
  return (
    <StickerPrintClient
      orderId={order.id}
      orderNumber={order.orderNumber}
      boxes={boxes}
    />
  );
}
