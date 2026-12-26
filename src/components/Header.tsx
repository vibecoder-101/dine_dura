'use client';

import Link from 'next/link';
import { packOccasions } from '@/lib/studio';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from 'lucide-react';
import { DineDuraLogo } from './Logo';
import { useCart } from './CartContext';
import { EASE_SETTLE, SPRING_SNAPPY } from './MotionPrimitives';

const navLinks = [
  ['/', 'Home'],
  ['/packs', 'Packages'],
  ['/materials', 'Materials'],
  ['/catalog', 'Catalog'],
  ['/about', 'About Us'],
] as const;

export function Header() {
  const path = usePathname();
  const router = useRouter();
  const { totalCount } = useCart();
  const [panel, setPanel] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const close = () => setPanel('');
  const toggle = (id: string) => setPanel(panel === id ? '' : id);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isNavActive = (url: string) =>
    url === '/' ? path === '/' : url === '/packs' ? path.startsWith('/pack') : path === url;

  return (
    <header
      className="storeHeader"
      data-scrolled={scrolled ? 'true' : 'false'}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <Link href="/" onClick={close} className="brandAnchor">
        <DineDuraLogo variant="dark" />
      </Link>

      <div className="headerRight">
        <nav className="storeNav" aria-label="Primary navigation">
          {navLinks.map(([url, label]) => {
            const active = isNavActive(url);
            return url === '/packs' ? (
              <div key={url} className="navItemWrap">
                <button
                  type="button"
                  aria-expanded={panel === 'packs'}
                  onClick={() => toggle('packs')}
                  className={active ? 'navLinkMotion currentMotion' : 'navLinkMotion'}
                >
                  {label} <ChevronDown size={14} strokeWidth={2} />
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={SPRING_SNAPPY}
                      className="navUnderline"
                      aria-hidden="true"
                    />
                  )}
                </button>
                <AnimatePresence>
                  {panel === 'packs' && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: EASE_SETTLE }}
                      className="storeMenu"
                    >
                      <Link
                        href="/packs"
                        aria-current={path === '/packs' ? 'page' : undefined}
                        onClick={close}
                      >
                        All packages
                      </Link>
                      {Object.entries(packOccasions).map(([s, label]) => (
                        <Link key={s} href={'/packs?occasion=' + s} onClick={close}>
                          {label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                key={url}
                href={url}
                aria-current={active ? 'page' : undefined}
                className={active ? 'navLinkMotion currentMotion' : 'navLinkMotion'}
                onClick={close}
              >
                {label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={SPRING_SNAPPY}
                    className="navUnderline"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <span className="navDivider" aria-hidden="true" />

        <div className="tools">
          <button
            type="button"
            aria-label="Search packages"
            onClick={() => toggle('search')}
          >
            <Search size={19} />
          </button>
          <Link
            href="/account"
            aria-label="My account"
            title="My account"
            onClick={close}
            prefetch={false}
          >
            <UserRound size={19} />
          </Link>
          <Link
            href="/cart"
            aria-label={'Cart, ' + totalCount + ' items'}
            onClick={close}
          >
            <ShoppingBag size={20} />
            <AnimatePresence>
              {totalCount > 0 && (
                <motion.b
                  key={totalCount}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={SPRING_SNAPPY}
                >
                  {totalCount}
                </motion.b>
              )}
            </AnimatePresence>
          </Link>
          <Link href="/build-your-pack" className="btn btn-primary btn-sm pineBtn" onClick={close}>
            Bulk orders <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            className="menuToggle"
            aria-label="Toggle menu"
            aria-expanded={panel === 'menu'}
            onClick={() => toggle('menu')}
          >
            {panel === 'menu' ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {panel === 'menu' && (
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_SETTLE }}
            className="storeMenu mobileDrawer"
            aria-label="Mobile navigation"
          >
            {[
              ...navLinks,
              ['/account', 'My account'],
              ['/build-your-pack', 'Bulk orders'],
            ].map(([url, label]) => {
              const active = isNavActive(url);
              return (
                <Link
                  key={url}
                  href={url}
                  aria-current={active ? 'page' : undefined}
                  onClick={close}
                  style={
                    active
                      ? {
                          fontWeight: 650,
                          color: 'var(--color-pine)',
                          background: 'var(--color-sage)',
                          borderRadius: '6px',
                        }
                      : undefined
                  }
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      style={{
                        display: 'inline-block',
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: 'var(--color-pine)',
                        marginRight: 8,
                        verticalAlign: 'middle',
                      }}
                    />
                  )}
                  {label}
                </Link>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {panel === 'search' && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_SETTLE }}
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
              <Search size={19} />
            </button>
            <button type="button" aria-label="Close search" onClick={close}>
              <X size={19} />
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </header>
  );
}
