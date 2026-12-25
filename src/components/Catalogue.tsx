'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, X, Plus, Check } from 'lucide-react';
import { useState } from 'react';
import type { PieceInfo } from '@/lib/catalogue';
import { groupPieces, type PieceGroup } from '@/lib/pieceGroups';
import { formatINR } from '@/lib/domain';
import { useCart } from './CartContext';
import Image from 'next/image';
import { StaggerGroup, StaggerItem } from './MotionPrimitives';

const categories = {
  all: 'All pieces',
  plate: 'Plates',
  tray: 'Meal trays',
  bowl: 'Bowls',
  cup: 'Cups',
  cutlery: 'Cutlery',
  napkin: 'Napkins',
  'dustbin-liner': 'Waste bags',
};

export function usePieceCart(p: PieceInfo) {
  const { items, addItem } = useCart();
  // The cart counts stock units, so a pack of 15 tissues is held as 15.
  const inCart = Math.ceil(
    (items.find((i) => i.productVariantId === p.id)?.quantity || 0) / p.packOf,
  );
  const remaining = Math.max(0, Math.min(p.available, 200) - inCart);
  function add(quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > remaining)
      return;
    addItem({
      lineType: 'addon',
      slug: p.slug,
      productVariantId: p.id,
      name: p.name,
      variantLabel: p.size,
      unitPrice: p.price / p.packOf,
      quantity: quantity * p.packOf,
      image: p.photo,
    });
  }
  return { add, remaining, inCart };
}

export function PieceCard({
  group,
  initialSku,
}: {
  group: PieceGroup;
  initialSku?: string;
}) {
  const [sku, setSku] = useState(initialSku);
  const { piece: p, label } =
    group.options.find((o) => o.piece.sku === sku) ?? group.options[0];
  const { remaining, add, inCart } = usePieceCart(p);
  const count = Math.min(p.packOf > 1 ? 1 : 10, remaining);
  const full = group.name + ', ' + label;
  return (
    <article className="pieceCard">
      <Link href={'/products/' + p.slug}>
        <div className="pieceTile">
          <Image
            unoptimized
            fill
            src={group.image}
            alt=""
            className="object-cover"
          />
        </div>
        <h2>{group.name}</h2>
      </Link>
      {group.options.length > 1 ? (
        <div
          className="pieceSizes"
          role="group"
          aria-label={group.choice + ' of ' + group.name}
        >
          {group.options.map((o) => (
            <button
              key={o.piece.sku}
              type="button"
              aria-pressed={o.piece.sku === p.sku}
              onClick={() => setSku(o.piece.sku)}
            >
              {o.label}
            </button>
          ))}
        </div>
      ) : (
        <p className="pieceSizes">{label}</p>
      )}
      <div className="priceRow">
        <span>
          <b>{formatINR(p.price)}</b> / {p.unit}
        </span>
        {inCart ? (
          <Link href="/cart" className="btn btn-outline btn-sm">
            <Check size={15} />
            {inCart} in cart
          </Link>
        ) : (
          <button
            className="btn btn-outline btn-sm"
            disabled={!count}
            aria-label={
              count ? 'Add ' + count + ' of ' + full : full + ' is sold out'
            }
            onClick={() => add(count)}
          >
            {count ? (
              <>
                <Plus size={15} /> Add {count}
              </>
            ) : (
              'Sold out'
            )}
          </button>
        )}
      </div>
    </article>
  );
}

/** Links use short names such as ?material=areca, the menu uses full ones. */
function isMaterial(p: PieceInfo, wanted: string) {
  const value = wanted.toLowerCase();
  return (
    p.material.toLowerCase() === value ||
    (p.materialSlug?.split('-').includes(value) ?? false)
  );
}

export function Catalogue({ products }: { products: PieceInfo[] }) {
  const params = useSearchParams();
  const category = params.get('category') || 'all';
  const wanted = params.get('material') || '';
  const material =
    (wanted && products.find((p) => isMaterial(p, wanted))?.material) || wanted;
  const sort = params.get('sort') || '';
  const [query, setQuery] = useState(params.get('q') || '');
  function filter(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.replaceState(null, '', next.size ? '?' + next : '/products');
  }
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = groupPieces(products)
    .flatMap((group) => {
      const matches = group.options.filter(({ label, piece: p }) => {
        const text = [
          group.name,
          label,
          p.name,
          p.size,
          p.sku,
          p.material,
          p.materialSlug,
        ]
          .join(' ')
          .toLowerCase();
        return (
          (category === 'all' || category === p.category) &&
          (!material || material === p.material) &&
          words.every((word) => text.includes(word))
        );
      });
      // Searching "fork" should open the card on the fork, not the spoon.
      const closest = matches.find(({ piece: p }) =>
        words.every((word) => p.name.toLowerCase().includes(word)),
      );
      return matches.length
        ? [
            {
              group,
              sku: (closest ?? matches[0]).piece.sku,
              price: Math.min(...matches.map((o) => o.piece.price)),
            },
          ]
        : [];
    })
    .sort((a, b) =>
      sort === 'low'
        ? a.price - b.price
        : sort === 'high'
          ? b.price - a.price
          : 0,
    );
  const materials = Array.from(
    new Set(
      products
        .filter((p) => p.category !== 'dustbin-liner')
        .map((p) => p.material),
    ),
  );
  return (
    <section className="pieceWrap">
      <div className="pieceFilters">
        <div className="categoryTabs">
          {Object.entries(categories).map(([key, name]) => (
            <button
              key={key}
              aria-pressed={category === key}
              onClick={() => filter('category', key)}
            >
              {name}
            </button>
          ))}
        </div>
        <label>
          <Search size={18} />
          <input
            type="search"
            placeholder="Search pieces"
            aria-label="Search pieces"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              filter('q', e.target.value);
            }}
          />
        </label>
      </div>
      <div className="pieceSort">
        <span aria-live="polite">
          {results.length} {results.length === 1 ? 'product' : 'products'}
        </span>
        <select
          aria-label="Material"
          value={material}
          onChange={(e) => filter('material', e.target.value)}
        >
          <option value="">All materials</option>
          {materials.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => filter('sort', e.target.value)}
        >
          <option value="">Featured</option>
          <option value="low">Price, low to high</option>
          <option value="high">Price, high to low</option>
        </select>
      </div>
      <StaggerGroup
        key={`${category}-${material}-${sort}-${query}`}
        className="pieceGrid"
        stagger={0.04}
      >
        {results.map(({ group, sku }) => (
          <StaggerItem key={group.key} className="flex">
            <PieceCard group={group} initialSku={sku} />
          </StaggerItem>
        ))}
      </StaggerGroup>
      {!results.length && (
        <div className="noPieces">
          <h2 className="title-section">No pieces match your selection</h2>
          <button
            className="btn btn-outline"
            onClick={() => {
              window.history.replaceState(null, '', '/products');
              setQuery('');
            }}
          >
            <X size={17} />
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
