import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useOrderStore, ORDER_STATUS } from "../../Store/orderstore";
import theme from "../../utils/Theme";

const OrderTrackingScreen = () => {
  const router = useRouter();
  const { currentOrder, getStatusDisplayText, getOrderProgress } =
    useOrderStore();

  const handleBack = () => {
    router.back();
  };

  const handleGoHome = () => {
    router.push("/");
  };

  if (!currentOrder) {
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
          <Text style={styles.headerTitle}>Order Tracking</Text>
          <View style={styles.placeholder} />
        </View>

        {/* No Order */}
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>No active order</Text>
          <Text style={styles.emptySubtitle}>
            You don't have any active orders to track.
          </Text>
          <TouchableOpacity style={styles.shopButton} onPress={handleGoHome}>
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
    if (diffMins < 60) return `${diffMins} minutes`;

    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return mins > 0 ? `${hours} hour ${mins} minutes` : `${hours} hour`;
  };

  const orderSteps = [
    { status: ORDER_STATUS.PENDING, label: "Order Placed", icon: "📋" },
    { status: ORDER_STATUS.CONFIRMED, label: "Order Confirmed", icon: "✅" },
    { status: ORDER_STATUS.PREPARING, label: "Preparing", icon: "👨‍🍳" },
    { status: ORDER_STATUS.ON_THE_WAY, label: "On The Way", icon: "🚗" },
    { status: ORDER_STATUS.DELIVERED, label: "Delivered", icon: "📦" },
  ];

  const getCurrentStepIndex = () => {
    return orderSteps.findIndex((step) => step.status === currentOrder.status);
  };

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
        <Text style={styles.headerTitle}>Order Tracking</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Order Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View
              style={[
                styles.statusIcon,
                { backgroundColor: getStatusColor(currentOrder.status) },
              ]}
            >
              <Text style={styles.statusIconText}>
                {getStatusIcon(currentOrder.status)}
              </Text>
            </View>
            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>
                {getStatusDisplayText(currentOrder.status)}
              </Text>
              <Text style={styles.estimatedTime}>
                Estimated delivery:{" "}
                {formatEstimatedTime(currentOrder.estimatedDeliveryTime)}
              </Text>
              <Text style={styles.orderId}>
                Order #{currentOrder.id.slice(-6).toUpperCase()}
              </Text>
            </View>
          </View>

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

        {/* Order Timeline */}
        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Order Timeline</Text>

          {orderSteps.map((step, index) => {
            const isCompleted = getCurrentStepIndex() >= index;
            const isActive = getCurrentStepIndex() === index;

            return (
              <View key={step.status} style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View
                    style={[
                      styles.timelineIcon,
                      isCompleted && styles.timelineIconCompleted,
                      isActive && styles.timelineIconActive,
                    ]}
                  >
                    {isCompleted ? (
                      <Text style={styles.timelineIconText}>{step.icon}</Text>
                    ) : (
                      <View style={styles.timelineIconDot} />
                    )}
                  </View>
                  {index < orderSteps.length - 1 && (
                    <View
                      style={[
                        styles.timelineLine,
                        isCompleted && styles.timelineLineCompleted,
                      ]}
                    />
                  )}
                </View>

                <View style={styles.timelineRight}>
                  <Text
                    style={[
                      styles.timelineLabel,
                      isCompleted && styles.timelineLabelCompleted,
                      isActive && styles.timelineLabelActive,
                    ]}
                  >
                    {step.label}
                  </Text>
                  {isActive && (
                    <Text style={styles.timelineStatus}>In Progress</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Order Items */}
        <View style={styles.itemsCard}>
          <Text style={styles.itemsTitle}>
            Order Items ({currentOrder.items.length})
          </Text>

          {currentOrder.items.map((item) => (
            <View key={item.id} style={styles.orderItem}>
              <View style={styles.itemImage}>
                <Text style={styles.itemEmoji}>{item.image}</Text>
              </View>

              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
              </View>

              <Text style={styles.itemPrice}>
                ₹{(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}

          <View style={styles.itemsDivider} />

          <View style={styles.orderTotal}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>
              ₹{currentOrder.totalAmount.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={styles.addressCard}>
          <Text style={styles.addressTitle}>Delivery Address</Text>
          <View style={styles.addressContent}>
            <Text style={styles.addressIcon}>📍</Text>
            <View style={styles.addressDetails}>
              <Text style={styles.addressText}>
                {currentOrder.deliveryAddress.street}
              </Text>
              <Text style={styles.addressText}>
                {currentOrder.deliveryAddress.city},{" "}
                {currentOrder.deliveryAddress.state}
              </Text>
              <Text style={styles.addressText}>
                {currentOrder.deliveryAddress.zipCode}
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsCard}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Contact Support</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.primaryActionButton]}
            onPress={handleGoHome}
          >
            <Text
              style={[styles.actionButtonText, styles.primaryActionButtonText]}
            >
              Order More
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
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

  // Status Card
  statusCard: {
    backgroundColor: theme.colors.white,
    margin: 20,
    borderRadius: 16,
    padding: 20,
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  statusIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  statusIconText: {
    fontSize: 24,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  estimatedTime: {
    fontSize: 16,
    color: theme.colors.primary,
    fontWeight: "500",
    marginBottom: 4,
  },
  orderId: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  progressContainer: {
    paddingHorizontal: 0,
  },
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },

  // Timeline Card
  timelineCard: {
    backgroundColor: theme.colors.white,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
  },
  timelineTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: 20,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: 16,
  },
  timelineLeft: {
    alignItems: "center",
    marginRight: 16,
  },
  timelineIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  timelineIconCompleted: {
    backgroundColor: theme.colors.success,
  },
  timelineIconActive: {
    backgroundColor: theme.colors.primary,
  },
  timelineIconText: {
    fontSize: 18,
  },
  timelineIconDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.border,
  },
  timelineLine: {
    width: 2,
    height: 30,
    backgroundColor: theme.colors.border,
  },
  timelineLineCompleted: {
    backgroundColor: theme.colors.success,
  },
  timelineRight: {
    flex: 1,
    justifyContent: "center",
  },
  timelineLabel: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    fontWeight: "500",
  },
  timelineLabelCompleted: {
    color: theme.colors.textPrimary,
    fontWeight: "600",
  },
  timelineLabelActive: {
    color: theme.colors.primary,
    fontWeight: "700",
  },
  timelineStatus: {
    fontSize: 14,
    color: theme.colors.primary,
    marginTop: 2,
  },

  // Items Card
  itemsCard: {
    backgroundColor: theme.colors.white,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
  },
  itemsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: 16,
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  itemImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: theme.colors.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  itemEmoji: {
    fontSize: 20,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  itemQuantity: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  itemsDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 16,
  },
  orderTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.textPrimary,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.colors.primary,
  },

  // Address Card
  addressCard: {
    backgroundColor: theme.colors.white,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
  },
  addressTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: 16,
  },
  addressContent: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  addressIcon: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  addressDetails: {
    flex: 1,
  },
  addressText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },

  // Actions Card
  actionsCard: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSecondary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryActionButton: {
    backgroundColor: theme.colors.primary,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
  },
  primaryActionButtonText: {
    color: theme.colors.white,
  },

  bottomSpacer: {
    height: 20,
  },
});

export default OrderTrackingScreen;
