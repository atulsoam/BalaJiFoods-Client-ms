// Debug helper for testing the auth flow
// Add this to any screen to check auth state

import { useAuth } from "../Store/authstore";

export const AuthDebug = () => {
  const { isAuthenticated, isLoading, user, accessToken, error } = useAuth();

  console.log("🔍 Auth Debug:", {
    isAuthenticated,
    isLoading,
    hasUser: !!user,
    hasToken: !!accessToken,
    error,
    userEmail: user?.email,
  });

  return null;
};

// Usage: Add <AuthDebug /> to any screen to log auth state
