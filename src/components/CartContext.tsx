'use client';

import { cartUnit, officialCartLine } from '@/lib/catalogNames';
import { stillSold } from '@/lib/retired';
import React, { createContext, useContext, useEffect, useState } from 'react';

export interface ClientCartItem {
  id: string;
  lineType: 'package' | 'addon';
  packageVariantId?: string;
  productVariantId?: string;
  slug?: string;
  name: string;
  variantLabel: string;
  servesCount?: number;
  unitPrice: number;
  quantity: number;
  image: string;
  linerSummary?: string;
  componentsPreview?: { name: string; qtyPerPack: number; isLiner: boolean }[];
}

interface CartContextValue {
  items: ClientCartItem[];
  pincode: string;
  setPincode: (code: string) => void;
  addItem: (item: Omit<ClientCartItem, 'id'>) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  totalCount: number;
  estimatedSubtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'dinedura-cart-v1';
const PIN_KEY = 'dinedura-pincode-v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ClientCartItem[]>([]);
  const [pincode, setPincodeState] = useState<string>('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved).filter(stillSold).map(officialCartLine));
      const savedPin = localStorage.getItem(PIN_KEY);
      if (savedPin) setPincodeState(savedPin);
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  const setPincode = (code: string) => {
    setPincodeState(code);
    try {
      localStorage.setItem(PIN_KEY, code);
    } catch {
      // Ignore storage errors
    }
  };

  const addItem = (incoming: Omit<ClientCartItem, 'id'>) => {
    setItems((prev) => {
      const keyMatch = (x: ClientCartItem) =>
        x.lineType === incoming.lineType &&
        (incoming.lineType === 'package'
          ? x.packageVariantId === incoming.packageVariantId
          : x.productVariantId === incoming.productVariantId);

      const existing = prev.find(keyMatch);
      if (existing) {
        return prev.map((x) =>
          keyMatch(x) ? { ...x, quantity: x.quantity + incoming.quantity } : x
        );
      }
      const id =
        incoming.lineType === 'package'
          ? `pkg:${incoming.packageVariantId}`
          : `add:${incoming.productVariantId}`;
      return [...prev, { ...incoming, id }];
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      return;
    }
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, quantity } : x)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const clearCart = () => setItems([]);

  const totalCount = items.reduce((s, x) => s + x.quantity / cartUnit(x), 0);
  const estimatedSubtotal = items.reduce((s, x) => s + x.unitPrice * x.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        pincode,
        setPincode,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalCount,
        estimatedSubtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
