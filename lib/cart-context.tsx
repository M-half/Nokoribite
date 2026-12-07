"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CartItem {
  id: string; // flashSaleItemId
  storeId: string;
  storeName: string;
  storeAddress: string;
  productName: string;
  imageUrl: string;
  originalPrice: number;
  rescuePrice: number;
  quantity: number;
  maxStock: number;
  expiryDate: string;
  h1CutoffTime: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  clearStoreItems: (storeId: string) => void;
  totalItems: number;
  totalPrice: number;
  totalSavings: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const DEMO_INITIAL_CART: CartItem[] = [
  {
    id: "f83a1c72-91e2-4b35-86a1-3e4b78901234",
    storeId: "s101-sudirman",
    storeName: "Nokoribite Bakery - Sudirman",
    storeAddress: "Jl. Jenderal Sudirman No. 45, Jakarta Pusat",
    productName: "Artisan Butter Croissant",
    imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop",
    originalPrice: 28000,
    rescuePrice: 14000,
    quantity: 2,
    maxStock: 6,
    expiryDate: "2026-11-29",
    h1CutoffTime: "21:00:00",
  },
  {
    id: "f83a1c72-91e2-4b35-86a1-3e4b78901236",
    storeId: "s102-kemang",
    storeName: "Nokoribite Supermarket - Kemang",
    storeAddress: "Jl. Kemang Raya No. 12, Jakarta Selatan",
    productName: "Chicken Teriyaki Bento Box",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop",
    originalPrice: 38000,
    rescuePrice: 19000,
    quantity: 1,
    maxStock: 4,
    expiryDate: "2026-11-29",
    h1CutoffTime: "21:00:00",
  },
];

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(DEMO_INITIAL_CART);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nokoribite_cart");
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
          setMounted(true);
          return;
        }
      }
      setItems(DEMO_INITIAL_CART);
    } catch (e) {
      console.warn("Failed to read cart from localStorage:", e);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem("nokoribite_cart", JSON.stringify(items));
      } catch (e) {
        console.warn("Failed to save cart:", e);
      }
    }
  }, [items, mounted]);

  const addToCart = (product: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, product.maxStock);
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: newQty } : i));
      }
      return [...prev, { ...product, quantity: Math.min(quantity, product.maxStock) }];
    });
  };

  const removeFromCart = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: Math.min(quantity, i.maxStock) } : i))
    );
  };

  const clearCart = () => {
    setItems([]);
    try {
      localStorage.setItem("nokoribite_cart", "[]");
    } catch (e) {
      console.warn("Failed to clear cart in localStorage:", e);
    }
  };

  const clearStoreItems = (storeId: string) => {
    setItems((prev) => prev.filter((i) => i.storeId !== storeId));
  };

  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);
  const totalPrice = items.reduce((acc, i) => acc + i.rescuePrice * i.quantity, 0);
  const totalSavings = items.reduce((acc, i) => acc + (i.originalPrice - i.rescuePrice) * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        clearStoreItems,
        totalItems,
        totalPrice,
        totalSavings,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useOptionalCart() {
  return useContext(CartContext) ?? null;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
