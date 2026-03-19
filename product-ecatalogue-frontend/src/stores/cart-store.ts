import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, BrandingDetails } from '@/types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

interface CartActions {
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateItem: (productId: string, updates: Partial<CartItem>) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  setIsOpen: (open: boolean) => void;
  toggleCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

type CartStore = CartState & CartActions;

/**
 * Cart store with localStorage persistence
 * Handles all cart operations client-side (no backend cart)
 */
export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // State
      items: [],
      isOpen: false,

      // Actions
      addItem: (newItem) =>
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.product_id === newItem.product_id
          );

          if (existingIndex > -1) {
            // Update existing item quantity
            const updatedItems = [...state.items];
            const existing = updatedItems[existingIndex];
            updatedItems[existingIndex] = {
              ...existing,
              quantity: existing.quantity + (newItem.quantity || existing.moq),
            };
            return { items: updatedItems, isOpen: true };
          }

          // Add new item with MOQ as default quantity
          return {
            items: [
              ...state.items,
              { ...newItem, quantity: newItem.quantity || newItem.moq },
            ],
            isOpen: true, // Open cart when adding item
          };
        }),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.product_id === productId
              ? { ...item, quantity: Math.max(item.moq, quantity) }
              : item
          ),
        })),

      updateItem: (productId, updates) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.product_id === productId ? { ...item, ...updates } : item
          ),
        })),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.product_id !== productId),
        })),

      clearCart: () => set({ items: [] }),

      setIsOpen: (open) => set({ isOpen: open }),

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      getTotalItems: () => {
        const state = get();
        return state.items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getTotalPrice: () => {
        const state = get();
        return state.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
      },
    }),
    {
      name: 'gyfton-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }), // Only persist items
    }
  )
);

// ============================================
// Selector Hooks (for optimized re-renders)
// ============================================

/**
 * Get total number of items in cart
 */
export const useCartTotalItems = () =>
  useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  );

/**
 * Get total cart amount
 */
export const useCartTotalAmount = () =>
  useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
  );

/**
 * Check if cart is empty
 */
export const useCartIsEmpty = () =>
  useCartStore((state) => state.items.length === 0);

/**
 * Get cart item by product ID
 */
export const useCartItem = (productId: string) =>
  useCartStore((state) =>
    state.items.find((item) => item.product_id === productId)
  );

/**
 * Check if product is in cart
 */
export const useIsInCart = (productId: string) =>
  useCartStore((state) =>
    state.items.some((item) => item.product_id === productId)
  );
