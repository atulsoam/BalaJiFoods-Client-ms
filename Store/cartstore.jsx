import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Create the cart store with Zustand
const useCartStore = create(
  persist(
    (set, get) => ({
      // State
      items: [],
      totalItems: 0,
      totalAmount: 0,
      deliveryFee: 30,
      tax: 0,
      discountAmount: 0,
      isLoading: false,
      error: null,

      // Actions
      addItem: (product, quantity = 1) => {
        const { items } = get();

        // Use cartItemId for customizable products, fallback to regular id
        const itemId = product.cartItemId || product.id;
        const existingItemIndex = items.findIndex(
          (item) => (item.cartItemId || item.id) === itemId
        );

        if (existingItemIndex >= 0) {
          // Update existing item quantity
          const updatedItems = [...items];
          updatedItems[existingItemIndex].quantity += quantity;
          set({ items: updatedItems });
        } else {
          // Add new item to cart
          const newItem = {
            ...product,
            quantity,
            addedAt: new Date().toISOString(),
            // Store the unique identifier
            cartItemId: itemId,
          };
          set({ items: [...items, newItem] });
        }

        get().calculateTotals();
      },

      removeItem: (productId) => {
        const { items } = get();
        const updatedItems = items.filter(
          (item) => (item.cartItemId || item.id) !== productId
        );
        set({ items: updatedItems });
        get().calculateTotals();
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        const { items } = get();
        const updatedItems = items.map((item) =>
          (item.cartItemId || item.id) === productId
            ? { ...item, quantity }
            : item
        );
        set({ items: updatedItems });
        get().calculateTotals();
      },

      incrementQuantity: (productId) => {
        const { items } = get();
        const item = items.find(
          (item) => (item.cartItemId || item.id) === productId
        );
        if (item) {
          get().updateQuantity(productId, item.quantity + 1);
        }
      },

      decrementQuantity: (productId) => {
        const { items } = get();
        const item = items.find(
          (item) => (item.cartItemId || item.id) === productId
        );
        if (item && item.quantity > 1) {
          get().updateQuantity(productId, item.quantity - 1);
        } else if (item && item.quantity === 1) {
          get().removeItem(productId);
        }
      },

      clearCart: () => {
        set({
          items: [],
          totalItems: 0,
          totalAmount: 0,
          tax: 0,
          discountAmount: 0,
          error: null,
        });
      },

      applyDiscount: (discountAmount) => {
        set({ discountAmount });
        get().calculateTotals();
      },

      calculateTotals: () => {
        const { items, deliveryFee, discountAmount } = get();

        const subtotal = items.reduce((total, item) => {
          // Use customPrice if available (for customized items), otherwise use discountPrice or price
          const itemPrice =
            item.customPrice || item.discountPrice || item.price;
          return total + itemPrice * item.quantity;
        }, 0);

        const totalItems = items.reduce(
          (total, item) => total + item.quantity,
          0
        );

        // Calculate tax (assuming 5% tax rate)
        const taxRate = 0.05;
        const tax = subtotal * taxRate;

        // Calculate final total
        const totalAmount = subtotal + tax + deliveryFee - discountAmount;

        set({
          totalItems,
          totalAmount: Math.max(0, totalAmount), // Ensure total is never negative
          tax,
        });
      },

      // Getters
      getItemQuantity: (productId) => {
        const { items } = get();
        const item = items.find(
          (item) => (item.cartItemId || item.id) === productId
        );
        return item ? item.quantity : 0;
      },

      getSubtotal: () => {
        const { items } = get();
        return items.reduce((total, item) => {
          const itemPrice =
            item.customPrice || item.discountPrice || item.price;
          return total + itemPrice * item.quantity;
        }, 0);
      },

      getFinalTotal: () => {
        const { totalAmount } = get();
        return totalAmount;
      },

      isEmpty: () => {
        const { items } = get();
        return items.length === 0;
      },

      // Error handling
      setError: (error) => {
        set({ error, isLoading: false });
      },

      clearError: () => {
        set({ error: null });
      },

      // Loading state
      setLoading: (isLoading) => {
        set({ isLoading });
      },
    }),
    {
      name: "cart-storage",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        // Recalculate totals after rehydration
        if (state) {
          state.calculateTotals();
        }
      },
    }
  )
);

export { useCartStore };
