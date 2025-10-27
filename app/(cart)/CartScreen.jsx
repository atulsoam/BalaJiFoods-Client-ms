import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCartStore } from "../../Store/cartstore";
import { useOrderStore } from "../../Store/orderstore";
import { useAuthStore } from "../../Store/authstore";
import QuantitySelector from "../../Components/UI/QuantitySelector";
import theme from "../../utils/Theme";

const CartScreen = () => {
  const router = useRouter();
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);

  const {
    items,
    totalItems,
    totalAmount,
    deliveryFee,
    tax,
    discountAmount,
    getSubtotal,
    updateQuantity,
    removeItem,
    clearCart,
    isEmpty,
  } = useCartStore();

  const { createOrder, simulateOrderProgress } = useOrderStore();
  const { user } = useAuthStore();

  const handleBack = () => {
    router.back();
  };

  const handleRemoveItem = (productId) => {
    Alert.alert(
      "Remove Item",
      "Are you sure you want to remove this item from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removeItem(productId),
        },
      ]
    );
  };

  const handleClearCart = () => {
    Alert.alert(
      "Clear Cart",
      "Are you sure you want to remove all items from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear All", style: "destructive", onPress: clearCart },
      ]
    );
  };

  const handleCheckout = async () => {
    if (isEmpty()) return;

    setIsProcessingOrder(true);

    try {
      // Create order data
      const orderData = {
        userId: user?.id || "guest",
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.discountPrice || item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        subtotal: getSubtotal(),
        tax,
        deliveryFee,
        discountAmount,
        totalAmount,
        deliveryAddress: {
          street: "123 Main Street",
          city: "Your City",
          state: "Your State",
          zipCode: "12345",
        },
        paymentMethod: "Cash on Delivery",
        specialInstructions: "",
      };

      // Create the order
      const newOrder = await createOrder(orderData);

      // Clear cart after successful order
      clearCart();

      // Start order simulation
      simulateOrderProgress(newOrder.id);

      // Navigate to order tracking
      router.replace("/(order)/OrderTrackingScreen");
    } catch (error) {
      Alert.alert("Order Error", "Failed to place order. Please try again.");
      console.error("Order creation failed:", error);
    } finally {
      setIsProcessingOrder(false);
    }
  };

  if (isEmpty()) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" backgroundColor={theme.colors.white} />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <View style={styles.backArrow} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Cart</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Empty Cart */}
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Add some delicious items to get started!
          </Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => router.push("/")}
          >
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" backgroundColor={theme.colors.white} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <View style={styles.backArrow} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cart ({totalItems})</Text>
        <TouchableOpacity style={styles.clearButton} onPress={handleClearCart}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cart Items */}
        <View style={styles.itemsSection}>
          {items.map((item) => (
            <View key={item.id} style={styles.cartItem}>
              <View style={styles.itemImage}>
                <Text style={styles.itemEmoji}>{item.image}</Text>
              </View>

              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemDescription} numberOfLines={2}>
                  {item.description}
                </Text>

                <View style={styles.itemPricing}>
                  <Text style={styles.itemPrice}>
                    ₹{(item.discountPrice || item.price).toFixed(2)}
                  </Text>
                  {item.discountPrice && (
                    <Text style={styles.itemOriginalPrice}>
                      ₹{item.price.toFixed(2)}
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.itemActions}>
                <QuantitySelector
                  quantity={item.quantity}
                  onQuantityChange={(quantity) =>
                    updateQuantity(item.id, quantity)
                  }
                  size="small"
                />
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => handleRemoveItem(item.id)}
                >
                  <Text style={styles.removeButtonText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Bill Details */}
        <View style={styles.billSection}>
          <Text style={styles.billTitle}>Bill Details</Text>

          <View style={styles.billItem}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billValue}>₹{getSubtotal().toFixed(2)}</Text>
          </View>

          <View style={styles.billItem}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={styles.billValue}>₹{deliveryFee.toFixed(2)}</Text>
          </View>

          <View style={styles.billItem}>
            <Text style={styles.billLabel}>Taxes & Fees</Text>
            <Text style={styles.billValue}>₹{tax.toFixed(2)}</Text>
          </View>

          {discountAmount > 0 && (
            <View style={styles.billItem}>
              <Text style={[styles.billLabel, styles.discountLabel]}>
                Discount
              </Text>
              <Text style={[styles.billValue, styles.discountValue]}>
                -₹{discountAmount.toFixed(2)}
              </Text>
            </View>
          )}

          <View style={styles.billDivider} />

          <View style={styles.billItem}>
            <Text style={styles.billTotalLabel}>Total Amount</Text>
            <Text style={styles.billTotalValue}>₹{totalAmount.toFixed(2)}</Text>
          </View>
        </View>

        {/* Spacer for checkout button */}
        <View style={styles.checkoutSpacer} />
      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.checkoutSection}>
        <TouchableOpacity
          style={[
            styles.checkoutButton,
            isProcessingOrder && styles.disabledButton,
          ]}
          onPress={handleCheckout}
          disabled={isProcessingOrder}
          activeOpacity={0.8}
        >
          <Text style={styles.checkoutButtonText}>
            {isProcessingOrder
              ? "Processing..."
              : `Checkout • ₹${totalAmount.toFixed(2)}`}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  backArrow: {
    width: 12,
    height: 12,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: theme.colors.textPrimary,
    transform: [{ rotate: "45deg" }],
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.textPrimary,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.error,
    borderRadius: 8,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.white,
  },
  placeholder: {
    width: 40,
  },

  // Content
  content: {
    flex: 1,
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 24,
  },
  shopButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  shopButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.white,
  },

  // Items Section
  itemsSection: {
    backgroundColor: theme.colors.white,
    margin: 20,
    borderRadius: 16,
    padding: 16,
  },
  cartItem: {
    flexDirection: "row",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: theme.colors.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  itemEmoji: {
    fontSize: 32,
  },
  itemDetails: {
    flex: 1,
    marginRight: 16,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  itemPricing: {
    flexDirection: "row",
    alignItems: "center",
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.primary,
    marginRight: 8,
  },
  itemOriginalPrice: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textDecorationLine: "line-through",
  },
  itemActions: {
    alignItems: "center",
  },
  removeButton: {
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  removeButtonText: {
    fontSize: 12,
    color: theme.colors.error,
    fontWeight: "500",
  },

  // Bill Section
  billSection: {
    backgroundColor: theme.colors.white,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
  },
  billTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: 16,
  },
  billItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  billLabel: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  billValue: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
  },
  discountLabel: {
    color: theme.colors.success,
  },
  discountValue: {
    color: theme.colors.success,
  },
  billDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 12,
  },
  billTotalLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.textPrimary,
  },
  billTotalValue: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.colors.primary,
  },

  // Checkout Section
  checkoutSpacer: {
    height: 100,
  },
  checkoutSection: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.white,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  checkoutButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: theme.colors.lightGray,
  },
  checkoutButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.white,
  },
});

export default CartScreen;
