import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useRouter, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useOrderStore, ORDER_STATUS } from "../Store/orderstore";
import theme from "../utils/Theme";

const FloatingOrderSection = () => {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const {
    currentOrder,
    hasActiveOrder,
    getStatusDisplayText,
    getOrderProgress,
  } = useOrderStore();

  // Don't render if no active order
  if (!hasActiveOrder()) {
    return null;
  }

  // Don't render on order tracking screen itself
  if (
    pathname &&
    (pathname.includes("/order/") || pathname.endsWith("/OrderTrackingScreen"))
  ) {
    return null;
  }

  const handleViewOrder = () => {
    router.push("/(order)/OrderTrackingScreen");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case ORDER_STATUS.PENDING:
      case ORDER_STATUS.CONFIRMED:
        return theme.colors.warning;
      case ORDER_STATUS.PREPARING:
        return theme.colors.info;
      case ORDER_STATUS.ON_THE_WAY:
        return theme.colors.primary;
      case ORDER_STATUS.DELIVERED:
        return theme.colors.success;
      default:
        return theme.colors.primary;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case ORDER_STATUS.PENDING:
        return "⏳";
      case ORDER_STATUS.CONFIRMED:
        return "✅";
      case ORDER_STATUS.PREPARING:
        return "👨‍🍳";
      case ORDER_STATUS.ON_THE_WAY:
        return "🚗";
      case ORDER_STATUS.DELIVERED:
        return "📦";
      default:
        return "📋";
    }
  };

  const formatEstimatedTime = (estimatedTime) => {
    if (!estimatedTime) return "Soon";

    const now = new Date();
    const estimated = new Date(estimatedTime);
    const diffMs = estimated.getTime() - now.getTime();
    const diffMins = Math.ceil(diffMs / (1000 * 60));

    if (diffMins <= 0) return "Soon";
    if (diffMins < 60) return `${diffMins} min`;

    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 10 }]}>
      <View
        style={[
          styles.orderSummary,
          { borderLeftColor: getStatusColor(currentOrder.status) },
        ]}
      >
        <TouchableOpacity
          style={styles.orderContent}
          onPress={handleViewOrder}
          activeOpacity={0.8}
        >
          <View style={styles.statusIcon}>
            <Text style={styles.iconText}>
              {getStatusIcon(currentOrder.status)}
            </Text>
          </View>

          <View style={styles.orderDetails}>
            <Text style={styles.statusText}>
              {getStatusDisplayText(currentOrder.status)}
            </Text>
            <Text style={styles.estimatedTime}>
              Estimated:{" "}
              {formatEstimatedTime(currentOrder.estimatedDeliveryTime)}
            </Text>
            <Text style={styles.orderId}>
              Order #{currentOrder.id.slice(-6).toUpperCase()}
            </Text>
          </View>

          <View style={styles.trackButton}>
            <Text style={styles.trackButtonText}>Track</Text>
            <View style={styles.arrowIcon}>
              <View style={styles.arrow} />
            </View>
          </View>
        </TouchableOpacity>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${getOrderProgress(currentOrder.status)}%`,
                  backgroundColor: getStatusColor(currentOrder.status),
                },
              ]}
            />
          </View>
        </View>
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
  orderSummary: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    borderLeftWidth: 4,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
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
  orderContent: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  iconText: {
    fontSize: 18,
  },
  orderDetails: {
    flex: 1,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  estimatedTime: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: "500",
    marginBottom: 2,
  },
  orderId: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  trackButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  trackButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.white,
    marginRight: 6,
  },
  arrowIcon: {
    width: 12,
    height: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  arrow: {
    width: 6,
    height: 6,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: theme.colors.white,
    transform: [{ rotate: "45deg" }],
  },
  progressContainer: {
    paddingHorizontal: 0,
  },
  progressBar: {
    height: 3,
    backgroundColor: theme.colors.border,
    borderRadius: 1.5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 1.5,
  },
});

export default FloatingOrderSection;
