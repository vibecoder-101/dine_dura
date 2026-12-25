import Link from 'next/link';
import { DineDuraLogo } from './Logo';

export function Footer() {
  return (
    <footer className="shopFooter">
      <Link href="/">
        <DineDuraLogo />
      </Link>
      <nav>
        <Link href="/packs">Packages</Link>
        <Link href="/products">Products</Link>
        <Link href="/materials">Materials</Link>
        <Link href="/catalog">Catalog</Link>
        <Link href="/about">About us</Link>
        <Link href="/build-your-pack">Bulk orders</Link>
      </nav>
      <small>© 2026 Dine Dura</small>
    </footer>
  );
}
