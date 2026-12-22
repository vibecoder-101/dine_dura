'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, X, Plus, Check } from 'lucide-react';
import { useState } from 'react';
import type { PieceInfo } from '@/lib/catalogue';
import { formatINR } from '@/lib/domain';
import { useCart } from './CartContext';
import Image from 'next/image';
import { studioPiece } from '@/lib/studio';

const categories = {
  all: 'All pieces',
  plate: 'Plates',
  tray: 'Meal trays',
  bowl: 'Bowls',
  cup: 'Cups',
  cutlery: 'Cutlery',
  napkin: 'Napkins',
  'dustbin-liner': 'Liners',
};
const featured = [
  'DD-ARE-12-PLT',
  'DD-CUP-210-RIP',
  'DD-BAG-10-PLT',
  'DD-ARE-4-BWL',
];
function priority(sku: string) {
  const i = featured.indexOf(sku);
  return i < 0 ? featured.length : i;
}

export function usePieceCart(p: PieceInfo) {
  const { items, addItem } = useCart();
  const inCart = items.find((i) => i.productVariantId === p.id)?.quantity || 0;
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
      unitPrice: p.price,
      quantity,
      image: studioPiece(p.sku) || p.photo,
    });
  }
  return { add, remaining, inCart };
}

export function PieceCard({ piece: p }: { piece: PieceInfo }) {
  const { remaining, add, inCart } = usePieceCart(p);
  const count = Math.min(10, remaining);
  return (
    <article className="pieceCard">
      <Link href={'/products/' + p.slug}>
        <div className="pieceTile">
          <Image
            unoptimized
            fill
            src={studioPiece(p.sku) || p.photo}
            alt={p.name}
            className="object-cover"
          />
        </div>
        <h2>{p.name}</h2>
      </Link>
      <div className="priceRow">
        <span>
          <b>{formatINR(p.price)}</b> / {p.unit}
        </span>
        {inCart ? (
          <Link href="/cart">
            <Check size={15} />
            {inCart} in cart
          </Link>
        ) : (
          <button
            disabled={!count}
            aria-label={'Add ' + count + ' of ' + p.name}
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

export function Catalogue({ products }: { products: PieceInfo[] }) {
  const params = useSearchParams();
  const category = params.get('category') || 'all';
  const material = params.get('material') || '';
  const sort = params.get('sort') || '';
  const [query, setQuery] = useState(params.get('q') || '');
  function filter(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.replaceState(null, '', next.size ? '?' + next : '/products');
  }
  const results = products
    .filter(
      (p) =>
        (category === 'all' || category === p.category) &&
        (!material || material === p.material) &&
        [p.name, p.size, p.sku, p.material]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'low'
        ? a.price - b.price
        : sort === 'high'
          ? b.price - a.price
          : priority(a.sku) - priority(b.sku),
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
          {Array.from(new Set(products.map((p) => p.material))).map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => filter('sort', e.target.value)}
        >
          <option value="">Featured</option>
          <option value="low">Price ↑</option>
          <option value="high">Price ↓</option>
        </select>
      </div>
      <div className="pieceGrid">
        {results.map((p) => (
          <PieceCard key={p.id} piece={p} />
        ))}
      </div>
      {!results.length && (
        <div className="noPieces">
          <h2>No pieces match your selection</h2>
          <button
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
