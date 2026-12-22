'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { DineDuraLogo } from './Logo';
import { useCart } from './CartContext';

const links = [
  ['/packs', 'Packages'],
  ['/products', 'Products'],
  ['/materials', 'Materials'],
  ['/about', 'About Us'],
];
export function Header() {
  const path = usePathname();
  const router = useRouter();
  const { totalCount } = useCart();
  const [panel, setPanel] = useState('');
  const close = () => setPanel('');
  const toggle = (id: string) => setPanel(panel === id ? '' : id);
  return (
    <header
      className="storeHeader"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <Link href="/" onClick={close}>
        <DineDuraLogo variant="dark" />
      </Link>
      <nav className="storeNav">
        {links.map(([url, label]) =>
          url === '/packs' ? (
            <div key={url}>
              <button
                aria-expanded={panel === 'packs'}
                onClick={() => toggle('packs')}
                className={path.startsWith('/pack') ? 'current' : ''}
              >
                Packages <ChevronDown size={15} />
              </button>
              {panel === 'packs' && (
                <div className="storeMenu">
                  <Link href="/packs" onClick={close}>
                    All packages
                  </Link>
                  {[
                    'travel',
                    'prasad',
                    'pooja',
                    'snacks',
                    'meal',
                    'individual',
                    'family',
                    'function',
                  ].map((s) => (
                    <Link key={s} href={'/packs?occasion=' + s} onClick={close}>
                      {s} packs
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Link
              key={url}
              href={url}
              className={path === url ? 'current' : ''}
              onClick={close}
            >
              {label}
            </Link>
          ),
        )}
      </nav>
      <div className="tools">
        <button aria-label="Search packages" onClick={() => toggle('search')}>
          <Search size={21} />
        </button>
        <Link
          href="/cart"
          aria-label={'Cart, ' + totalCount + ' items'}
          onClick={close}
        >
          <ShoppingBag size={22} />
          {totalCount > 0 && <b>{totalCount}</b>}
        </Link>
        <Link href="/build-your-pack" className="pineBtn" onClick={close}>
          Bulk orders <ArrowUpRight size={16} />
        </Link>
        <button
          aria-label="Toggle menu"
          aria-expanded={panel === 'menu'}
          onClick={() => toggle('menu')}
        >
          {panel === 'menu' ? <X /> : <Menu />}
        </button>
      </div>
      {panel === 'menu' && (
        <nav className="storeMenu">
          {[['/', 'Home'], ...links, ['/build-your-pack', 'Bulk orders']].map(
            ([url, label]) => (
              <Link key={url} href={url} onClick={close}>
                {label}
              </Link>
            ),
          )}
        </nav>
      )}
      {panel === 'search' && (
        <form
          className="storeSearch"
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get('q')).trim();
            if (q) {
              close();
              router.push('/packs?q=' + encodeURIComponent(q));
            }
          }}
        >
          <input
            autoFocus
            name="q"
            placeholder="Search packages"
            aria-label="Package name"
            required
          />
          <button aria-label="Submit search">
            <Search size={20} />
          </button>
          <button type="button" aria-label="Close search" onClick={close}>
            <X size={20} />
          </button>
        </form>
      )}
    </header>
  );
}
