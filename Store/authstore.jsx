import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { shallow } from "zustand/shallow";

// Create the auth store with Zustand
const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      isAuthenticated: false,
      isLoading: true, // Start with loading true until rehydration completes
      accessToken: null,
      refreshToken: null,
      user: null,
      error: null,

      // Initialize store - call this to ensure loading is false
      initialize: () => {
        set({ isLoading: false });
      },

      // Actions
      login: async (accessToken, refreshToken, userData) => {
        set({ isLoading: true, error: null });

        try {
          set({
            isAuthenticated: true,
            accessToken,
            refreshToken,
            user: userData,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
        }
      },

      logout: async () => {
        set({ isLoading: true });

        try {
          // Clear all auth data
          set({
            isAuthenticated: false,
            accessToken: null,
            refreshToken: null,
            user: null,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          // Force logout even if there's an error
          set({
            isAuthenticated: false,
            accessToken: null,
            refreshToken: null,
            user: null,
            isLoading: false,
            error: error.message,
          });
        }
      },

      updateTokens: (accessToken, refreshToken) => {
        set({
          accessToken,
          refreshToken,
        });
      },

      updateUser: (userData) => {
        set({
          user: userData,
        });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setError: (error) => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },

      // Utility functions
      isTokenValid: () => {
        const { accessToken } = get();
        if (!accessToken) return false;

        try {
          // You can add JWT token validation logic here
          // For now, just check if token exists
          return true;
        } catch (error) {
          return false;
        }
      },

      getAuthHeader: () => {
        const { accessToken } = get();
        return accessToken ? `Bearer ${accessToken}` : null;
      },

      // Check if user has specific role/permission
      hasRole: (role) => {
        const { user } = get();
        return user?.roles?.includes(role) || false;
      },

      // Get user profile data
      getUserProfile: () => {
        const { user } = get();
        return user || null;
      },
    }),
    {
      name: "auth-storage", // Storage key name
      storage: createJSONStorage(() => AsyncStorage),

      // Only persist these specific fields
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),

      // Optional: Handle rehydration
      onRehydrateStorage: () => () => {
        // Simple rehydration - just ensure loading is false
        return { isLoading: false };
      },
    }
  )
);

export default useAuthStore;

// Export the store for direct access
export { useAuthStore };

// Initialize the store after creation
setTimeout(() => {
  useAuthStore.getState().initialize();
}, 100);

// Export specific selectors for optimized re-renders
export const useAuth = () =>
  useAuthStore(
    (state) => ({
      isAuthenticated: state.isAuthenticated,
      isLoading: state.isLoading,
      user: state.user,
      error: state.error,
    }),
    shallow
  );

// Use shallow comparison for actions to prevent re-renders
export const useAuthActions = () => {
  return useAuthStore((state) => ({
    login: state.login,
    logout: state.logout,
    updateTokens: state.updateTokens,
    updateUser: state.updateUser,
    clearError: state.clearError,
    setLoading: state.setLoading,
  }));
};

export const useTokens = () =>
  useAuthStore((state) => ({
    accessToken: state.accessToken,
    refreshToken: state.refreshToken,
    isTokenValid: state.isTokenValid,
    getAuthHeader: state.getAuthHeader,
  }));

export const useUserProfile = () =>
  useAuthStore((state) => ({
    user: state.user,
    getUserProfile: state.getUserProfile,
    hasRole: state.hasRole,
  }));

// Additional utility hooks for the OTP authentication flow
export const useAuthUtils = () =>
  useAuthStore((state) => ({
    getAuthHeader: state.getAuthHeader,
    isTokenValid: state.isTokenValid,
    setError: state.setError,
    setLoading: state.setLoading,
  }));

// Hook to get user's basic info
export const useUserInfo = () =>
  useAuthStore((state) => ({
    name: state.user ? `${state.user.firstName} ${state.user.lastName}` : null,
    email: state.user?.email,
    phone: state.user?.phone,
    isPhoneVerified: state.user?.isPhoneVerified,
    isEmailVerified: state.user?.isEmailVerified,
  }));
