import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useAuth, useAuthStore } from "../Store/authstore";
import theme from "../utils/Theme";

// Import new components
import { CategoryList, QuickActionsGrid } from "../Components/UI";
import ModernHeader from "../Components/UI/ModernHeader";
import StickySearch from "../Components/UI/StickySearch";
import {
  TrendingSection,
  RecommendedSection,
  DealsSection,
} from "../Components/Home";

// Import data service
import dataService from "../services/dataService";

const MainScreen = () => {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const justLoggedIn = useRef(false);

  // State for components
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [categories, setCategories] = useState([]);
  const [trendingItems, setTrendingItems] = useState([]);
  const [recommendedItems, setRecommendedItems] = useState([]);
  const [dealItems, setDealItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showStickySearch, setShowStickySearch] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Add a manual refresh function for testing
  const handleRefreshCategories = async () => {
    console.log("🔄 Manual refresh triggered");
    setLoading(true);
    try {
      const result = await dataService.getCategories();
      console.log("🔄 Manual refresh result:", result);
      if (result.success) {
        setCategories(result.data);
        console.log(
          "✅ Categories manually refreshed:",
          result.data.length,
          "items"
        );
      }
    } catch (error) {
      console.error("❌ Manual refresh error:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadInitialData = async () => {
    try {
      setLoading(true);
      console.log("🔄 Loading initial data...");

      // Load data concurrently
      const [categoriesResult, trendingResult, recommendedResult, dealsResult] =
        await Promise.all([
          dataService.getCategories(),
          dataService.getTrendingProducts(),
          dataService.getRecommendedProducts(),
          dataService.getDealsProducts(),
        ]);

      console.log("📊 Categories result:", categoriesResult);

      if (categoriesResult.success) {
        setCategories(categoriesResult.data);
        console.log(
          "✅ Categories loaded:",
          categoriesResult.data.length,
          "items"
        );
      } else {
        console.error("❌ Failed to load categories:", categoriesResult.error);
      }

      if (trendingResult.success) {
        setTrendingItems(trendingResult.data);
      }
      if (recommendedResult.success) {
        setRecommendedItems(recommendedResult.data);
      }
      if (dealsResult.success) {
        setDealItems(dealsResult.data);
      }
    } catch (error) {
      console.error("❌ Error loading initial data:", error);
    } finally {
      setLoading(false);
      console.log("✅ Initial data loading completed");
    }
  };

  // Quick actions for home screen with conditional logic
  const quickActions = [
    {
      id: 1,
      title: "Live Order",
      subtitle: "Track your order",
      icon: "bicycle-outline",
      color: "#4ECDC4",
      badge: "Live",
      disabled: false, // Enable this if user has active order
    },
    {
      id: 2,
      title: "Cart",
      subtitle: "View your items",
      icon: "cart-outline",
      color: "#FF6B35",
      badge: "3", // Show cart count if items exist
      disabled: false,
    },
  ];

  // Handle authentication state changes with navigation guard
  useEffect(() => {
    if (isAuthenticated) {
      justLoggedIn.current = true;
      setTimeout(() => {
        justLoggedIn.current = false;
      }, 2000);
    } else if (!isLoading && !isAuthenticated && !justLoggedIn.current) {
      const timeoutId = setTimeout(() => {
        router.replace("/(auth)/PhoneInputScreen");
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [isAuthenticated, isLoading]);

  // Event handlers
  const handleLocationPress = () => {
    console.log("Location pressed");
    // Navigate to location selection
  };

  const handleProfilePress = () => {
    console.log("Profile pressed");
    // Navigate to profile/settings page where logout is available
    router.push("/(profile)/ProfileScreen");
  };

  const handleNotificationPress = () => {
    console.log("Notifications pressed");
    // Navigate to notifications
  };

  const handleSearchSubmit = () => {
    console.log("Search:", searchQuery);
    // Handle search logic
  };

  const handleFilterPress = () => {
    console.log("Filter pressed");
    // Show filter modal
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category.id);
    console.log("Category selected:", category.name);

    // Navigate to category screen with props
    router.push({
      pathname: "/(category)/CategoryScreen",
      params: {
        categoryId: category.id,
        categoryName: category.name,
        categoryIcon: category.icon,
        categoryColor: category.color,
      },
    });
  };

  const handleProductPress = (product) => {
    console.log("Product pressed:", product.name);
    // Navigate to product detail
  };

  const handleActionPress = (action) => {
    console.log("Action pressed:", action.title);
    // Handle different actions (removed logout from here)
    switch (action.title) {
      case "Track Order":
        // Navigate to order tracking
        break;
      case "Wallet":
        // Navigate to wallet
        break;
      case "Support":
        // Navigate to support
        break;
      case "Favorites":
        // Navigate to favorites
        break;
      default:
        break;
    }
  };

  const handleScroll = (event) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    // Show sticky search when header starts to scroll away (approximate header height is ~200)
    setShowStickySearch(scrollY > 150);
  };

  const handleSeeAllPress = (section) => {
    console.log("See all pressed for:", section);
    // Navigate to respective listing page
  };

  const handleLogout = async () => {
    const authStore = useAuthStore.getState();
    await authStore.logout();
  };

  // Show loading while checking auth
  if (isLoading || loading) {
    return (
      <SafeAreaView style={[styles.container, styles.centerContent]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor="rgba(255, 107, 53, 0.1)" />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]} // Makes the second element (StickySearch) sticky
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Modern Header with integrated search - this will scroll away */}
        <ModernHeader
          onProfilePress={handleProfilePress}
          onNotificationPress={handleNotificationPress}
          notificationCount={3}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Sticky Search - this will become sticky when header scrolls away */}
        <StickySearch
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isVisible={showStickySearch}
        />

        {/* Categories */}
        {categories.length > 0 ? (
          <CategoryList
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategorySelect}
          />
        ) : (
          <View style={styles.emptyCategories}>
            <Text style={styles.emptyCategoriesText}>
              {loading ? "Loading categories..." : "No categories available"}
            </Text>
          </View>
        )}

        {/* Quick Actions */}
        <QuickActionsGrid
          actions={quickActions}
          onActionPress={handleActionPress}
        />

        {/* Trending Section */}
        <TrendingSection
          items={trendingItems}
          onItemPress={handleProductPress}
          onSeeAllPress={() => handleSeeAllPress("trending")}
        />

        {/* Deals Section */}
        <DealsSection
          items={dealItems}
          onItemPress={handleProductPress}
          onSeeAllPress={() => handleSeeAllPress("deals")}
        />

        {/* Recommended Section */}
        <RecommendedSection
          items={recommendedItems}
          onItemPress={handleProductPress}
          onSeeAllPress={() => handleSeeAllPress("recommended")}
        />

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  scrollView: {
    flex: 1,
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    fontWeight: "500",
  },
  emptyCategories: {
    padding: 20,
    alignItems: "center",
    marginVertical: 10,
  },
  emptyCategoriesText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontStyle: "italic",
  },
  bottomSpacing: {
    height: 60,
    backgroundColor: "#F8F9FA",
  },
});

export default MainScreen;
