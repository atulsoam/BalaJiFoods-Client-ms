import { API_CONFIG, apiRequest } from "./api";

// FontAwesome to Emoji mapping for React Native compatibility
const iconMapper = (fontAwesomeIcon) => {
  const iconMap = {
    "fas fa-pizza-slice": "🍕",
    "fas fa-hamburger": "🍔",
    "fas fa-utensils": "🍽️",
    "fas fa-bread-slice": "�",
    "fas fa-layer-group": "🥪",
    "fas fa-dumpling": "🥟",
    "fas fa-noodles": "🍜",
    "fas fa-rice": "🍚",
    "fas fa-pasta": "🍝",
    "fas fa-glass-whiskey": "🥤",
    "fas fa-ice-cream": "�",
    "fas fa-cookie-bite": "�",
    // Additional common food icons
    "fas fa-coffee": "☕",
    "fas fa-wine-glass": "🍷",
    "fas fa-beer": "🍺",
    "fas fa-apple-alt": "�",
    "fas fa-carrot": "🥕",
    "fas fa-pepper-hot": "�️",
    "fas fa-fish": "🐟",
    "fas fa-cheese": "🧀",
    "fas fa-egg": "🥚",
  };

  // If it's already an emoji, return as is
  if (!fontAwesomeIcon || !fontAwesomeIcon.startsWith("fas fa-")) {
    return fontAwesomeIcon || "🍽️";
  }

  return iconMap[fontAwesomeIcon] || "🍽️"; // Default fallback icon
};

// Sample data that matches the real API structure
const SAMPLE_DATA = {
  categories: [
    { id: "popular", name: "Popular", icon: "🔥", color: "#FF6B6B", count: 12 },
    {
      id: "maincourse",
      name: "Main Course",
      icon: "🍛",
      color: "#4ECDC4",
      count: 25,
    },
    {
      id: "appetizers",
      name: "Appetizers",
      icon: "🥗",
      color: "#45B7D1",
      count: 18,
    },
    {
      id: "desserts",
      name: "Desserts",
      icon: "🍰",
      color: "#F9CA24",
      count: 15,
    },
    {
      id: "beverages",
      name: "Beverages",
      icon: "🥤",
      color: "#6C5CE7",
      count: 20,
    },
  ],

  products: [
    {
      id: 1,
      name: "Butter Chicken",
      description: "Creamy tomato-based curry with tender chicken pieces",
      price: 299,
      originalPrice: 399,
      rating: 4.8,
      reviewCount: 125,
      image: "🍗",
      discount: 20,
      badges: ["bestseller", "spicy"],
      deliveryTime: "25-30 min",
      restaurant: "Punjabi Dhaba",
      restaurantId: 1,
      isVeg: false,
      isFavorite: true,
      category: "maincourse",
      ingredients: ["Chicken", "Tomato", "Cream", "Spices"],
      calories: 450,
      preparationTime: "20 min",
    },
    {
      id: 2,
      name: "Paneer Tikka Masala",
      description: "Rich and creamy cottage cheese in aromatic spiced gravy",
      price: 249,
      originalPrice: 299,
      rating: 4.6,
      reviewCount: 98,
      image: "🧀",
      discount: 15,
      badges: ["new"],
      deliveryTime: "20-25 min",
      restaurant: "Spice Garden",
      restaurantId: 2,
      isVeg: true,
      isFavorite: false,
      category: "maincourse",
      ingredients: ["Paneer", "Tomato", "Onion", "Spices"],
      calories: 380,
      preparationTime: "18 min",
    },
    // Add more sample products...
  ],

  restaurants: [
    {
      id: 1,
      name: "Punjabi Dhaba",
      image: "🏪",
      rating: 4.5,
      deliveryTime: "25-30 min",
      deliveryFee: 0,
      cuisine: ["North Indian", "Punjabi"],
      isOpen: true,
      featured: true,
    },
    {
      id: 2,
      name: "Spice Garden",
      image: "🌿",
      rating: 4.3,
      deliveryTime: "20-25 min",
      deliveryFee: 15,
      cuisine: ["Indian", "Vegetarian"],
      isOpen: true,
      featured: false,
    },
  ],
};

