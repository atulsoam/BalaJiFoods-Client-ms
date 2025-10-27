import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import theme from "../../utils/Theme";
import QuantitySelector from "../UI/QuantitySelector";

const ProductDetailModal = ({ visible, onClose, product, onAddToCart }) => {
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);

  // Initialize with default size if available
  useEffect(() => {
    if (product && product.sizes && product.sizes.length > 0) {
      const availableSize = product.sizes.find((size) => size.isAvailable);
      setSelectedSize(availableSize || product.sizes[0]);
    } else {
      setSelectedSize(null);
    }
    setSelectedAddons([]);
    setQuantity(1);
  }, [product]);

  // Calculate total price whenever selections change
  useEffect(() => {
    calculateTotalPrice();
  }, [selectedSize, selectedAddons, quantity, product]);

  const calculateTotalPrice = () => {
    if (!product) return;

    let basePrice = product.price || 0;

    // Use selected size price if available
    if (selectedSize) {
      basePrice = selectedSize.discountedPrice || selectedSize.price;
    }

    // Add addon prices
    const addonPrice = selectedAddons.reduce((total, addon) => {
      return total + (addon.price || 0);
    }, 0);

    const itemTotal = (basePrice + addonPrice) * quantity;
    setTotalPrice(itemTotal);
  };

  const handleSizeSelect = (size) => {
    if (size.isAvailable) {
      setSelectedSize(size);
    }
  };

  const handleAddonToggle = (addon) => {
    if (!addon.isAvailable) return;

    const isSelected = selectedAddons.find((a) => a.name === addon.name);
    if (isSelected) {
      setSelectedAddons(selectedAddons.filter((a) => a.name !== addon.name));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;

    // Check if size is required but not selected
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      return; // Should show error message
    }

    const cartItem = {
      ...product,
      selectedSize,
      selectedAddons,
      quantity,
      customPrice: totalPrice / quantity, // Price per item with customizations
      cartItemId: `${product.id}_${
        selectedSize?.name || "default"
      }_${selectedAddons.map((a) => a.name).join("_")}`, // Unique cart item ID
    };

    onAddToCart(cartItem, quantity);
    onClose();
  };

  const hasCustomizations =
    (product?.sizes && product.sizes.length > 0) ||
    (product?.addons && product.addons.length > 0);

  if (!product) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Customize Your Order</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Product Info */}
          <View style={styles.productInfo}>
            <View style={styles.productImage}>
              <Text style={styles.foodEmoji}>{product.image}</Text>
            </View>
            <View style={styles.productDetails}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productDescription} numberOfLines={3}>
                {product.description}
              </Text>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color="#FFD700" />
                <Text style={styles.rating}>{product.rating}</Text>
                <Text style={styles.reviewCount}>
                  ({product.reviewCount || 0})
                </Text>
              </View>
            </View>
          </View>

          {/* Sizes Section */}
          {product.sizes && product.sizes.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Choose Size</Text>
              <Text style={styles.sectionSubtitle}>Required</Text>

              {product.sizes.map((size, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionItem,
                    selectedSize?.name === size.name && styles.selectedOption,
                    !size.isAvailable && styles.disabledOption,
                  ]}
                  onPress={() => handleSizeSelect(size)}
                  disabled={!size.isAvailable}
                >
                  <View style={styles.optionInfo}>
                    <Text
                      style={[
                        styles.optionName,
                        !size.isAvailable && styles.disabledText,
                      ]}
                    >
                      {size.name}
                    </Text>
                    <Text
                      style={[
                        styles.optionDescription,
                        !size.isAvailable && styles.disabledText,
                      ]}
                    >
                      {size.label}
                    </Text>
                  </View>
                  <View style={styles.optionPrice}>
                    <Text
                      style={[
                        styles.priceText,
                        !size.isAvailable && styles.disabledText,
                      ]}
                    >
                      ₹{size.discountedPrice || size.price}
                    </Text>
                    {size.discountedPrice && (
                      <Text style={styles.originalPrice}>₹{size.price}</Text>
                    )}
                  </View>
                  <View
                    style={[
                      styles.radioButton,
                      selectedSize?.name === size.name &&
                        styles.radioButtonSelected,
                    ]}
                  >
                    {selectedSize?.name === size.name && (
                      <View style={styles.radioButtonInner} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Addons Section */}
          {product.addons && product.addons.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Add Extras</Text>
              <Text style={styles.sectionSubtitle}>Optional</Text>

              {product.addons.map((addon, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionItem,
                    selectedAddons.find((a) => a.name === addon.name) &&
                      styles.selectedOption,
                    !addon.isAvailable && styles.disabledOption,
                  ]}
                  onPress={() => handleAddonToggle(addon)}
                  disabled={!addon.isAvailable}
                >
                  <View style={styles.optionInfo}>
                    <Text
                      style={[
                        styles.optionName,
                        !addon.isAvailable && styles.disabledText,
                      ]}
                    >
                      {addon.name}
                    </Text>
                    {addon.description && (
                      <Text
                        style={[
                          styles.optionDescription,
                          !addon.isAvailable && styles.disabledText,
                        ]}
                      >
                        {addon.description}
                      </Text>
                    )}
                  </View>
                  <View style={styles.optionPrice}>
                    <Text
                      style={[
                        styles.priceText,
                        !addon.isAvailable && styles.disabledText,
                      ]}
                    >
                      +₹{addon.price}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.checkbox,
                      selectedAddons.find((a) => a.name === addon.name) &&
                        styles.checkboxSelected,
                    ]}
                  >
                    {selectedAddons.find((a) => a.name === addon.name) && (
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Special Instructions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Special Instructions</Text>
            <Text style={styles.instructionsPlaceholder}>
              Any specific requests? We'll do our best to accommodate!
            </Text>
          </View>
        </ScrollView>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          {/* Quantity Selector */}
          <View style={styles.quantitySection}>
            <Text style={styles.quantityLabel}>Quantity</Text>
            <QuantitySelector
              quantity={quantity}
              onQuantityChange={setQuantity}
              minQuantity={1}
              maxQuantity={10}
            />
          </View>

          {/* Add to Cart Button */}
          <TouchableOpacity
            style={[
              styles.addToCartButton,
              !selectedSize &&
                product.sizes &&
                product.sizes.length > 0 &&
                styles.disabledButton,
            ]}
            onPress={handleAddToCart}
            disabled={
              !selectedSize && product.sizes && product.sizes.length > 0
            }
          >
            <Text style={styles.addToCartButtonText}>
              Add {quantity} to Cart • ₹{totalPrice}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.colors.text,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  productInfo: {
    flexDirection: "row",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  productImage: {
    width: 80,
    height: 80,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  foodEmoji: {
    fontSize: 40,
  },
  productDetails: {
    flex: 1,
  },
  productName: {
    fontSize: 20,
    fontWeight: "600",
    color: theme.colors.text,
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  rating: {
    fontSize: 14,
    fontWeight: "500",
    color: theme.colors.text,
    marginLeft: 4,
  },
  reviewCount: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.colors.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 16,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selectedOption: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight + "10",
  },
  disabledOption: {
    opacity: 0.5,
  },
  optionInfo: {
    flex: 1,
  },
  optionName: {
    fontSize: 16,
    fontWeight: "500",
    color: theme.colors.text,
    marginBottom: 2,
  },
  optionDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  optionPrice: {
    alignItems: "flex-end",
    marginRight: 12,
  },
  priceText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.text,
  },
  originalPrice: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textDecorationLine: "line-through",
  },
  disabledText: {
    color: theme.colors.textSecondary,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioButtonSelected: {
    borderColor: theme.colors.primary,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  instructionsPlaceholder: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontStyle: "italic",
    padding: 12,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: "dashed",
  },
  bottomSection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  quantitySection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: theme.colors.text,
  },
  addToCartButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: theme.colors.border,
  },
  addToCartButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default ProductDetailModal;
