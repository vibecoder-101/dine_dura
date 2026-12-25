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
import { MotionProvider } from '@/components/MotionProvider';
import { ScrollProgressBar } from '@/components/MotionPrimitives';
import { NavProgress } from '@/components/NavProgress';

export const metadata: Metadata = {
  title: 'DINE DURA | Eco tableware packs and pieces',
  description:
    'Tableware packs in sugarcane and areca palm leaf. Choose your occasion and guest count, and get a complete set with a waste bag included.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen flex flex-col bg-paper text-ink">
        <MotionProvider>
          <CartProvider>
            <ScrollProgressBar />
            <NavProgress />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
