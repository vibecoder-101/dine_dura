'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  Check,
  ChevronDown,
  Leaf,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PieceInfo } from '@/lib/catalogue';
import { formatINR, lookupPincode } from '@/lib/domain';
import type { PieceGroup } from '@/lib/pieceGroups';
import { useCart } from './CartContext';
import { usePieceCart } from './Catalogue';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_SETTLE } from './MotionPrimitives';

export function Gallery({
  name,
  image,
  caption,
  poster,
  packaging,
  wide = false,
}: {
  name: string;
  image: string;
  caption: string;
  poster?: string;
  packaging?: string;
  /** Pack pictures are 4:3, single pieces are square. */
  wide?: boolean;
}) {
  const [view, setView] = useState<'poster' | 'box' | 'contents'>(
    poster ? 'poster' : packaging ? 'box' : 'contents',
  );
  const photo = (view === 'poster' && poster) || (view === 'box' && packaging) || image;
  function show(next: typeof view) {
    setView(next);
    setZoom(false);
  }
  const [zoom, setZoom] = useState(false);
  return (
    <div className="pieceGallery">
      <div className={poster ? 'largePhoto widePhoto packPoster' : wide ? 'largePhoto widePhoto' : 'largePhoto'}>
        <button
          type="button"
          aria-label={zoom ? 'Zoom out photo' : 'Zoom in photo'}
          aria-pressed={zoom}
          onClick={() => setZoom(!zoom)}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty(
              '--focus',
              ((e.clientX - r.left) / r.width) * 100 +
                '% ' +
                ((e.clientY - r.top) / r.height) * 100 +
                '%',
            );
          }}
        >
          <span className="photoScale">
            <AnimatePresence mode="wait">
              <motion.span
                key={photo}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: EASE_SETTLE }}
                className="absolute inset-0 block"
              >
                <Image
                  fill
                  priority
                  unoptimized
                  src={photo}
                  alt={
                    view === 'box'
                      ? `${name} box with the tableware that comes in it`
                      : name
                  }
                  className={wide ? 'object-contain' : 'object-cover'}
                />
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="zoomIcon">{zoom ? <ZoomOut /> : <ZoomIn />}</span>
        </button>
      </div>
      {(poster || packaging) && (
        <div className="packSwitch">
          {poster && (
            <button aria-pressed={view === 'poster'} onClick={() => show('poster')}>
              <Image unoptimized src={poster} width={36} height={40} alt="" />
              Full set
            </button>
          )}
          {packaging && (
            <button aria-pressed={view === 'box'} onClick={() => show('box')}>
              <Image unoptimized src={packaging} width={52} height={39} alt="" />
              Box
            </button>
          )}
          <button
            aria-pressed={view === 'contents'}
            onClick={() => show('contents')}
          >
            <Image unoptimized src={image} width={52} height={39} alt="" />
            Place setting
          </button>
        </div>
      )}
      <p className="studioCaption">
        {view === 'poster'
          ? 'Serving suggestion. Food and decorations are not included. See pack contents for quantities.'
          : view === 'box'
            ? 'Illustration. See pack contents for exact quantities.'
            : caption}
      </p>
    </div>
  );
}

function DeliveryCheck() {
  const { pincode, setPincode } = useCart();
  const [input, setInput] = useState<string>();
  const [message, setMessage] = useState('');
  return (
    <form
      className="pieceDelivery"
      onSubmit={(e) => {
        e.preventDefault();
        const code = input ?? pincode;
        const result = lookupPincode(code);
        if (result.serviceable) setPincode(code);
        setMessage(result.message);
      }}
    >
      <label htmlFor="delivery">
        <Truck size={19} />
        Check delivery
      </label>
      <div>
        <input
          id="delivery"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          placeholder="6-digit PIN"
          value={input ?? pincode}
          onChange={(e) => {
            setMessage('');
            setInput(e.target.value.replace(/\D/g, ''));
          }}
        />
        <button>Check</button>
      </div>
      <p role="status">{message}</p>
    </form>
  );
}

