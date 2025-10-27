import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import theme from "../../utils/Theme";

const QuantitySelector = ({
  quantity = 0,
  onQuantityChange,
  size = "medium",
  style,
  minQuantity = 0,
  maxQuantity = 99,
}) => {
  const handleDecrease = () => {
    if (quantity > minQuantity) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < maxQuantity) {
      onQuantityChange(quantity + 1);
    }
  };

  const isSmall = size === "small";
  const isLarge = size === "large";

  if (quantity === 0) {
    return (
      <TouchableOpacity
        style={[
          styles.addButton,
          isSmall && styles.addButtonSmall,
          isLarge && styles.addButtonLarge,
          style,
        ]}
        onPress={handleIncrease}
        activeOpacity={0.8}
      >
        <View
          style={[
            styles.plusIcon,
            isSmall && styles.plusIconSmall,
            isLarge && styles.plusIconLarge,
          ]}
        >
          <View
            style={[
              styles.plusHorizontal,
              isSmall && styles.plusHorizontalSmall,
              isLarge && styles.plusHorizontalLarge,
            ]}
          />
          <View
            style={[
              styles.plusVertical,
              isSmall && styles.plusVerticalSmall,
              isLarge && styles.plusVerticalLarge,
            ]}
          />
        </View>
        <Text
          style={[
            styles.addText,
            isSmall && styles.addTextSmall,
            isLarge && styles.addTextLarge,
          ]}
        >
          Add
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={[
        styles.quantityContainer,
        isSmall && styles.quantityContainerSmall,
        isLarge && styles.quantityContainerLarge,
        style,
      ]}
    >
      <TouchableOpacity
        style={[
          styles.quantityButton,
          styles.decreaseButton,
          isSmall && styles.quantityButtonSmall,
          isLarge && styles.quantityButtonLarge,
          quantity <= minQuantity && styles.disabledButton,
        ]}
        onPress={handleDecrease}
        disabled={quantity <= minQuantity}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.minusIcon,
            isSmall && styles.minusIconSmall,
            isLarge && styles.minusIconLarge,
          ]}
        />
      </TouchableOpacity>

      <View
        style={[
          styles.quantityDisplay,
          isSmall && styles.quantityDisplaySmall,
          isLarge && styles.quantityDisplayLarge,
        ]}
      >
        <Text
          style={[
            styles.quantityText,
            isSmall && styles.quantityTextSmall,
            isLarge && styles.quantityTextLarge,
          ]}
        >
          {quantity}
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.quantityButton,
          styles.increaseButton,
          isSmall && styles.quantityButtonSmall,
          isLarge && styles.quantityButtonLarge,
          quantity >= maxQuantity && styles.disabledButton,
        ]}
        onPress={handleIncrease}
        disabled={quantity >= maxQuantity}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.plusIcon,
            isSmall && styles.plusIconSmall,
            isLarge && styles.plusIconLarge,
          ]}
        >
          <View
            style={[
              styles.plusHorizontal,
              isSmall && styles.plusHorizontalSmall,
              isLarge && styles.plusHorizontalLarge,
            ]}
          />
          <View
            style={[
              styles.plusVertical,
              isSmall && styles.plusVerticalSmall,
              isLarge && styles.plusVerticalLarge,
            ]}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  // Add Button (when quantity is 0)
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  addButtonSmall: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonLarge: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 30,
  },
  addText: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.white,
    letterSpacing: 0.3,
  },
  addTextSmall: {
    fontSize: 12,
  },
  addTextLarge: {
    fontSize: 16,
  },

  // Quantity Container
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: 25,
    padding: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  quantityContainerSmall: {
    borderRadius: 20,
    padding: 3,
  },
  quantityContainerLarge: {
    borderRadius: 30,
    padding: 5,
  },

  // Quantity Buttons
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quantityButtonSmall: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  quantityButtonLarge: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  decreaseButton: {
    backgroundColor: theme.colors.error,
  },
  increaseButton: {
    backgroundColor: theme.colors.primary,
  },
  disabledButton: {
    backgroundColor: theme.colors.lightGray,
    opacity: 0.5,
  },

  // Icons
  plusIcon: {
    width: 12,
    height: 12,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  plusIconSmall: {
    width: 10,
    height: 10,
  },
  plusIconLarge: {
    width: 14,
    height: 14,
  },
  plusHorizontal: {
    width: 12,
    height: 2,
    backgroundColor: theme.colors.white,
    borderRadius: 1,
    position: "absolute",
  },
  plusHorizontalSmall: {
    width: 10,
    height: 2,
  },
  plusHorizontalLarge: {
    width: 14,
    height: 2,
  },
  plusVertical: {
    width: 2,
    height: 12,
    backgroundColor: theme.colors.white,
    borderRadius: 1,
    position: "absolute",
  },
  plusVerticalSmall: {
    width: 2,
    height: 10,
  },
  plusVerticalLarge: {
    width: 2,
    height: 14,
  },
  minusIcon: {
    width: 12,
    height: 2,
    backgroundColor: theme.colors.white,
    borderRadius: 1,
  },
  minusIconSmall: {
    width: 10,
    height: 2,
  },
  minusIconLarge: {
    width: 14,
    height: 2,
  },

  // Quantity Display
  quantityDisplay: {
    minWidth: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  quantityDisplaySmall: {
    minWidth: 32,
    paddingHorizontal: 6,
  },
  quantityDisplayLarge: {
    minWidth: 48,
    paddingHorizontal: 10,
  },
  quantityText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    letterSpacing: -0.2,
  },
  quantityTextSmall: {
    fontSize: 14,
  },
  quantityTextLarge: {
    fontSize: 18,
  },
});

export default QuantitySelector;
