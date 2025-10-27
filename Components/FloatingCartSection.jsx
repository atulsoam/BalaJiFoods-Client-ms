import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from "react-native";
import { useRouter, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCartStore } from "../Store/cartstore";
import theme from "../utils/Theme";

const FloatingCartSection = () => {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { totalItems, totalAmount, isEmpty } = useCartStore();

  // Don't render if cart is empty
  if (isEmpty()) {
    return null;
  }

  // Don't render on cart screen itself
  if (
    pathname &&
    (pathname.includes("/cart/") || pathname.endsWith("/CartScreen"))
  ) {
    return null;
  }

  const handleViewCart = () => {
    router.push("/(cart)/CartScreen");
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 10 }]}>
      <View style={styles.cartSummary}>
        <View style={styles.cartInfo}>
          <View style={styles.itemsBadge}>
            <Text style={styles.itemsCount}>{totalItems}</Text>
          </View>
          <View style={styles.cartDetails}>
            <Text style={styles.itemsText}>
              {totalItems} {totalItems === 1 ? "item" : "items"} in cart
            </Text>
            <Text style={styles.totalAmount}>₹{totalAmount.toFixed(2)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.viewCartButton}
          onPress={handleViewCart}
          activeOpacity={0.8}
        >
          <Text style={styles.viewCartText}>View Cart</Text>
          <View style={styles.arrowIcon}>
            <View style={styles.arrow} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: "transparent",
    zIndex: 1000,
  },
  cartSummary: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  cartInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  itemsBadge: {
    backgroundColor: theme.colors.white,
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  itemsCount: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  cartDetails: {
    flex: 1,
  },
  itemsText: {
    fontSize: 14,
    color: theme.colors.white,
    opacity: 0.9,
    marginBottom: 2,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.white,
  },
  viewCartButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  viewCartText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.primary,
    marginRight: 8,
  },
  arrowIcon: {
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  arrow: {
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: theme.colors.primary,
    transform: [{ rotate: "45deg" }],
  },
});

export default FloatingCartSection;
