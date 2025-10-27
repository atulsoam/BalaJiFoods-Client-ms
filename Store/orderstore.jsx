import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Order status constants
export const ORDER_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PREPARING: "preparing",
  ON_THE_WAY: "on_the_way",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

// Create the order store with Zustand
const useOrderStore = create(
  persist(
    (set, get) => ({
      // State
      orders: [],
      currentOrder: null,
      isLoading: false,
      error: null,

      // Actions
      createOrder: async (orderData) => {
        set({ isLoading: true, error: null });

        try {
          const newOrder = {
            id: `order_${Date.now()}`,
            userId: orderData.userId,
            items: orderData.items,
            status: ORDER_STATUS.PENDING,
            subtotal: orderData.subtotal,
            tax: orderData.tax,
            deliveryFee: orderData.deliveryFee,
            discountAmount: orderData.discountAmount || 0,
            totalAmount: orderData.totalAmount,
            deliveryAddress: orderData.deliveryAddress,
            paymentMethod: orderData.paymentMethod,
            specialInstructions: orderData.specialInstructions || "",
            estimatedDeliveryTime:
              orderData.estimatedDeliveryTime ||
              new Date(Date.now() + 30 * 60000), // 30 minutes from now
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          // Add to orders list
          set((state) => ({
            orders: [newOrder, ...state.orders],
            currentOrder: newOrder,
            isLoading: false,
          }));

          return newOrder;
        } catch (error) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      updateOrderStatus: (orderId, status) => {
        set((state) => {
          const updatedOrders = state.orders.map((order) =>
            order.id === orderId
              ? {
                  ...order,
                  status,
                  updatedAt: new Date().toISOString(),
                  // Update estimated delivery time based on status
                  estimatedDeliveryTime:
                    status === ORDER_STATUS.PREPARING
                      ? new Date(Date.now() + 25 * 60000) // 25 minutes
                      : status === ORDER_STATUS.ON_THE_WAY
                      ? new Date(Date.now() + 15 * 60000) // 15 minutes
                      : order.estimatedDeliveryTime,
                }
              : order
          );

          const updatedCurrentOrder =
            state.currentOrder?.id === orderId
              ? updatedOrders.find((order) => order.id === orderId)
              : state.currentOrder;

          return {
            orders: updatedOrders,
            currentOrder: updatedCurrentOrder,
          };
        });
      },

      cancelOrder: (orderId, reason = "") => {
        const { updateOrderStatus } = get();
        updateOrderStatus(orderId, ORDER_STATUS.CANCELLED);

        // If cancelling current order, clear it
        const { currentOrder } = get();
        if (currentOrder?.id === orderId) {
          set({ currentOrder: null });
        }
      },

      completeOrder: (orderId) => {
        const { updateOrderStatus } = get();
        updateOrderStatus(orderId, ORDER_STATUS.DELIVERED);

        // Clear current order when completed
        const { currentOrder } = get();
        if (currentOrder?.id === orderId) {
          set({ currentOrder: null });
        }
      },

      setCurrentOrder: (order) => {
        set({ currentOrder: order });
      },

      clearCurrentOrder: () => {
        set({ currentOrder: null });
      },

      // Getters
      getOrderById: (orderId) => {
        const { orders } = get();
        return orders.find((order) => order.id === orderId);
      },

      getOrdersByStatus: (status) => {
        const { orders } = get();
        return orders.filter((order) => order.status === status);
      },

      getActiveOrders: () => {
        const { orders } = get();
        return orders.filter(
          (order) =>
            order.status !== ORDER_STATUS.DELIVERED &&
            order.status !== ORDER_STATUS.CANCELLED
        );
      },

      getPastOrders: () => {
        const { orders } = get();
        return orders.filter(
          (order) =>
            order.status === ORDER_STATUS.DELIVERED ||
            order.status === ORDER_STATUS.CANCELLED
        );
      },

      hasActiveOrder: () => {
        const { currentOrder } = get();
        return (
          currentOrder &&
          currentOrder.status !== ORDER_STATUS.DELIVERED &&
          currentOrder.status !== ORDER_STATUS.CANCELLED
        );
      },

      getCurrentOrderStatus: () => {
        const { currentOrder } = get();
        return currentOrder?.status || null;
      },

      getOrderProgress: (status) => {
        const statusOrder = [
          ORDER_STATUS.PENDING,
          ORDER_STATUS.CONFIRMED,
          ORDER_STATUS.PREPARING,
          ORDER_STATUS.ON_THE_WAY,
          ORDER_STATUS.DELIVERED,
        ];

        const currentIndex = statusOrder.indexOf(status);
        return currentIndex >= 0
          ? (currentIndex / (statusOrder.length - 1)) * 100
          : 0;
      },

      getStatusDisplayText: (status) => {
        const statusTexts = {
          [ORDER_STATUS.PENDING]: "Order Placed",
          [ORDER_STATUS.CONFIRMED]: "Order Confirmed",
          [ORDER_STATUS.PREPARING]: "Preparing Your Order",
          [ORDER_STATUS.ON_THE_WAY]: "On The Way",
          [ORDER_STATUS.DELIVERED]: "Delivered",
          [ORDER_STATUS.CANCELLED]: "Cancelled",
        };

        return statusTexts[status] || "Unknown Status";
      },

      // Simulate order status updates (for demo purposes)
      simulateOrderProgress: (orderId) => {
        const order = get().getOrderById(orderId);
        if (!order) return;

        const { updateOrderStatus } = get();

        // Simulate order progression
        setTimeout(
          () => updateOrderStatus(orderId, ORDER_STATUS.CONFIRMED),
          2000
        );
        setTimeout(
          () => updateOrderStatus(orderId, ORDER_STATUS.PREPARING),
          5000
        );
        setTimeout(
          () => updateOrderStatus(orderId, ORDER_STATUS.ON_THE_WAY),
          15000
        );
        setTimeout(
          () => updateOrderStatus(orderId, ORDER_STATUS.DELIVERED),
          25000
        );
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

      // Clear all orders (for testing/logout)
      clearAllOrders: () => {
        set({
          orders: [],
          currentOrder: null,
          error: null,
        });
      },
    }),
    {
      name: "order-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export { useOrderStore };
