import Image from 'next/image';
﻿import { useId } from 'react';

// Outlines use the 3:4 coordinate system of the original product photographs.
const pieces = {
  smallPalm: [
    'plate-areca-8in',
    'M150 113a144 97 0 1 1 0 194a144 97 0 1 1 0-194',
  ],
  medium: [
    'plate-bagasse-10in',
    'M146 87a139 113 0 1 1 0 226a139 113 0 1 1 0-226',
  ],
  large: [
    'plate-bagasse-11in',
    'M145 102a137 116 0 1 1 0 232a137 116 0 1 1 0-232',
  ],
  smallCup: [
    'cup-double-wall-150ml',
    'M42 95C42 56 203 52 204 92Q204 101 196 106L175 204Q170 231 127 229Q81 228 77 198L50 108Z',
  ],
  fibreBowl: [
    'bowl-bagasse-180ml',
    'M9 153C6 67 260 58 265 150Q266 206 196 220Q150 261 77 218Q12 200 9 153',
  ],
  paperFork: [
    'fork-paper',
    'M81 115L92 54Q99 53 96 98L105 99Q106 54 112 55Q118 56 117 98L124 99Q123 54 130 54L139 115Q140 131 125 144L123 335C123 353 94 353 93 337L97 144Q84 137 81 115',
  ],
  paperSpoon: [
    'spoon-paper',
    'M51 150Q51 127 60 126L205 132C280 24 305 272 204 169L61 166Q51 167 51 150',
  ],
  tissue: ['napkins', 'M29 77L255 71L265 294L230 301L12 302Z'],
  tray: [
    'pack-travel-3ct',
    'M7 43Q7 21 32 19L265 14Q291 13 291 38L292 264Q291 284 268 284L27 282Q7 282 6 259Z',
  ],
  palm: ['plate-areca-12in', 'M147 60a138 135 0 1 1 0 270a138 135 0 1 1 0-270'],
  white: [
    'plate-bagasse-7in',
    'M149 55a135 132 0 1 1 0 264a135 132 0 1 1 0-264',
  ],
  bowl: [
    'bowl-areca-4in',
    'M127 90C185 84 225 116 230 175C234 227 191 270 137 280C79 289 23 244 21 195C17 136 71 96 127 90',
  ],
  spoon: [
    'spoon-wooden-140mm',
    'M130 22C160 21 178 104 144 131L146 367C146 396 107 396 108 366L115 131C79 105 94 22 130 22',
  ],
  fork: [
    'fork-wooden-140mm',
    'M108 49L114 50L116 92L119 50L128 50L131 92L134 51L143 50L146 92L149 49L156 48L159 131Q158 143 146 156L147 374C147 396 114 396 115 374L119 157Q103 142 105 125Z',
  ],
  cup: [
    'cup-ripple-210ml',
    'M26 90C26 46 228 36 232 83Q232 96 225 101L192 234Q185 275 135 275Q93 275 80 247L33 101Z',
  ],
};

export function Piece({ kind }: { kind: keyof typeof pieces }) {
  const id = useId();
  const [photo, outline] = pieces[kind];
  return (
    <svg className={'piece ' + kind} viewBox="0 0 300 400" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d={outline} />
        </clipPath>
      </defs>
      <image
        href={'/images/real/' + photo + '.jpg'}
        width="300"
        height="400"
        preserveAspectRatio="none"
        clipPath={'url(#' + id + ')'}
      />
    </svg>
  );
}

export function TableSetting() {
  return (
    <div
      className="flatlay"
      role="img"
      aria-label="Dine Dura areca palm dinner plate and bowl, sugarcane plate and wooden cutlery"
    >
      <Piece kind="palm" />
      <Piece kind="white" />
      <Piece kind="fork" />
      <Piece kind="spoon" />
      <Piece kind="bowl" />
    </div>
  );
}

export function ProductPhoto({ src, name }: { src: string; name: string }) {
  const kind = (Object.keys(pieces) as Array<keyof typeof pieces>).find(
    (k) => src === '/images/real/' + pieces[k][0] + '.jpg',
  );
  if (!kind)
    return (
      <Image unoptimized width={400} height={400} src={src} alt={name} className="w-full h-full object-contain" />
    );
  return (
    <div className="productPhoto" role="img" aria-label={name}>
      <Piece kind={kind} />
    </div>
  );
}
