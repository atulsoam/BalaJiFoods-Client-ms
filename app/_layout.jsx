import React, { useState, useEffect } from "react";
import { View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Font from "expo-font";
import * as SplashScreen from "expo-splash-screen";

// Import our components and theme
import SplashScreenComponent from "../Components/SimpleSplashScreen";
import AuthWrapper from "../Components/AuthWrapper";
import FloatingCartSection from "../Components/FloatingCartSection";
import FloatingOrderSection from "../Components/FloatingOrderSection";
import theme from "../utils/Theme";

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [appIsReady, setAppIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    async function prepare() {
      try {
        // Pre-load fonts, make any API calls you need to do here
        // await Font.loadAsync({
        //   'CustomFont': require('../assets/fonts/CustomFont.ttf'),
        // });

        // Simulate some loading time for demonstration
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Artificially delay for demo purposes
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (e) {
        console.warn(e);
      } finally {
        // Tell the application to render
        setAppIsReady(true);
      }
    }

    prepare();
  }, []);

  const onLayoutRootView = React.useCallback(async () => {
    if (appIsReady) {
      // This tells the splash screen to hide immediately
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  // Show our custom splash screen
  if (!appIsReady || showSplash) {
    return <SplashScreenComponent onAnimationComplete={handleSplashComplete} />;
  }

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.white,
            },
            headerTintColor: theme.colors.textPrimary,
            headerTitleStyle: {
              fontWeight: theme.fonts.weights.semiBold,
              fontSize: theme.fonts.sizes.lg,
            },
            headerShadowVisible: true,
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              headerShown: false, // Hide header for main screen
            }}
          />
          <Stack.Screen
            name="(auth)"
            options={{
              headerShown: false, // Hide header for auth screens
            }}
          />
          <Stack.Screen
            name="(profile)"
            options={{
              headerShown: false, // Hide header for auth screens
            }}
          />
          <Stack.Screen
            name="(category)"
            options={{
              headerShown: false, // Hide header for auth screens
            }}
          />
          <Stack.Screen
            name="(cart)"
            options={{
              headerShown: false, // Hide header for cart screens
            }}
          />
          <Stack.Screen
            name="(order)"
            options={{
              headerShown: false, // Hide header for order screens
            }}
          />
        </Stack>

        {/* Floating Sections - Show cart OR order, not both */}
        <FloatingOrderSection />
        <FloatingCartSection />
      </View>
    </SafeAreaProvider>
  );
}
