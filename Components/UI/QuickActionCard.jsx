import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import theme from "../../utils/Theme";

const { width } = Dimensions.get("window");

const QuickActionCard = ({
  action,
  onPress,
  style,
  size = "medium", // small, medium, large
}) => {
  const { title, subtitle, icon, color, badge, disabled = false } = action;

  const isSmall = size === "small";
  const isLarge = size === "large";

  return (
    <TouchableOpacity
      style={[
        styles.actionCard,
        isSmall && styles.actionCardSmall,
        isLarge && styles.actionCardLarge,
        disabled && styles.disabledCard,
        style,
      ]}
      onPress={() => !disabled && onPress && onPress(action)}
      activeOpacity={disabled ? 1 : 0.8}
      disabled={disabled}
    >
      {/* Card Background with Glassmorphism */}
      <View
        style={[
          styles.cardBackground,
          {
            backgroundColor: disabled
              ? "#95A5A6"
              : color || theme.colors.primary,
          },
          disabled && styles.disabledBackground,
        ]}
      >
        {/* Badge */}
        {badge && (
          <View
            style={[
              styles.badge,
              isSmall && styles.badgeSmall,
              isLarge && styles.badgeLarge,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                isSmall && styles.badgeTextSmall,
                isLarge && styles.badgeTextLarge,
              ]}
            >
              {badge}
            </Text>
          </View>
        )}

        {/* Content */}
        <View style={styles.contentContainer}>
          {/* Icon Container with Modern Design */}
          <View
            style={[
              styles.iconContainer,
              isSmall && styles.iconContainerSmall,
              isLarge && styles.iconContainerLarge,
              disabled && styles.disabledIconContainer,
            ]}
          >
            <Ionicons
              name={icon}
              size={isSmall ? 22 : isLarge ? 30 : 26}
              color={
                disabled
                  ? "rgba(255, 255, 255, 0.5)"
                  : "rgba(255, 255, 255, 0.9)"
              }
            />
          </View>

          {/* Text Content */}
          <View style={styles.textContainer}>
            <Text
              style={[
                styles.title,
                isSmall && styles.titleSmall,
                isLarge && styles.titleLarge,
                disabled && styles.disabledText,
              ]}
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                style={[
                  styles.subtitle,
                  isSmall && styles.subtitleSmall,
                  isLarge && styles.subtitleLarge,
                  disabled && styles.disabledSubText,
                ]}
              >
                {subtitle}
              </Text>
            )}
          </View>
        </View>

        {/* Arrow Indicator */}
        <View
          style={[
            styles.arrowContainer,
            isSmall && styles.arrowContainerSmall,
            isLarge && styles.arrowContainerLarge,
          ]}
        >
          <View
            style={[
              styles.arrow,
              isSmall && styles.arrowSmall,
              isLarge && styles.arrowLarge,
            ]}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Quick Actions Grid Component
const QuickActionsGrid = ({
  actions,
  onActionPress,
  style,
  numColumns = 2,
}) => {
  const cardWidth = (width - 60) / numColumns - 10;

  return (
    <View style={[styles.quickActionsContainer, style]}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Quick Services</Text>
        <Text style={styles.sectionSubtitle}>
          Your everyday needs, just a tap away
        </Text>
      </View>
      <View style={[styles.actionsGrid, { gap: 15 }]}>
        {actions.map((action, index) => (
          <QuickActionCard
            key={action.id || index}
            action={action}
            onPress={onActionPress}
            size="medium"
            style={{ width: cardWidth }}
          />
        ))}
      </View>
    </View>
  );
};

// Quick Actions List (Horizontal)
const QuickActionsList = ({ actions, onActionPress, style }) => {
  return (
    <View style={[styles.quickActionsListContainer, style]}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsList}>
        {actions.map((action, index) => (
          <QuickActionCard
            key={action.id || index}
            action={action}
            onPress={onActionPress}
            size="small"
            style={styles.listActionCard}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Action Card
  actionCard: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  actionCardSmall: {
    borderRadius: 16,
  },
  actionCardLarge: {
    borderRadius: 24,
  },
  cardBackground: {
    borderRadius: 20,
    padding: 20,
    position: "relative",
    overflow: "hidden",
  },
  disabledCard: {
    shadowOpacity: 0.04,
    elevation: 2,
  },
  disabledBackground: {
    opacity: 0.6,
  },

  // Badge
  badge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  badgeSmall: {
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeLarge: {
    top: 16,
    right: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    letterSpacing: 0.3,
  },
  badgeTextSmall: {
    fontSize: 10,
  },
  badgeTextLarge: {
    fontSize: 12,
  },

  // Content Container
  contentContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  // Icon Container
  iconContainer: {
    width: 52,
    height: 52,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  iconContainerSmall: {
    width: 44,
    height: 44,
    borderRadius: 14,
    marginRight: 12,
  },
  iconContainerLarge: {
    width: 60,
    height: 60,
    borderRadius: 18,
    marginRight: 20,
  },
  disabledIconContainer: {
    opacity: 0.5,
  },

  // Icon Text
  iconText: {
    fontSize: 26,
  },
  iconTextSmall: {
    fontSize: 22,
  },
  iconTextLarge: {
    fontSize: 30,
  },

  // Text Container
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.white,
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  titleSmall: {
    fontSize: 14,
  },
  titleLarge: {
    fontSize: 18,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
    letterSpacing: -0.1,
  },
  subtitleSmall: {
    fontSize: 11,
  },
  subtitleLarge: {
    fontSize: 13,
  },
  disabledText: {
    opacity: 0.7,
  },
  disabledSubText: {
    opacity: 0.5,
  },

  // Arrow Container
  arrowContainer: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowContainerSmall: {
    width: 20,
    height: 20,
  },
  arrowContainerLarge: {
    width: 28,
    height: 28,
  },

  // Arrow
  arrow: {
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.7)",
    transform: [{ rotate: "45deg" }],
  },
  arrowSmall: {
    width: 6,
    height: 6,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
  },
  arrowLarge: {
    width: 10,
    height: 10,
    borderTopWidth: 2.5,
    borderRightWidth: 2.5,
  },

  // Quick Actions Grid
  quickActionsContainer: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    backgroundColor: "#FAFBFC",
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: "400",
    color: theme.colors.textSecondary,
    letterSpacing: -0.1,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  // Quick Actions List
  quickActionsListContainer: {
    paddingVertical: 20,
  },
  actionsList: {
    flexDirection: "row",
    paddingHorizontal: 20,
  },
  listActionCard: {
    marginRight: 12,
    minWidth: 150,
  },
});

export { QuickActionCard, QuickActionsGrid, QuickActionsList };
export default QuickActionCard;
