"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  slug?: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;

  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variant?: string) => void;
  updateQuantity: (productId: string, quantity: number, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
  syncWithServer: () => Promise<void>;
  mergeAfterLogin: () => Promise<void>;
}

function normalizeVariant(variant?: string): string {
  return variant?.trim() || "Default";
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      addItem: (incoming) => {
        const variant = normalizeVariant(incoming.variant);
        const maxStock = Math.max(0, incoming.stock);
        if (maxStock === 0) return;

        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) =>
              i.productId === incoming.productId &&
              normalizeVariant(i.variant) === variant
          );

          if (existingIndex >= 0) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            const nextQty = Math.min(
              maxStock,
              current.quantity + Math.max(1, incoming.quantity)
            );
            updated[existingIndex] = {
              ...current,
              price: incoming.price,
              stock: maxStock,
              quantity: nextQty,
            };
            return { items: updated };
          }

          return {
            items: [
              ...state.items,
              {
                ...incoming,
                variant,
                quantity: Math.min(maxStock, Math.max(1, incoming.quantity)),
              },
            ],
          };
        });
      },

      removeItem: (productId, variant) => {
        const targetVariant = normalizeVariant(variant);
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(
                i.productId === productId &&
                normalizeVariant(i.variant) === targetVariant
              )
          ),
        }));
      },

      updateQuantity: (productId, quantity, variant) => {
        const targetVariant = normalizeVariant(variant);
        set((state) => ({
          items: state.items
            .map((i) => {
              if (
                i.productId === productId &&
                normalizeVariant(i.variant) === targetVariant
              ) {
                const clamped = Math.min(
                  Math.max(0, i.stock),
                  Math.max(0, quantity)
                );
                return { ...i, quantity: clamped };
              }
              return i;
            })
            .filter((i) => i.quantity > 0),
        }));
      },

      increaseQuantity: (productId, variant) => {
        const targetVariant = normalizeVariant(variant);
        set((state) => ({
          items: state.items.map((i) => {
            if (
              i.productId === productId &&
              normalizeVariant(i.variant) === targetVariant
            ) {
              return {
                ...i,
                quantity: Math.min(i.stock, i.quantity + 1),
              };
            }
            return i;
          }),
        }));
      },

      decreaseQuantity: (productId, variant) => {
        const targetVariant = normalizeVariant(variant);
        set((state) => ({
          items: state.items
            .map((i) => {
              if (
                i.productId === productId &&
                normalizeVariant(i.variant) === targetVariant
              ) {
                return { ...i, quantity: i.quantity - 1 };
              }
              return i;
            })
            .filter((i) => i.quantity > 0),
        }));
      },

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),

      syncWithServer: async () => {
        try {
          const items = get().items.map((i) => ({
            productId: i.productId,
            variant: normalizeVariant(i.variant),
            quantity: i.quantity,
          }));
          const res = await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ items }),
          });
          if (res.ok) {
            const data = (await res.json()) as { items?: CartItem[] };
            if (Array.isArray(data.items)) {
              set({ items: data.items });
            }
          }
        } catch {
          // Guest or offline fallback: keep local state
        }
      },

      mergeAfterLogin: async () => {
        try {
          const guestItems = get().items.map((i) => ({
            productId: i.productId,
            variant: normalizeVariant(i.variant),
            quantity: i.quantity,
          }));
          const res = await fetch("/api/cart/merge", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ items: guestItems }),
          });
          if (res.ok) {
            const data = (await res.json()) as { items?: CartItem[] };
            if (Array.isArray(data.items)) {
              set({ items: data.items });
            }
          }
        } catch {
          // Keep local cart if merge fails
        }
      },
    }),
    {
      name: "avora-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
