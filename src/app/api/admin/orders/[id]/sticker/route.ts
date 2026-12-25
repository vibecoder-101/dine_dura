import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { guard } from '@/lib/admin-access';
import { findOrder } from '@/lib/store';
import {
  buildOrderStickerBoxes,
  renderStandaloneStickerHtml,
  stickerFilename,
} from '@/lib/sticker';

export const dynamic = 'force-dynamic';

const MIME_BY_EXT: Record<string, string> = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await guard(req);
  if (denied) return denied;

  const { id } = await params;
  const order = await findOrder(id);
  if (!order) {
    return Response.json({ error: 'Order not found.' }, { status: 404 });
  }

  const boxes = buildOrderStickerBoxes(order);
  const publicDir = path.join(process.cwd(), 'public');
  const uniquePaths = new Set(
    boxes.flatMap((box) => box.rows.map((row) => row.image)),
  );
  const dataUriMap = new Map<string, string>();

  for (const relPath of uniquePaths) {
    try {
      const normalized = relPath.replace(/^\/+/, '');
      const fullPath = path.join(publicDir, normalized);
      // Prevent any path traversal outside public/
      if (!fullPath.startsWith(publicDir)) continue;
      const bytes = await readFile(fullPath);
      const ext = path.extname(fullPath).toLowerCase();
      const mime = MIME_BY_EXT[ext] ?? 'application/octet-stream';
      dataUriMap.set(
        relPath,
        `data:${mime};base64,${bytes.toString('base64')}`,
      );
    } catch {
      // Leave fallback empty if asset is missing
    }
  }

  const html = renderStandaloneStickerHtml(
    order,
    boxes,
    (imgPath) => dataUriMap.get(imgPath) ?? imgPath,
  );
  const filename = stickerFilename(order.orderNumber, 'html');
  const url = new URL(req.url);
  const asDownload = url.searchParams.get('download') !== '0';

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(asDownload
        ? { 'Content-Disposition': `attachment; filename="${filename}"` }
        : {}),
    },
  });
}
