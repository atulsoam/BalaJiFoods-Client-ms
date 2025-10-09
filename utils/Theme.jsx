import { Dimensions, Platform } from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Professional Restaurant Brand Colors
const colors = {
  // Primary Brand Colors - Warm, appetizing oranges
  primary: "#FF6B35", // Vibrant Orange - Main brand color
  primaryDark: "#E5541F", // Darker orange for pressed states
  primaryLight: "#FF8F5A", // Lighter orange for backgrounds
  primaryTransparent: "rgba(255, 107, 53, 0.1)", // Transparent primary

  // Secondary Colors - Complementary greens for freshness
  secondary: "#2ECC71", // Fresh Green
  secondaryDark: "#27AE60", // Dark green
  secondaryLight: "#58D68D", // Light green

  // Accent Colors - Gold for premium feel
  accent: "#F39C12", // Golden yellow
  accentDark: "#E67E22", // Darker gold
  accentLight: "#F7DC6F", // Light gold

  // Neutral Grays - Modern and clean
  black: "#2C3E50", // Soft black
  darkGray: "#34495E", // Professional dark gray
  mediumGray: "#7F8C8D", // Medium gray
  lightGray: "#BDC3C7", // Light gray
  extraLightGray: "#ECF0F1", // Extra light gray
  white: "#FFFFFF",

  // Border and Input Colors
  border: "#E8E8E8", // Subtle border
  inputBorder: "#D5DBDB", // Input border
  inputFocus: "#FF6B35", // Focus border color

  // Background Colors
  background: "#FFFFFF",
  backgroundSecondary: "#FAFBFC", // Slightly off-white
  backgroundTertiary: "#F8F9FA", // Card backgrounds
  backgroundDark: "#2C3E50",

  // Text Colors - Better hierarchy
  textPrimary: "#2C3E50", // Main text
  textSecondary: "#5D6D7E", // Secondary text
  textTertiary: "#85929E", // Tertiary text
  textLight: "#BDC3C7", // Light text
  textWhite: "#FFFFFF",
  textMuted: "#95A5A6", // Muted text

  // Status Colors
  success: "#27AE60", // Green for success
  warning: "#F39C12", // Orange for warning
  error: "#E74C3C", // Red for errors
  info: "#3498DB", // Blue for info

  // Food Category Colors
  spicy: "#E74C3C", // Hot red
  vegetarian: "#27AE60", // Fresh green
  nonVeg: "#C0392B", // Deep red
  dessert: "#F39C12", // Sweet orange
  beverages: "#3498DB", // Cool blue
  popular: "#9B59B6", // Purple for popular items

  // Gradient Colors
  gradientPrimary: ["#FF6B35", "#FF8F5A"],
  gradientSecondary: ["#2ECC71", "#58D68D"],
  gradientAccent: ["#F39C12", "#F7DC6F"],
  gradientDark: ["#2C3E50", "#34495E"],

  // Special Effects
  shadow: "rgba(0, 0, 0, 0.1)",
  shadowDark: "rgba(0, 0, 0, 0.2)",
  overlay: "rgba(0, 0, 0, 0.5)",
};

// Modern Typography System
const fonts = {
  // Font Families - Professional and readable
  primary: Platform.select({
    ios: "SF Pro Display", // Apple's modern font
    android: "Roboto", // Google's material design font
    default: "System",
  }),
  secondary: Platform.select({
    ios: "SF Pro Text", // Better for body text
    android: "Roboto",
    default: "System",
  }),
  heading: Platform.select({
    ios: "SF Pro Display", // Bold headings
    android: "Roboto",
    default: "System",
  }),

  // Font Weights - More granular control
  weights: {
    thin: "100",
    light: "300",
    regular: "400",
    medium: "500",
    semiBold: "600",
    bold: "700",
    extraBold: "800",
    black: "900",
  },

  // Font Sizes - Better hierarchy
  sizes: {
    xs: 10, // Tiny text
    sm: 12, // Small text, captions
    base: 14, // Body text
    md: 16, // Default size
    lg: 18, // Large body text
    xl: 20, // Subheadings
    "2xl": 24, // Section headings
    "3xl": 28, // Page titles
    "4xl": 32, // Hero titles
    "5xl": 40, // Large displays
    "6xl": 48, // Extra large displays
  },

  // Line Heights - Improved readability
  lineHeights: {
    none: 1,
    tight: 1.2,
    snug: 1.3,
    normal: 1.4,
    relaxed: 1.6,
    loose: 1.8,
  },
};

// Spacing System - Consistent spacing throughout app
const spacing = {
  xs: 4, // Tiny spacing
  sm: 8, // Small spacing
  md: 12, // Medium spacing
  lg: 16, // Large spacing (base)
  xl: 20, // Extra large spacing
  "2xl": 24, // Section spacing
  "3xl": 32, // Large sections
  "4xl": 40, // Page margins
  "5xl": 48, // Large gaps
  "6xl": 64, // Extra large gaps
};

// Border Radius - Modern, consistent rounded corners
const borderRadius = {
  none: 0,
  xs: 4, // Small buttons, tags
  sm: 6, // Input fields
  md: 8, // Cards, buttons
  lg: 12, // Large cards
  xl: 16, // Hero cards
  "2xl": 20, // Special elements
  "3xl": 24, // Large containers
  full: 999, // Circular elements
};

