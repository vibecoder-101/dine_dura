import { studioPiece } from './studio';
import type { Order, OrderItem } from './types';

export interface StickerRow {
  sku: string;
  label: string;
  qty: number;
  image: string;
  isLiner: boolean;
}

export interface StickerBox {
  boxIndex: number;
  totalBoxes: number;
  title: string;
  subtitle: string;
  packSizeLabel: string;
  sku: string;
  orderNumber: string;
  createdDate: string;
  customerName: string;
  customerPhone: string;
  cityPincode: string;
  rows: StickerRow[];
}

export function stickerFilename(orderNumber: string, ext = 'html') {
  const safe = orderNumber.replace(/[^a-zA-Z0-9_-]/g, '-');
  return `${safe}-box-sticker.${ext}`;
}

export function shortStickerItemName(
  name: string,
  isLiner: boolean,
  qty: number,
): string {
  if (isLiner) return qty > 1 ? 'Waste Bags' : 'Waste Bag';
  return name
    .replace(/10" 3-Compartment Bagasse Meal Tray/i, '10" 3CT Trays')
    .replace(/11" Sugarcane Bagasse Dinner Plate/i, '11" Plates')
    .replace(/10" Sugarcane Bagasse Plate/i, '10" Plates')
    .replace(/7" Sugarcane Bagasse Snack Plate/i, '7" Bagasse')
    .replace(/180ml Sugarcane Bagasse Bowl/i, '180ml Bowls')
    .replace(/12" Areca Palm-Leaf Dinner Plate/i, '12" Areca Plates')
    .replace(/10" Areca Palm-Leaf Plate/i, '10" Areca Plates')
    .replace(/8" Areca Palm-Leaf Snack Plate/i, '8" Areca Plates')
    .replace(/4" Areca Palm-Leaf Bowl/i, '4" Areca Bowls')
    .replace(/210ml Kraft Ripple Paper Cup/i, '210ml Cups')
    .replace(/150ml Double-Wall Kraft Paper Cup/i, '150ml Cups')
    .replace(/140mm Wooden Spoon/i, 'Spoons')
    .replace(/140mm Wooden Fork/i, 'Forks')
    .replace(/Eco Paper Spoon/i, 'Paper Spoons')
    .replace(/Eco Paper Fork/i, 'Paper Forks')
    .replace(/Pocket Tissue Napkins \(15 Sheets\)/i, 'Napkins')
    .replace(/Soft Table Napkins \(2-Ply\)/i, 'Napkins')
    .replace(/Napkins \(1 Pocket Tissue Pack\)/i, 'Napkins')
    .trim();
}

function formatBoxTitle(item: OrderItem): { title: string; subtitle: string } {
  const cleanName = item.nameSnapshot
    .replace(/^DD\s+/i, '')
    .replace(/\s+Pack$/i, ' Pack')
    .trim();

  if (item.lineType === 'addon') {
    return { title: 'EXTRA ITEMS', subtitle: cleanName };
  }

  const lowerName = cleanName.toLowerCase();
  if (lowerName.includes('snacks')) {
    const edition = item.variantLabelSnapshot.split('—')[0]?.trim() || 'Classic';
    return { title: 'SNACKS PARTY', subtitle: edition };
  }
  if (lowerName.includes('meal')) {
    const rawEd = item.variantLabelSnapshot.split('—')[0]?.trim() || 'Classic';
    const edition = /mixed|fusion/i.test(rawEd) ? 'Mixed' : rawEd;
    return { title: 'MEAL PARTY', subtitle: edition };
  }
  if (lowerName.includes('travel')) {
    const isRound = item.variantLabelSnapshot.toLowerCase().includes('circular');
    return {
      title: 'TRAVEL PACK',
      subtitle: isRound ? 'Round Bagasse Set' : 'Square 3CT Bagasse',
    };
  }
  if (lowerName.includes('pooja')) {
    return { title: 'POOJA PACK', subtitle: 'Areca + Bagasse' };
  }
  if (lowerName.includes('prasad')) {
    return { title: 'PRASAD PACK', subtitle: 'Bagasse + Areca' };
  }

  return {
    title: cleanName.toUpperCase(),
    subtitle: item.variantLabelSnapshot.replace(/Persons/i, 'Guests'),
  };
}

export function buildOrderStickerBoxes(order: Order): StickerBox[] {
  const rawBoxes: Omit<StickerBox, 'boxIndex' | 'totalBoxes'>[] = [];
  const createdDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const cityPincode = [order.delivery.city, order.delivery.pincode]
    .filter(Boolean)
    .join(' — ');

  const addonLines = order.items.filter((i) => i.lineType === 'addon');
  const packLines = order.items.filter((i) => i.lineType !== 'addon');

  for (const item of packLines) {
    const count = Math.max(1, item.quantity || 1);
    const { title, subtitle } = formatBoxTitle(item);
    const packSizeLabel = item.servesCountSnapshot
      ? `Pack Size: ${item.servesCountSnapshot} ${item.servesCountSnapshot === 1 ? 'Person' : 'Persons'}`
      : 'Custom Box Contents';

    // Exact per-box item quantities (divide order-line total snapshot by pack count)
    const rows: StickerRow[] = item.components.map((c) => {
      const perBoxQty = Math.max(1, Math.round(c.quantitySnapshot / count));
      return {
        sku: c.sku,
        label: shortStickerItemName(c.nameSnapshot, c.isLiner, perBoxQty),
        qty: perBoxQty,
        image: studioPiece(c.sku) || '/images/atelier/liner.svg',
        isLiner: c.isLiner,
      };
    });

    for (let copy = 0; copy < count; copy++) {
      rawBoxes.push({
        title,
        subtitle,
        packSizeLabel,
        sku: item.sku,
        orderNumber: order.orderNumber,
        createdDate,
        customerName: order.customer.name,
        customerPhone: order.customer.phone,
        cityPincode,
        rows,
      });
    }
  }

  if (addonLines.length > 0) {
    rawBoxes.push({
      title: 'ADD-ON ITEMS',
      subtitle: 'Extra Tableware',
      packSizeLabel: `${addonLines.length} Extra Item${addonLines.length === 1 ? '' : 's'}`,
      sku: 'ADDONS',
      orderNumber: order.orderNumber,
      createdDate,
      customerName: order.customer.name,
      customerPhone: order.customer.phone,
      cityPincode,
      rows: addonLines.map((line) => ({
        sku: line.sku,
        label: shortStickerItemName(line.nameSnapshot, false, line.quantity),
        qty: line.quantity,
        image: studioPiece(line.sku) || '/images/atelier/liner.svg',
        isLiner: line.sku.includes('LIN'),
      })),
    });
  }

  const totalBoxes = rawBoxes.length;
  return rawBoxes.map((box, idx) => ({
    ...box,
    boxIndex: idx + 1,
    totalBoxes,
  }));
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderStandaloneStickerHtml(
  order: Order,
  boxes: StickerBox[],
  resolveImage: (publicPath: string) => string,
): string {
  const title = stickerFilename(order.orderNumber, '').replace(/\.$/, '');
  const cardsHtml = boxes
    .map((box) => {
      const rowsHtml = box.rows
        .map(
          (row) => `
          <div class="row${row.isLiner ? ' liner' : ''}">
            <span class="chk" aria-hidden="true"></span>
            <span class="thumb"><img src="${resolveImage(row.image)}" alt="" /></span>
            <span class="label">${escapeHtml(row.label)}</span>
            <span class="qty">× ${row.qty}</span>
          </div>`,
        )
        .join('');

      return `
      <section class="sticker">
        <header class="hdr">
          <div class="brand-line">DINE DURA · BOX STICKER</div>
          <h1>${escapeHtml(box.title)}</h1>
          <div class="sub">${escapeHtml(box.subtitle)}</div>
        </header>
        <div class="size-band">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
          </svg>
          <span>${escapeHtml(box.packSizeLabel)}</span>
        </div>
        <div class="rows">${rowsHtml}</div>
        <footer class="ftr">
          <div>
            <strong>${escapeHtml(box.orderNumber)}</strong>
            <span>Box ${box.boxIndex} of ${box.totalBoxes}</span>
          </div>
          <div class="meta">
            <span>${escapeHtml(box.customerName)} · ${escapeHtml(box.customerPhone)}</span>
            <span>${escapeHtml(box.cityPincode)} · ${escapeHtml(box.createdDate)}</span>
          </div>
        </footer>
      </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: 105mm 148mm; margin: 4mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: #efeade;
      color: #143624;
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }
    .toolbar {
      display: flex;
      gap: 10px;
      align-items: center;
      background: #fff;
      padding: 10px 16px;
      border-radius: 999px;
      box-shadow: 0 4px 16px rgba(18, 54, 38, 0.12);
      font-size: 13px;
    }
    .toolbar button {
      background: #14422a;
      color: #fff;
      border: 0;
      padding: 8px 16px;
      border-radius: 999px;
      font-weight: 600;
      cursor: pointer;
    }
    .sticker {
      width: 97mm;
      background: #fdf9ed;
      border: 3px solid #14422a;
      border-radius: 18px;
      overflow: hidden;
      page-break-after: always;
      box-shadow: 0 10px 30px rgba(18, 54, 38, 0.14);
    }
    .sticker:last-of-type { page-break-after: auto; }
    .hdr {
      background: #14422a;
      color: #fbf7e6;
      text-align: center;
      padding: 14px 14px 12px;
    }
    .brand-line {
      font-size: 9px;
      letter-spacing: 0.16em;
      font-weight: 700;
      color: #e6d89c;
      margin-bottom: 3px;
    }
    .hdr h1 {
      font-size: 24px;
      line-height: 1.05;
      letter-spacing: 0.02em;
      font-weight: 800;
    }
    .hdr .sub {
      font-size: 13.5px;
      font-weight: 600;
      color: #f4e7ad;
      margin-top: 3px;
    }
    .size-band {
      background: #f3e4a2;
      color: #14422a;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 7px 12px;
      font-size: 14px;
      font-weight: 800;
      border-bottom: 1.5px solid #dfd08b;
    }
    .rows {
      padding: 4px 14px 6px;
    }
    .row {
      display: grid;
      grid-template-columns: 14px 42px 1fr auto;
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      border-bottom: 1px solid #d5dbc7;
    }
    .row:last-child { border-bottom: 0; }
    .row.liner {
      background: #edf3ea;
      margin: 2px -8px 0;
      padding: 6px 8px;
      border-radius: 8px;
      border-bottom: 0;
    }
    .chk {
      width: 13px;
      height: 13px;
      border: 1.5px solid #14422a;
      border-radius: 3px;
      background: #fff;
    }
    .thumb {
      width: 40px;
      height: 30px;
      display: grid;
      place-items: center;
      border-radius: 6px;
      overflow: hidden;
      background: #f4efe2;
    }
    .thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .label {
      font-size: 14px;
      font-weight: 700;
      color: #133422;
    }
    .qty {
      background: #14422a;
      color: #fff;
      font-size: 13px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 8px;
      font-variant-numeric: tabular-nums;
      min-width: 48px;
      text-align: center;
    }
    .ftr {
      background: #f2ecd9;
      border-top: 1.5px solid #d6cfb9;
      padding: 8px 14px 10px;
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 10.5px;
      color: #2f4939;
    }
    .ftr > div:first-child {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11.5px;
      color: #123624;
    }
    .meta {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      font-size: 9.5px;
      color: #4f6356;
    }
    @media print {
      body { background: #fff; padding: 0; gap: 0; }
      .toolbar { display: none; }
      .sticker { box-shadow: none; width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <strong>${escapeHtml(order.orderNumber)}</strong> · ${boxes.length} box sticker${boxes.length === 1 ? '' : 's'}
    <button onclick="window.print()">Print / Save PDF</button>
  </div>
  ${cardsHtml}
</body>
</html>`;
}