export function PieceDetail({
  piece: p,
  group,
}: {
  piece: PieceInfo;
  group: PieceGroup;
}) {
  const { add, remaining, inCart } = usePieceCart(p);
  const [amount, setAmount] = useState(
    String(Math.min(p.packOf > 1 ? 1 : 10, remaining)),
  );
  const [added, setAdded] = useState(0);
  const qty = Number(amount);
  const valid = Number.isInteger(qty) && qty >= 1 && qty <= remaining;
  function change(value: string) {
    setAmount(value);
    setAdded(0);
  }
  return (
    <div className="pieceDetail">
      <Gallery
        name={p.name}
        image={p.photo}
        caption="Illustration. The finished product may look slightly different."
      />
      <div className="pieceInfo">
        <div className="detailMeta">
          <span>
            <Leaf size={16} />
            {p.material}
          </span>
          <span>{p.available ? 'In stock' : 'Out of stock'}</span>
        </div>
        <h1>{p.name}</h1>
        <p className="pieceUse">{p.guidance}</p>
        {p.materialSlug === 'areca-palm-leaf' && (
          <p className="materialCaution">
            Food-contact testing is not yet complete for areca pieces.{' '}
            <Link href="/materials#areca-palm-leaf">
              Read the areca safety note
            </Link>
          </p>
        )}
        <div className="unitCost">
          <strong>{formatINR(p.price)}</strong> per {p.unit}
          <span>GST and delivery calculated at checkout</span>
        </div>
        <div className="pieceChoices">
          <b>{group.choice}</b>
          {group.options.length > 1 ? (
            <div>
              {group.options.map(({ label, piece }) => (
                <Link
                  key={piece.id}
                  href={'/products/' + piece.slug}
                  aria-current={p.id === piece.id ? 'page' : undefined}
                >
                  {label}
                </Link>
              ))}
            </div>
          ) : (
            <span>{p.size}</span>
          )}
        </div>
        <div className="qtyHeader">
          <label htmlFor="qty">Quantity</label>
          <span>
            {inCart ? inCart + ' in cart · ' : ''}
            {p.available <= 20 ? p.available + ' available' : ''}
          </span>
        </div>
        <div className="purchaseRow">
          <div className="pieceStepper">
            <button
              aria-label="Decrease quantity"
              disabled={qty <= 1}
              onClick={() => change(String(qty - 1))}
            >
              <Minus size={17} />
            </button>
            <input
              id="qty"
              inputMode="numeric"
              value={amount}
              maxLength={4}
              disabled={!remaining}
              onChange={(e) => change(e.target.value.replace(/\D/g, ''))}
              onBlur={() => {
                if (!amount) change(String(Math.min(1, remaining)));
              }}
            />
            <button
              aria-label="Increase quantity"
              disabled={qty >= remaining}
              onClick={() => change(String(qty + 1))}
            >
              <Plus size={17} />
            </button>
          </div>
          <button
            className="btn btn-primary btn-lg buyPiece"
            disabled={!valid}
            onClick={() => {
              add(qty);
              setAdded(qty);
              setAmount(String(Math.min(qty, remaining - qty)));
            }}
          >
            <ShoppingBag size={18} />
            {!p.available
              ? 'Sold out'
              : !remaining
                ? 'Limit reached'
                : 'Add to cart'}
            {valid ? ' · ' + formatINR(qty * p.price) : ''}
          </button>
        </div>
        {!valid && p.available > 0 && (
          <p className="quantityNote">
            {remaining
              ? 'Enter a quantity from 1 to ' + remaining + '.'
              : 'Your cart contains the maximum available quantity.'}
          </p>
        )}
        <div role="status">
          {added > 0 && (
            <div className="addedPiece">
              <Check size={17} />
              {added} added<Link href="/cart">View cart →</Link>
            </div>
          )}
        </div>
        <details>
          <summary>
            Delivery estimate <ChevronDown />
          </summary>
          <DeliveryCheck />
        </details>
        <details>
          <summary>
            Product specifications <ChevronDown />
          </summary>
          <dl>
            <div>
              <dt>Material</dt>
              <dd>
                {p.materialSlug ? (
                  <Link href={'/materials#' + p.materialSlug}>
                    {p.material}
                  </Link>
                ) : (
                  p.material
                )}
              </dd>
            </div>
            <div>
              <dt>Dimensions / size</dt>
              <dd>{p.size}</dd>
            </div>
            {p.capacity && p.capacity !== p.size && (
              <div>
                <dt>Capacity</dt>
                <dd>{p.capacity}</dd>
              </div>
            )}
            {!!p.compartments && (
              <div>
                <dt>Compartments</dt>
                <dd>{p.compartments}</dd>
              </div>
            )}
            <div>
              <dt>Product code</dt>
              <dd>{p.sku}</dd>
            </div>
          </dl>
          {p.pending && !p.coating && (
            <p>
              Some material details are not yet confirmed.{' '}
              {p.materialSlug && (
                <Link href={'/materials#' + p.materialSlug}>
                  Read material notes
                </Link>
              )}
            </p>
          )}
          {p.coating && (
            <p>
              {p.coating}{' '}
              {p.materialSlug && (
                <Link href={'/materials#' + p.materialSlug}>
                  Material notes
                </Link>
              )}
            </p>
          )}
        </details>
        <details>
          <summary>
            After use <ChevronDown />
          </summary>
          <p>{p.disposal}</p>
        </details>
        <details>
          <summary>
            Bulk & custom orders <ChevronDown />
          </summary>
          <p>
            Need different quantities or a mix of pieces?{' '}
            <Link href="/build-your-pack">Request a custom pack</Link>.
          </p>
        </details>
      </div>
    </div>
  );
}