// Modern Shadow System
const shadows = {
  none: {},
  xs: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  sm: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  xl: {
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
};

// Professional Component Styles
const components = {
  // Modern Button Styles
  button: {
    primary: {
      backgroundColor: colors.primary,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing["2xl"],
      borderRadius: borderRadius.md,
      ...shadows.sm,
    },
    secondary: {
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing["2xl"],
      borderRadius: borderRadius.md,
      ...shadows.xs,
    },
    large: {
      backgroundColor: colors.primary,
      paddingVertical: spacing.xl,
      paddingHorizontal: spacing["3xl"],
      borderRadius: borderRadius.lg,
      ...shadows.md,
    },
  },

  // Input Field Styles
  input: {
    base: {
      borderWidth: 1,
      borderColor: colors.inputBorder,
      borderRadius: borderRadius.sm,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.lg,
      fontSize: fonts.sizes.md,
      backgroundColor: colors.white,
      ...shadows.xs,
    },
    focused: {
      borderColor: colors.inputFocus,
      ...shadows.sm,
    },
  },

  // Card Styles
  card: {
    base: {
      backgroundColor: colors.white,
      borderRadius: borderRadius.md,
      padding: spacing["2xl"],
      ...shadows.sm,
    },
    elevated: {
      backgroundColor: colors.white,
      borderRadius: borderRadius.lg,
      padding: spacing["2xl"],
      ...shadows.md,
    },
  },
};

// Common styles for consistent UI
const commonStyles = {
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  spaceBetween: {
    justifyContent: "space-between",
  },
};

// Screen Dimensions
const layout = {
  screen: {
    width: screenWidth,
    height: screenHeight,
  },
  isSmallDevice: screenWidth < 375,
  isTablet: screenWidth >= 768,

  // Safe areas and spacing
  headerHeight: 60,
  tabBarHeight: 80,
  statusBarHeight: Platform.select({
    ios: 44,
    android: 24,
    default: 24,
  }),
};

// Animation Configurations
const animations = {
  timing: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  easing: {
    ease: "ease",
    easeIn: "ease-in",
    easeOut: "ease-out",
    easeInOut: "ease-in-out",
  },
  spring: {
    tension: 100,
    friction: 8,
  },
};

// Text Styles
const textStyles = {
  // Headings
  h1: {
    fontSize: fonts.sizes["4xl"],
    fontWeight: fonts.weights.bold,
    color: colors.textPrimary,
    lineHeight: fonts.lineHeights.tight,
  },
  h2: {
    fontSize: fonts.sizes["3xl"],
    fontWeight: fonts.weights.bold,
    color: colors.textPrimary,
    lineHeight: fonts.lineHeights.tight,
  },
  h3: {
    fontSize: fonts.sizes["2xl"],
    fontWeight: fonts.weights.semiBold,
    color: colors.textPrimary,
    lineHeight: fonts.lineHeights.normal,
  },
  h4: {
    fontSize: fonts.sizes.xl,
    fontWeight: fonts.weights.semiBold,
    color: colors.textPrimary,
    lineHeight: fonts.lineHeights.normal,
  },

  // Body Text
  body: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.regular,
    color: colors.textPrimary,
    lineHeight: fonts.lineHeights.normal,
  },
  bodySmall: {
    fontSize: fonts.sizes.sm,
    fontWeight: fonts.weights.regular,
    color: colors.textSecondary,
    lineHeight: fonts.lineHeights.normal,
  },

  // Special Text
  caption: {
    fontSize: fonts.sizes.xs,
    fontWeight: fonts.weights.regular,
    color: colors.textLight,
    lineHeight: fonts.lineHeights.normal,
  },
  button: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semiBold,
    textAlign: "center",
  },
  link: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.medium,
    color: colors.primary,
    textDecorationLine: "underline",
  },
};

// Restaurant specific theme
const restaurantTheme = {
  branding: {
    logo: {
      width: 120,
      height: 40,
    },
    tagline: "Authentic Flavors, Modern Experience",
    primaryColor: colors.primary,
    accentColor: colors.secondary,
  },

  menuCategories: {
    appetizers: { color: colors.primary, icon: "🥗" },
    mainCourse: { color: colors.secondary, icon: "🍛" },
    desserts: { color: colors.dessert, icon: "🍰" },
    beverages: { color: colors.beverages, icon: "🥤" },
    specials: { color: colors.gold, icon: "⭐" },
  },

  statusIndicators: {
    available: { color: colors.success, text: "Available" },
    outOfStock: { color: colors.error, text: "Out of Stock" },
    comingSoon: { color: colors.warning, text: "Coming Soon" },
  },
};

// Export the complete theme
const theme = {
  colors,
  fonts,
  spacing,
  borderRadius,
  shadows,
  components,
  layout,
  animations,
  textStyles,
  restaurantTheme,
};

export default theme;

// Export individual modules for convenient imports
export {
  colors,
  fonts,
  spacing,
  borderRadius,
  shadows,
  components,
  layout,
  animations,
  textStyles,
  restaurantTheme,
};
