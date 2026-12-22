'use client';

import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import { Box, X, Rotate3D } from 'lucide-react';
import Link from 'next/link';
import { stories } from '@/lib/materialStories';

const Model = dynamic(() => import('./TablewareModel'), {
  ssr: false,
  loading: () => <p>Loading 3D preview…</p>,
});
const items = [
  [
    'Ripple cup',
    '210 ml · Kraft paperboard',
    'The raised ribs wrap around the paper cup. The inner lining still needs supplier confirmation.',
    'paperboard-cups',
    'cup-ripple-210ml',
  ],
  [
    'Bagasse plate',
    '10 inch · Sugarcane fibre',
    'After juice is pressed from sugarcane, the remaining fibre can be pulped and moulded into a shallow plate with a raised rim.',
    'sugarcane-bagasse',
    'plate-bagasse-10in',
  ],
  [
    'Areca bowl',
    '4 inch · Areca palm leaf',
    'A fallen palm leaf sheath is pressed into a bowl. Its natural grain varies from piece to piece.',
    'areca-palm-leaf',
    'bowl-areca-4in',
  ],
  [
    'Spoon',
    '140 mm \u00b7 Natural wood',
    'A shallow scoop meets a smooth, rounded wooden handle.',
    'wooden-cutlery',
    'spoon-wooden-140mm',
  ],
  [
    'Fork',
    'Compressed paper',
    'Layers of pressed paper form a lightweight fork for dry snacks.',
    '',
    'fork-paper',
  ],
  [
    'Meal tray',
    '10 inch \u00b7 Sugarcane fibre',
    'Moulded bagasse forms a raised rim and three compartments for separate servings.',
    'sugarcane-bagasse',
    'pack-travel-3ct',
  ],
  [
    'Napkin',
    'Two-ply tissue',
    'Two sheets of unscented paper fold into a compact square.',
    'paper-napkins',
    'napkins',
  ],
];

export function Explore3D({ sku, family }: { sku?: string; family?: string }) {
  const initial = sku
    ? (stories.find((item) => item.sku === sku)?.model ?? -1)
    : family
      ? items.findIndex((item) => item[3] === family)
      : 0;
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [index, select] = useState(Math.max(0, initial));
  if (initial < 0) return null;
  const [name, material, story, slug, photo] = items[index];
  return (
    <>
      <button
        className="viewBtn"
        onClick={() => {
          select(initial);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <Box size={19} />
        View in 3D
      </button>
      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Explore tableware in 3D"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {open && (
          <div>
            <div className="viewerTitle">
              <span className="kicker">
                <Rotate3D />
                Explore in 3D
              </span>
              <button
                onClick={() => dialog.current?.close()}
                aria-label="Close preview"
              >
                <X />
              </button>
            </div>
            <div className="options">
              {items.map(([label], i) => (
                <button
                  key={label}
                  aria-pressed={i === index}
                  onClick={() => select(i)}
                >
                  {label}
                </button>
              ))}
            </div>
            <Model index={index} name={name} photo={photo} />
            <h3>{material}</h3>
            <p>{story}</p>
            <Link
              href={slug ? '/materials#' + slug : '/products/paper-fork'}
              onClick={() => dialog.current?.close()}
            >
              {slug ? 'See material details' : 'See product details'} →
            </Link>
          </div>
        )}
      </dialog>
    </>
  );
}
