import type { Metadata } from 'next';
import '@fontsource-variable/dm-sans';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './globals.css';
import './store.css';
import './pieces.css';
import './collection.css';
import '../components/journey.css';
import { CartProvider } from '@/components/CartContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'DINE DURA — Premium Eco Tableware Packages | Liner Included',
  description:
    'Occasion-led tableware packages crafted from Sugarcane Bagasse and Areca Palm-Leaf. Choose your occasion, pick your guest count, and receive a complete kit with a dustbin liner included.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen flex flex-col bg-[#F6F0E4] text-[#1F271E]">
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
