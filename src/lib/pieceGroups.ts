import type { PieceInfo } from './catalogue';

/** Pieces that differ only by size share one card, in this order. */
const groups: {
  key: string;
  name: string;
  image: string;
  choice?: string;
  options: Record<string, string>;
}[] = [
  {
    key: 'sugarcane-plate',
    name: 'Sugarcane plate',
    image: 'card-plate-sugarcane.webp',
    options: {
      'DD-BAG-7-PLT': '7 inch',
      'DD-BAG-10-PLT': '10 inch',
      'DD-BAG-11-PLT': '11 inch',
    },
  },
  {
    key: 'areca-plate',
    name: 'Areca palm leaf plate',
    image: 'card-plate-areca.webp',
    options: {
      'DD-ARE-8-PLT': '8 inch',
      'DD-ARE-10-PLT': '10 inch',
      'DD-ARE-12-PLT': '12 inch',
    },
  },
  {
    key: 'meal-tray',
    name: 'Sugarcane meal tray',
    image: 'card-tray.webp',
    options: { 'DD-BAG-10-3CT': '10 inch, 3 compartments' },
  },
  {
    key: 'sugarcane-bowl',
    name: 'Sugarcane bowl',
    image: 'card-bowl-sugarcane.webp',
    options: { 'DD-BAG-180-BWL': '180 ml' },
  },
  {
    key: 'areca-bowl',
    name: 'Areca palm leaf bowl',
    image: 'card-bowl-areca.webp',
    options: { 'DD-ARE-4-BWL': '4 inch' },
  },
  {
    key: 'ripple-cup',
    name: 'Ripple paper cup',
    image: 'card-cup-ripple.webp',
    options: { 'DD-CUP-210-RIP': '210 ml' },
  },
  {
    key: 'double-wall-cup',
    name: 'Double-wall paper cup',
    image: 'card-cup-double.webp',
    options: { 'DD-CUP-150-DW': '150 ml' },
  },
  {
    key: 'wooden-cutlery',
    name: 'Wooden spoon and fork',
    image: 'card-cutlery-wood.webp',
    choice: 'Piece',
    options: { 'DD-CUT-SPN-140': 'Spoon', 'DD-CUT-FRK-140': 'Fork' },
  },
  {
    key: 'paper-cutlery',
    name: 'Paper spoon and fork',
    image: 'card-cutlery-paper.webp',
    choice: 'Piece',
    options: { 'DD-CUT-SPN-PAP': 'Spoon', 'DD-CUT-FRK-PAP': 'Fork' },
  },
  {
    key: 'table-napkin',
    name: 'Table napkin',
    image: 'card-napkin.webp',
    options: { 'DD-NAP-TBL': '2-ply, 30 × 30 cm' },
  },
  {
    key: 'pocket-tissues',
    name: 'Pocket tissues',
    image: 'pocket-tissues.svg',
    options: { 'DD-NAP-PKT15': '15 sheets in a pack' },
  },
  {
    key: 'waste-bag',
    name: 'Waste bag',
    image: 'waste-bag.svg',
    options: { 'DD-LIN-MED': 'Medium', 'DD-LIN-LRG': 'Large' },
  },
];

export interface PieceOption {
  label: string;
  piece: PieceInfo;
}
export interface PieceGroup {
  key: string;
  name: string;
  image: string;
  /** What the buyer is choosing between: a size, or a spoon or fork. */
  choice: string;
  options: PieceOption[];
}

/** Anything not listed above, such as a new product, gets a card of its own. */
export function groupPieces(pieces: PieceInfo[]): PieceGroup[] {
  const bySku = new Map(pieces.map((piece) => [piece.sku, piece]));
  const listed = groups.flatMap((group) => {
    const options = Object.entries(group.options).flatMap(([sku, label]) => {
      const piece = bySku.get(sku);
      bySku.delete(sku);
      return piece ? [{ label, piece }] : [];
    });
    return options.length
      ? [
          {
            key: group.key,
            name: group.name,
            image: '/images/catalog/' + group.image,
            choice: group.choice || 'Size',
            options,
          },
        ]
      : [];
  });
  const others = [...bySku.values()].map((piece) => ({
    key: piece.sku,
    name: piece.name,
    image: piece.photo,
    choice: 'Size',
    options: [{ label: piece.size, piece }],
  }));
  return [...listed, ...others];
}
