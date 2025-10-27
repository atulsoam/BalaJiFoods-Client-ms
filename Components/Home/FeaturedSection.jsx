import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import theme from "../../utils/Theme";
import ProductCard from "./ProductCard";

const FeaturedSection = ({
  title = "Featured Items",
  subtitle,
  items = [],
  onItemPress,
  onSeeAllPress,
  showSeeAll = true,
  layout = "horizontal", // horizontal, vertical, grid
  style,
  cardStyle = "horizontal",
}) => {
  const renderHorizontalList = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.horizontalList}
    >
      {items.map((item, index) => (
        <ProductCard
          key={item.id || index}
          product={item}
          onPress={onItemPress}
          layout={cardStyle}
          style={[
            styles.horizontalCard,
            index === items.length - 1 && styles.lastCard,
          ]}
        />
      ))}
    </ScrollView>
  );

  const renderVerticalList = () => (
    <View style={styles.verticalList}>
      {items.map((item, index) => (
        <ProductCard
          key={item.id || index}
          product={item}
          onPress={onItemPress}
          layout="horizontal"
          style={styles.verticalCard}
        />
      ))}
    </View>
  );

  const renderGrid = () => (
    <View style={styles.gridContainer}>
      {items.map((item, index) => (
        <ProductCard
          key={item.id || index}
          product={item}
          onPress={onItemPress}
          layout="vertical"
          style={styles.gridCard}
        />
      ))}
    </View>
  );

  return (
    <View style={[styles.container, style]}>
      {/* Modern Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>

        {showSeeAll && (
          <TouchableOpacity
            style={styles.seeAllButton}
            onPress={onSeeAllPress}
            activeOpacity={0.8}
          >
            <Text style={styles.seeAllText}>View All</Text>
            <View style={styles.arrowContainer}>
              <View style={styles.arrowIcon} />
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Content with enhanced design */}
      <View style={styles.content}>
        {layout === "horizontal" && renderHorizontalList()}
        {layout === "vertical" && renderVerticalList()}
        {layout === "grid" && renderGrid()}
      </View>
    </View>
  );
};

// Special sections for different types of content
const TrendingSection = ({ items, onItemPress, onSeeAllPress, style }) => (
  <FeaturedSection
    title="🔥 Trending Now"
    subtitle="Most popular items right now"
    items={items}
    onItemPress={onItemPress}
    onSeeAllPress={onSeeAllPress}
    layout="horizontal"
    cardStyle="vertical"
    style={style}
  />
);

const RecommendedSection = ({ items, onItemPress, onSeeAllPress, style }) => (
  <FeaturedSection
    title="Recommended For You"
    subtitle="Based on your preferences"
    items={items}
    onItemPress={onItemPress}
    onSeeAllPress={onSeeAllPress}
    layout="horizontal"
    cardStyle="horizontal"
    style={style}
  />
);

const DealsSection = ({ items, onItemPress, onSeeAllPress, style }) => (
  <FeaturedSection
    title="🎉 Limited Time Deals"
    subtitle="Save big on these amazing offers"
    items={items}
    onItemPress={onItemPress}
    onSeeAllPress={onSeeAllPress}
    layout="horizontal"
    cardStyle="vertical"
    style={style}
  />
);

const NearbySection = ({ items, onItemPress, onSeeAllPress, style }) => (
  <FeaturedSection
    title="Near You"
    subtitle="Quick delivery from nearby restaurants"
    items={items}
    onItemPress={onItemPress}
    onSeeAllPress={onSeeAllPress}
    layout="vertical"
    style={style}
  />
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: 28,
    backgroundColor: "#FFFFFF",
  },

  // Modern Header
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "400",
    color: theme.colors.textSecondary,
    letterSpacing: -0.2,
    lineHeight: 20,
  },

  // Enhanced See All Button
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "rgba(255, 107, 53, 0.08)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 107, 53, 0.2)",
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.primary,
    marginRight: 8,
    letterSpacing: -0.1,
  },
  arrowContainer: {
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowIcon: {
    width: 6,
    height: 6,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: theme.colors.primary,
    transform: [{ rotate: "45deg" }],
  },

  // Enhanced Content Layouts
  content: {
    flex: 1,
  },

  // Modern Horizontal List
  horizontalList: {
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  horizontalCard: {
    marginRight: 20,
    width: 280,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lastCard: {
    marginRight: 20,
  },

  // Enhanced Vertical List
  verticalList: {
    paddingHorizontal: 20,
  },
  verticalCard: {
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  // Modern Grid Layout
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    justifyContent: "space-between",
  },
  gridCard: {
    width: "48%",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
});

export {
  FeaturedSection,
  TrendingSection,
  RecommendedSection,
  DealsSection,
  NearbySection,
};
export default FeaturedSection;
