import React, { useEffect, useRef } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useRouter, useSegments } from "expo-router";
import { useAuth } from "../Store/authstore";
import theme from "../utils/Theme";

const AuthWrapper = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const hasCheckedRef = useRef(false);

  useEffect(() => {
    // Only run auth check once per session
    if (isLoading || hasCheckedRef.current) return;

    const inAuthGroup = segments[0] === "(auth)";

    // Mark as checked to prevent future runs
    hasCheckedRef.current = true;

    // Use setTimeout to avoid blocking the render cycle
    setTimeout(() => {
      if (!isAuthenticated && !inAuthGroup) {
        router.replace("/(auth)/PhoneInputScreen");
      } else if (isAuthenticated && inAuthGroup) {
        router.replace("/");
      }
    }, 100);
  }, [isAuthenticated, isLoading]);

  // Show loading screen while checking auth
  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: theme.colors.white,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text
          style={{
            marginTop: 16,
            fontSize: 16,
            color: theme.colors.textSecondary,
          }}
        >
          Loading...
        </Text>
      </View>
    );
  }

  return <>{children}</>;
};
export default AuthWrapper;
