import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import theme from "../../utils/Theme";
import QuantitySelector from "../UI/QuantitySelector";
import ProductDetailModal from "./ProductDetailModal";
import { useCartStore } from "../../Store/cartstore";

const ProductCard = ({
  product,
  onAddToCart,
  style,
  showQuantity = true,
  layout = "horizontal", // horizontal or vertical
}) => {
  const { getItemQuantity, addItem, updateQuantity, removeItem } =
    useCartStore();
  const [showModal, setShowModal] = useState(false);

  // For simple products, use regular ID; for customizable products, we'll handle this in the modal
  const quantity = getItemQuantity(product.id);

  // Check if product has customizations
  const hasCustomizations =
    (product.sizes && product.sizes.length > 0) ||
    (product.addons && product.addons.length > 0);

  const handleQuantityChange = (newQuantity) => {
    // For products with customizations, show modal instead of direct add
    if (hasCustomizations && newQuantity > 0 && quantity === 0) {
      setShowModal(true);
      return;
    }

    // For simple products or quantity updates, proceed normally
    if (newQuantity === 0) {
      removeItem(product.id);
    } else if (quantity === 0) {
      addItem(product, newQuantity);
    } else {
      updateQuantity(product.id, newQuantity);
    }

    // Still call the optional callback for any additional logic
    if (onAddToCart) {
      onAddToCart(product, newQuantity);
    }
  };

  const handleModalAddToCart = (customizedProduct, quantity) => {
    addItem(customizedProduct, quantity);

    // Call the optional callback
    if (onAddToCart) {
      onAddToCart(customizedProduct, quantity);
    }
  };

  const handleCardPress = () => {
    if (hasCustomizations) {
      setShowModal(true);
    }
  };

  const isVertical = layout === "vertical";

  return (
    <>
      <TouchableOpacity
        style={[
          isVertical ? styles.verticalCard : styles.horizontalCard,
          style,
        ]}
        activeOpacity={0.95}
        onPress={handleCardPress}
      >
        {/* Product Image with Badges */}
        <View
          style={[
            styles.imageContainer,
            isVertical
              ? styles.verticalImageContainer
              : styles.horizontalImageContainer,
          ]}
        >
          <View style={styles.productImage}>
            <Text style={styles.foodEmoji}>{product.image}</Text>
          </View>

          {/* Discount Badge */}
          {product.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{product.discount}% OFF</Text>
            </View>
          )}

          {/* Favorite Button */}
          <TouchableOpacity style={styles.favoriteButton}>
            <View style={styles.heartIcon} />
          </TouchableOpacity>

          {/* New Badge */}
          {product.badges && product.badges.includes("new") && (
            <View style={styles.newBadge}>
              <Text style={styles.newText}>NEW</Text>
            </View>
          )}

          {/* Customizable Badge */}
          {hasCustomizations && (
            <View style={styles.customizableBadge}>
              <Text style={styles.customizableText}>⚙️</Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <View
          style={[styles.productInfo, isVertical && styles.verticalProductInfo]}
        >
          {/* Header with Rating */}
          <View style={styles.productHeader}>
            <Text
              style={[
                styles.productName,
                isVertical && styles.verticalProductName,
              ]}
              numberOfLines={isVertical ? 2 : 1}
            >
              {product.name}
            </Text>

            <View style={styles.ratingContainer}>
              <View style={styles.starIcon} />
              <Text style={styles.rating}>{product.rating}</Text>
            </View>
          </View>

          {/* Description */}
          <Text
            style={[
              styles.description,
              isVertical && styles.verticalDescription,
            ]}
            numberOfLines={isVertical ? 3 : 2}
          >
            {product.description}
          </Text>

          {/* Tags */}
          {product.badges && (
            <View style={styles.tagsContainer}>
              {product.badges.slice(0, 2).map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Price and Quantity Selector */}
          <View style={styles.footer}>
            <View style={styles.priceContainer}>
              {product.originalPrice && (
                <Text style={styles.originalPrice}>
                  ₹{product.originalPrice}
                </Text>
              )}
              <Text style={styles.price}>₹{product.price}</Text>
            </View>

            {showQuantity ? (
              <QuantitySelector
                quantity={quantity}
                onQuantityChange={handleQuantityChange}
                size={isVertical ? "small" : "medium"}
              />
            ) : (
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => handleQuantityChange(1)}
              >
                <View style={styles.plusIcon} />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Delivery Info */}
          {product.deliveryTime && (
            <View style={styles.deliveryInfo}>
              <View style={styles.clockIcon} />
              <Text style={styles.deliveryText}>
                {product.deliveryTime} • Free delivery
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* Product Detail Modal */}
      <ProductDetailModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        product={product}
        onAddToCart={handleModalAddToCart}
      />
    </>
  );
};

const styles = StyleSheet.create({
  // Card Layouts
  horizontalCard: {
    flexDirection: "row",
    backgroundColor: theme.colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  verticalCard: {
    backgroundColor: theme.colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    minWidth: 180,
    maxWidth: 220,
  },

  // Image Container
  imageContainer: {
    position: "relative",
  },
  horizontalImageContainer: {
    width: 100,
    height: 100,
    marginRight: 16,
  },
  verticalImageContainer: {
    width: "100%",
    height: 120,
    marginBottom: 12,
  },
  productImage: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
    backgroundColor: theme.colors.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  foodEmoji: {
    fontSize: 40,
  },

  // Badges and Icons
  discountBadge: {
    position: "absolute",
    top: -8,
    left: -8,
    backgroundColor: theme.colors.error,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    shadowColor: theme.colors.error,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  discountText: {
    fontSize: 10,
    fontWeight: "800",
    color: theme.colors.white,
    letterSpacing: 0.5,
  },
  favoriteButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  heartIcon: {
    width: 12,
    height: 12,
    backgroundColor: theme.colors.textTertiary,
    borderRadius: 2,
  },
  newBadge: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: theme.colors.success,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  newText: {
    fontSize: 8,
    fontWeight: "800",
    color: theme.colors.white,
    letterSpacing: 0.5,
  },

  // Product Info
  productInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  verticalProductInfo: {
    flex: 0,
  },
  productHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  productName: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    flex: 1,
    marginRight: 8,
    letterSpacing: -0.2,
  },
  verticalProductName: {
    fontSize: 15,
    lineHeight: 20,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.success,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  starIcon: {
    width: 10,
    height: 10,
    backgroundColor: theme.colors.white,
    marginRight: 3,
    borderRadius: 2,
  },
  rating: {
    fontSize: 11,
    fontWeight: "700",
    color: theme.colors.white,
  },

  // Description and Tags
  description: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  verticalDescription: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 10,
  },
  tagsContainer: {
    flexDirection: "row",
    marginBottom: 10,
  },
  tag: {
    backgroundColor: theme.colors.backgroundSecondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  tagText: {
    fontSize: 10,
    fontWeight: "600",
    color: theme.colors.textSecondary,
  },

  // Footer
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  originalPrice: {
    fontSize: 14,
    color: theme.colors.textTertiary,
    textDecorationLine: "line-through",
    marginRight: 6,
  },
  price: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.primary,
    letterSpacing: -0.3,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  plusIcon: {
    width: 12,
    height: 12,
    backgroundColor: theme.colors.white,
    marginRight: 6,
    borderRadius: 2,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.white,
    letterSpacing: 0.2,
  },

  // Delivery Info
  deliveryInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  clockIcon: {
    width: 12,
    height: 12,
    backgroundColor: theme.colors.textTertiary,
    marginRight: 6,
    borderRadius: 2,
  },
  deliveryText: {
    fontSize: 11,
    color: theme.colors.textTertiary,
    fontWeight: "500",
  },

  // Customizable Badge
  customizableBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  customizableText: {
    fontSize: 10,
  },
});

export default ProductCard;
