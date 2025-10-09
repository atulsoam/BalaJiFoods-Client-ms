import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useAuth, useAuthStore } from "../Store/authstore";
import theme from "../utils/Theme";

const MainScreen = () => {
  const router = useRouter();
  // Simplified auth check to debug infinite loop
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  console.log(user);
  
  const isLoading = useAuthStore((state) => state.isLoading);
  const justLoggedIn = useRef(false);

  // Handle authentication state changes with navigation guard
  useEffect(() => {
    if (isAuthenticated) {
      // User just logged in, prevent immediate redirect
      justLoggedIn.current = true;
      // Reset the flag after a delay
      setTimeout(() => {
        justLoggedIn.current = false;
      }, 2000);
    } else if (!isLoading && !isAuthenticated && !justLoggedIn.current) {
      // Only redirect if not authenticated, not loading, and didn't just log in
      const timeoutId = setTimeout(() => {
        router.replace("/(auth)/PhoneInputScreen");
      }, 1000);

      return () => clearTimeout(timeoutId);
    }
  }, [isAuthenticated, isLoading]);

  const navigateToAuth = () => {
    router.push("/(auth)/PhoneInputScreen");
  };

  const handleLogout = async () => {
    const authStore = useAuthStore.getState();
    await authStore.logout();
  };

  // Show loading while checking auth
  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, styles.centerContent]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          {isAuthenticated
            ? `Welcome back, ${user?.firstName || "User"}!`
            : "Welcome to"}
        </Text>
        <Text style={styles.appName}>BalaJi Foods</Text>
        <Text style={styles.subtitle}>
          Authentic Flavors, Modern Experience
        </Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoEmoji}>🍽️</Text>
          <Text style={styles.logoText}>BF</Text>
        </View>

        <Text style={styles.description}>
          Discover delicious food from our restaurant. Order online for pickup
          or delivery.
        </Text>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          {isAuthenticated ? (
            <>
              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                onPress={() => {
                  // Navigate to main app/menu
                  console.log("Navigate to main app");
                }}
              >
                <Text style={[styles.buttonText, styles.primaryButtonText]}>
                  Browse Menu
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={handleLogout}
              >
                <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                  Logout
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                onPress={navigateToAuth}
              >
                <Text style={[styles.buttonText, styles.primaryButtonText]}>
                  Get Started
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => {
                  // Navigate to menu or browse without login
                  console.log("Browse menu");
                }}
              >
                <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                  Browse Menu
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Experience the best flavors in town
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    alignItems: "center",
    paddingTop: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
  },
  welcomeText: {
    fontSize: theme.fonts.sizes.lg,
    color: theme.colors.textSecondary,
    fontWeight: theme.fonts.weights.regular,
  },
  appName: {
    fontSize: theme.fonts.sizes["4xl"],
    color: theme.colors.primary,
    fontWeight: theme.fonts.weights.bold,
    marginVertical: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fonts.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: "center",
    fontWeight: theme.fonts.weights.medium,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  logoContainer: {
    width: 100,
    height: 100,
    backgroundColor: theme.colors.primaryLight,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing.xl,
    ...theme.shadows.medium,
  },
  logoEmoji: {
    fontSize: 32,
    marginBottom: -4,
  },
  logoText: {
    fontSize: theme.fonts.sizes.lg,
    fontWeight: theme.fonts.weights.bold,
    color: theme.colors.white,
  },
  description: {
    fontSize: theme.fonts.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: theme.fonts.lineHeights.relaxed,
    marginBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
  },
  buttonContainer: {
    width: "100%",
    gap: theme.spacing.md,
  },
  button: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.borderRadius.md,
    alignItems: "center",
    ...theme.shadows.small,
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
  },
  secondaryButton: {
    backgroundColor: theme.colors.transparent,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  buttonText: {
    fontSize: theme.fonts.sizes.base,
    fontWeight: theme.fonts.weights.semiBold,
  },
  primaryButtonText: {
    color: theme.colors.white,
  },
  secondaryButtonText: {
    color: theme.colors.primary,
  },
  footer: {
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
    alignItems: "center",
  },
  footerText: {
    fontSize: theme.fonts.sizes.sm,
    color: theme.colors.textLight,
    textAlign: "center",
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: theme.fonts.sizes.base,
    color: theme.colors.textSecondary,
  },
});

export default MainScreen;