class DataService {
  constructor() {
    this.useRealAPI = true; // Use real API by default
  }

  // Toggle between sample data and real API
  setUseRealAPI(useRealAPI) {
    this.useRealAPI = useRealAPI;
  }

  // Categories
  async getCategories() {
    if (this.useRealAPI) {
      try {
        const result = await apiRequest(API_CONFIG.ENDPOINTS.CATEGORIES);
        if (result.success && result.data) {
          // The API returns categories directly in result.data array
          const transformedCategories = result.data.map((category) => {
            const mappedIcon = iconMapper(category.icon);
            console.log(
              `🔄 Mapping icon: "${category.icon}" → "${mappedIcon}" for ${category.name}`
            );

            return {
              id: category._id,
              name: category.name,
              description: category.description,
              icon: mappedIcon, // Convert FontAwesome to emoji
              color: category.color || "#FF6B35",
              count: 0, // This would need to be calculated from products if needed
              isActive: category.isActive,
              isFeatured: category.isFeatured,
              sortOrder: category.sortOrder,
              image: category.image, // If you have category images
            };
          });

          console.log(
            "✅ Transformed categories with emojis:",
            transformedCategories.map((c) => `${c.name}: ${c.icon}`)
          );

          return {
            success: true,
            data: transformedCategories,
          };
        } else {
          console.warn("Categories API returned unexpected response:", result);
          // Fallback to sample data if API response is unexpected
          return {
            success: true,
            data: SAMPLE_DATA.categories,
          };
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        // Fallback to sample data if API fails
        return {
          success: true,
          data: SAMPLE_DATA.categories,
        };
      }
    } else {
      // Return sample data
      return {
        success: true,
        data: SAMPLE_DATA.categories,
      };
    }
  }

  async getCategoryById(categoryId) {
    if (this.useRealAPI) {
      return await apiRequest(
        `${API_CONFIG.ENDPOINTS.CATEGORIES}/${categoryId}`
      );
    } else {
      const category = SAMPLE_DATA.categories.find(
        (cat) => cat.id === categoryId
      );
      return {
        success: true,
        data: category || null,
      };
    }
  }

  // Helper method to transform API product data to the expected format
  transformProduct(product) {
    return {
      id: product._id,
      name: product.name,
      description: product.description,
      price: product.basePrice || product.price,
      originalPrice: product.originalPrice,
      rating: product.rating?.average || 0, // Extract average from rating object
      reviewCount: product.rating?.count || 0, // Extract count from rating object
      image: product.images?.[0]?.url || "🍽️", // Use first image or fallback
      discount:
        product.originalPrice && product.basePrice
          ? Math.round(
              ((product.originalPrice - product.basePrice) /
                product.originalPrice) *
                100
            )
          : 0,
      badges: [
        ...(product.isFeatured ? ["featured"] : []),
        ...(product.isBestSeller ? ["bestseller"] : []),
        ...(product.isNewArrival ? ["new"] : []),
        ...(product.isSpicy ? ["spicy"] : []),
      ],
      deliveryTime: `${product.preparationTime || 20}-${
        (product.preparationTime || 20) + 10
      } min`,
      restaurant: "BalaJi Foods", // Default restaurant name
      restaurantId: 1,
      isVeg: product.isVegetarian,
      isFavorite: false, // This would need to be user-specific
      category: product.category,
      ingredients: Array.isArray(product.ingredients)
        ? product.ingredients
        : typeof product.ingredients === "string"
        ? product.ingredients.split(", ")
        : [],
      calories: 0, // Not in current model, could be added
      preparationTime: `${product.preparationTime || 20} min`,
      spiceLevel: product.spiceLevel || 0,
      isActive: product.isActive,
      isAvailable: product.isAvailable,
      sizes: product.sizes || [],
      addons: product.addons || [],
    };
  }

  // Products
  async getProducts(params = {}) {
    const { category, search, sortBy, page = 1, limit = 20 } = params;

    if (this.useRealAPI) {
      try {
        const queryParams = new URLSearchParams({
          ...(category && { category }),
          ...(search && { search }),
          ...(sortBy && { sortBy }),
          page: page.toString(),
          limit: limit.toString(),
        });

        const result = await apiRequest(
          `${API_CONFIG.ENDPOINTS.PRODUCTS}?${queryParams}`
        );

        if (result.success && result.data && result.data.products) {
          // Transform the API response to match the expected format
          const transformedProducts = result.data.products.map((product) =>
            this.transformProduct(product)
          );

          console.log("✅ Transformed products:", transformedProducts.length);

          return {
            success: true,
            data: transformedProducts,
            pagination: result.data.pagination,
          };
        } else {
          console.warn("Products API returned unexpected response:", result);
          return result;
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        // Fallback to sample data if API fails
        const originalUseRealAPI = this.useRealAPI;
        this.useRealAPI = false;
        const fallbackResult = await this.getProducts(params);
        this.useRealAPI = originalUseRealAPI;
        return fallbackResult;
      }
    } else {
      let products = [...SAMPLE_DATA.products];

      // Filter by category
      if (category && category !== "all") {
        products = products.filter((product) => product.category === category);
      }

      // Filter by search
      if (search) {
        const searchLower = search.toLowerCase();
        products = products.filter(
          (product) =>
            product.name.toLowerCase().includes(searchLower) ||
            product.description.toLowerCase().includes(searchLower) ||
            product.restaurant.toLowerCase().includes(searchLower)
        );
      }

      // Sort products
      switch (sortBy) {
        case "price-low":
          products.sort((a, b) => a.price - b.price);
          break;
        case "price-high":
          products.sort((a, b) => b.price - a.price);
          break;
        case "rating":
          products.sort((a, b) => b.rating - a.rating);
          break;
        default: // popular
          products.sort((a, b) => b.reviewCount - a.reviewCount);
          break;
      }

      // Simulate pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedProducts = products.slice(startIndex, endIndex);

      return {
        success: true,
        data: paginatedProducts, // Return products directly, not nested
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(products.length / limit),
          totalProducts: products.length,
          hasNextPage: endIndex < products.length,
          hasPrevPage: page > 1,
          limit,
        },
      };
    }
  }

  async getProductById(productId) {
    if (this.useRealAPI) {
      return await apiRequest(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${productId}`);
    } else {
      const product = SAMPLE_DATA.products.find(
        (p) => p.id.toString() === productId.toString()
      );
      return {
        success: true,
        data: product || null,
      };
    }
  }

  async getTrendingProducts() {
    if (this.useRealAPI) {
      try {
        const result = await apiRequest(
          `${API_CONFIG.ENDPOINTS.PRODUCTS}/trending`
        );

        if (result.success && result.data) {
          // Apply the same transformation as getProducts
          const transformedProducts = (
            Array.isArray(result.data)
              ? result.data
              : result.data.products || []
          ).map((product) => this.transformProduct(product));

          return {
            success: true,
            data: transformedProducts,
          };
        }
        return result;
      } catch (error) {
        console.warn(
          "Trending products endpoint not available, using sample data"
        );
        // Fallback to sample data
      }
    }

    // Use sample data (for now or as fallback)
    const trending = SAMPLE_DATA.products
      .filter(
        (product) =>
          product.badges.includes("bestseller") || product.rating >= 4.7
      )
      .slice(0, 5);

    return {
      success: true,
      data: trending,
    };
  }

  async getRecommendedProducts() {
    if (this.useRealAPI) {
      try {
        const result = await apiRequest(
          `${API_CONFIG.ENDPOINTS.PRODUCTS}/recommended`
        );

        if (result.success && result.data) {
          // Apply the same transformation as getProducts
          const transformedProducts = (
            Array.isArray(result.data)
              ? result.data
              : result.data.products || []
          ).map((product) => this.transformProduct(product));

          return {
            success: true,
            data: transformedProducts,
          };
        }
        return result;
      } catch (error) {
        console.warn(
          "Recommended products endpoint not available, using sample data"
        );
        // Fallback to sample data
      }
    }

    // Use sample data (for now or as fallback)
    const recommended = SAMPLE_DATA.products
      .filter(
        (product) => product.badges.includes("new") || product.discount > 10
      )
      .slice(0, 5);

    return {
      success: true,
      data: recommended,
    };
  }

  async getDealsProducts() {
    if (this.useRealAPI) {
      try {
        const result = await apiRequest(
          `${API_CONFIG.ENDPOINTS.PRODUCTS}/deals`
        );

        if (result.success && result.data) {
          // Apply the same transformation as getProducts
          const transformedProducts = (
            Array.isArray(result.data)
              ? result.data
              : result.data.products || []
          ).map((product) => this.transformProduct(product));

          return {
            success: true,
            data: transformedProducts,
          };
        }
        return result;
      } catch (error) {
        console.warn(
          "Deals products endpoint not available, using sample data"
        );
        // Fallback to sample data
      }
    }

    // Use sample data (for now or as fallback)
    const deals = SAMPLE_DATA.products
      .filter((product) => product.discount >= 20)
      .slice(0, 3);

    return {
      success: true,
      data: deals,
    };
  }

  // Restaurants
  async getRestaurants() {
    if (this.useRealAPI) {
      return await apiRequest(API_CONFIG.ENDPOINTS.RESTAURANTS);
    } else {
      return {
        success: true,
        data: SAMPLE_DATA.restaurants,
      };
    }
  }

  async getRestaurantById(restaurantId) {
    if (this.useRealAPI) {
      return await apiRequest(
        `${API_CONFIG.ENDPOINTS.RESTAURANTS}/${restaurantId}`
      );
    } else {
      const restaurant = SAMPLE_DATA.restaurants.find(
        (r) => r.id.toString() === restaurantId.toString()
      );
      return {
        success: true,
        data: restaurant || null,
      };
    }
  }

  // Search
  async searchItems(query, filters = {}) {
    if (this.useRealAPI) {
      const searchParams = new URLSearchParams({
        q: query,
        ...filters,
      });
      return await apiRequest(`${API_CONFIG.ENDPOINTS.SEARCH}?${searchParams}`);
    } else {
      const queryLower = query.toLowerCase();
      const searchResults = SAMPLE_DATA.products.filter(
        (product) =>
          product.name.toLowerCase().includes(queryLower) ||
          product.description.toLowerCase().includes(queryLower) ||
          product.restaurant.toLowerCase().includes(queryLower)
      );

      return {
        success: true,
        data: {
          products: searchResults,
          restaurants: SAMPLE_DATA.restaurants.filter((r) =>
            r.name.toLowerCase().includes(queryLower)
          ),
          suggestions: [
            "Biryani",
            "Pizza",
            "Burger",
            "Momos",
            "Chinese",
            "South Indian",
          ].filter((suggestion) =>
            suggestion.toLowerCase().includes(queryLower)
          ),
        },
      };
    }
  }

  // User favorites
  async getUserFavorites() {
    if (this.useRealAPI) {
      return await apiRequest(`${API_CONFIG.ENDPOINTS.USER_PROFILE}/favorites`);
    } else {
      const favorites = SAMPLE_DATA.products.filter(
        (product) => product.isFavorite
      );
      return {
        success: true,
        data: favorites,
      };
    }
  }

  async toggleFavorite(productId) {
    if (this.useRealAPI) {
      return await apiRequest(
        `${API_CONFIG.ENDPOINTS.USER_PROFILE}/favorites/${productId}`,
        {
          method: "POST",
        }
      );
    } else {
      const product = SAMPLE_DATA.products.find(
        (p) => p.id.toString() === productId.toString()
      );
      if (product) {
        product.isFavorite = !product.isFavorite;
      }
      return {
        success: true,
        data: { isFavorite: product?.isFavorite || false },
      };
    }
  }
}

// Create singleton instance
const dataService = new DataService();

export default dataService;
export { SAMPLE_DATA };
