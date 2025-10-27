import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from "react-native";
import theme from "../../utils/Theme";

const { width } = Dimensions.get("window");

const CategoryCard = ({
  category,
  onPress,
  isSelected = false,
  style,
  size = "medium", // small, medium, large
}) => {
  const { name, icon, color, count } = category;

  const isSmall = size === "small";
  const isLarge = size === "large";

  return (
    <TouchableOpacity
      style={[
        styles.categoryCard,
        isSmall && styles.categoryCardSmall,
        isLarge && styles.categoryCardLarge,
        isSelected && styles.selectedCard,
        style,
      ]}
      onPress={() => onPress && onPress(category)}
      activeOpacity={0.8}
    >
      {/* Background Gradient */}
      <View
        style={[
          styles.cardBackground,
          isSelected && styles.selectedBackground,
          {
            backgroundColor: isSelected
              ? color || theme.colors.primary
              : "#FFFFFF",
          },
        ]}
      >
        {/* Content Container */}
        <View style={styles.cardContent}>
          {/* Icon Container */}
          <View
            style={[
              styles.iconContainer,
              isSmall && styles.iconContainerSmall,
              isLarge && styles.iconContainerLarge,
              isSelected && styles.selectedIconContainer,
            ]}
          >
            <Text
              style={[
                styles.iconText,
                isSmall && styles.iconTextSmall,
                isLarge && styles.iconTextLarge,
              ]}
            >
              {icon}
            </Text>
          </View>

          {/* Category Name */}
          <Text
            style={[
              styles.categoryName,
              isSmall && styles.categoryNameSmall,
              isLarge && styles.categoryNameLarge,
              isSelected && styles.selectedText,
            ]}
          >
            {name}
          </Text>

          {/* Item Count */}
          {count && (
            <Text
              style={[
                styles.itemCount,
                isSmall && styles.itemCountSmall,
                isLarge && styles.itemCountLarge,
                isSelected && styles.selectedSubText,
              ]}
            >
              {count} items
            </Text>
          )}
        </View>

        {/* Selection Indicator */}
        {isSelected && (
          <View
            style={[
              styles.selectionIndicator,
              isSmall && styles.selectionIndicatorSmall,
              isLarge && styles.selectionIndicatorLarge,
            ]}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

// Horizontal Category List Component
const CategoryList = ({
  categories,
  selectedCategory,
  onSelectCategory,
  style,
  showAll = true,
}) => {
  return (
    <View style={[styles.categoryListContainer, style]}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Explore Categories</Text>
        <Text style={styles.sectionSubtitle}>
          Discover delicious food by category
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        {showAll && (
          <CategoryCard
            category={{
              id: "all",
              name: "All",
              icon: "🍽️",
              color: theme.colors.primary,
            }}
            onPress={onSelectCategory}
            isSelected={selectedCategory === "all"}
            size="medium"
          />
        )}
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            onPress={onSelectCategory}
            isSelected={selectedCategory === category.id}
            size="medium"
          />
        ))}
      </ScrollView>
    </View>
  );
};

// Grid Category Component
const CategoryGrid = ({
  categories,
  onSelectCategory,
  style,
  numColumns = 2,
}) => {
  const cardWidth = (width - 60) / numColumns - 10;

  return (
    <View style={[styles.categoryGridContainer, style]}>
      <Text style={styles.sectionTitle}>Browse Categories</Text>
      <View style={[styles.categoryGrid, { gap: 15 }]}>
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            onPress={onSelectCategory}
            size="large"
            style={{ width: cardWidth }}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Individual Category Card
  categoryCard: {
    alignItems: "center",
    marginRight: 16,
    borderRadius: 20,
    overflow: "hidden",
  },
  cardBackground: {
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#F0F2F5",
  },
  selectedBackground: {
    borderColor: "transparent",
    shadowOpacity: 0.2,
    elevation: 8,
  },
  cardContent: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    minWidth: 90,
  },
  categoryCardSmall: {
    minWidth: 70,
  },
  categoryCardLarge: {
    minWidth: 120,
  },
  // Icon Container
  iconContainer: {
    width: 48,
    height: 48,
    backgroundColor: "rgba(255, 107, 53, 0.1)",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  iconContainerSmall: {
    width: 36,
    height: 36,
    borderRadius: 12,
    marginBottom: 8,
  },
  iconContainerLarge: {
    width: 60,
    height: 60,
    borderRadius: 18,
    marginBottom: 16,
  },
  selectedIconContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },

  // Icon Text
  iconText: {
    fontSize: 24,
  },
  iconTextSmall: {
    fontSize: 18,
  },
  iconTextLarge: {
    fontSize: 30,
  },

  // Category Name
  categoryName: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    textAlign: "center",
    letterSpacing: -0.1,
    marginBottom: 4,
  },
  categoryNameSmall: {
    fontSize: 11,
  },
  categoryNameLarge: {
    fontSize: 15,
    marginBottom: 6,
  },
  selectedText: {
    color: theme.colors.white,
  },

  // Item Count
  itemCount: {
    fontSize: 11,
    fontWeight: "500",
    color: theme.colors.textSecondary,
    textAlign: "center",
  },
  itemCountSmall: {
    fontSize: 10,
  },
  itemCountLarge: {
    fontSize: 12,
  },
  selectedSubText: {
    color: theme.colors.white,
    opacity: 0.9,
  },

  // Selection Indicator
  selectionIndicator: {
    position: "absolute",
    bottom: 6,
    left: "50%",
    marginLeft: -12,
    width: 24,
    height: 3,
    backgroundColor: theme.colors.white,
    borderRadius: 2,
  },
  selectionIndicatorSmall: {
    width: 20,
    height: 2,
    marginLeft: -10,
  },
  selectionIndicatorLarge: {
    width: 28,
    height: 4,
    marginLeft: -14,
  },

  // Category List (Horizontal)
  categoryListContainer: {
    paddingVertical: 24,
    backgroundColor: "#FAFBFC",
  },
  sectionHeader: {
    paddingHorizontal: 20,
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
  categoryList: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingRight: 40, // Extra padding for the last item
  },

  // Category Grid
  categoryGridContainer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
});

export { CategoryCard, CategoryList, CategoryGrid };
export default CategoryCard;
