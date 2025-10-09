import React, { createContext, useContext, useReducer, useEffect } from "react";
import { authStorage } from "../services/authService";

// Authentication action types
const AUTH_ACTIONS = {
  SET_LOADING: "SET_LOADING",
  SET_AUTHENTICATED: "SET_AUTHENTICATED",
  SET_USER: "SET_USER",
  SET_TOKENS: "SET_TOKENS",
  CLEAR_AUTH: "CLEAR_AUTH",
  SET_ERROR: "SET_ERROR",
  CLEAR_ERROR: "CLEAR_ERROR",
};

// Initial authentication state
const initialState = {
  isLoading: true,
  isAuthenticated: false,
  user: null,
  tokens: null,
  error: null,
};

// Authentication reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case AUTH_ACTIONS.SET_AUTHENTICATED:
      return {
        ...state,
        isAuthenticated: action.payload,
        isLoading: false,
      };

    case AUTH_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
      };

    case AUTH_ACTIONS.SET_TOKENS:
      return {
        ...state,
        tokens: action.payload,
      };

    case AUTH_ACTIONS.CLEAR_AUTH:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        tokens: null,
        error: null,
        isLoading: false,
      };

    case AUTH_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
};

// Create authentication context
const AuthContext = createContext();

// Authentication Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize authentication state on app start
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      const storedTokens = await authStorage.getTokens();
      const storedUser = await authStorage.getUser();

      if (storedTokens && storedUser) {
        // Validate tokens by checking with server
        // For demo purposes, we'll assume they're valid
        dispatch({ type: AUTH_ACTIONS.SET_TOKENS, payload: storedTokens });
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: storedUser });
        dispatch({ type: AUTH_ACTIONS.SET_AUTHENTICATED, payload: true });

        console.log("🔄 Authentication restored from storage");
      } else {
        dispatch({ type: AUTH_ACTIONS.SET_AUTHENTICATED, payload: false });
      }
    } catch (error) {
      console.error("Authentication initialization error:", error);
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: "Failed to initialize authentication",
      });
    } finally {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // Login function
  const login = async (userData, tokens) => {
    try {
      // Store tokens and user data
      await authStorage.setTokens(tokens);
      await authStorage.setUser(userData);

      // Update state
      dispatch({ type: AUTH_ACTIONS.SET_TOKENS, payload: tokens });
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: userData });
      dispatch({ type: AUTH_ACTIONS.SET_AUTHENTICATED, payload: true });

      console.log("✅ User logged in successfully");
      return { success: true };
    } catch (error) {
      console.error("Login error:", error);
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: "Login failed" });
      return { success: false, error: error.message };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Clear storage
      await authStorage.removeTokens();
      await authStorage.removeUser();

      // Clear state
      dispatch({ type: AUTH_ACTIONS.CLEAR_AUTH });

      console.log("✅ User logged out successfully");
      return { success: true };
    } catch (error) {
      console.error("Logout error:", error);
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: "Logout failed" });
      return { success: false, error: error.message };
    }
  };

  // Update user function
  const updateUser = async (updatedUserData) => {
    try {
      await authStorage.setUser(updatedUserData);
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: updatedUserData });

      console.log("✅ User data updated successfully");
      return { success: true };
    } catch (error) {
      console.error("Update user error:", error);
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: "Failed to update user data",
      });
      return { success: false, error: error.message };
    }
  };

  // Update tokens function
  const updateTokens = async (newTokens) => {
    try {
      await authStorage.setTokens(newTokens);
      dispatch({ type: AUTH_ACTIONS.SET_TOKENS, payload: newTokens });

      console.log("✅ Tokens updated successfully");
      return { success: true };
    } catch (error) {
      console.error("Update tokens error:", error);
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: "Failed to update tokens",
      });
      return { success: false, error: error.message };
    }
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Check if user has specific permission
  const hasPermission = (permission) => {
    if (!state.user) return false;

    // Implement permission checking logic based on user role/permissions
    const userPermissions = state.user.permissions || [];
    return userPermissions.includes(permission);
  };

  // Check if user has specific role
  const hasRole = (role) => {
    if (!state.user) return false;

    return state.user.role === role;
  };

  // Get user's display name
  const getDisplayName = () => {
    if (!state.user) return "Guest";

    const { firstName, lastName, email } = state.user;

    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    } else if (firstName) {
      return firstName;
    } else if (email) {
      return email.split("@")[0];
    } else {
      return "User";
    }
  };

  // Get user's initials for avatar
  const getUserInitials = () => {
    if (!state.user) return "G";

    const { firstName, lastName, email } = state.user;

    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    } else if (firstName) {
      return firstName[0].toUpperCase();
    } else if (email) {
      return email[0].toUpperCase();
    } else {
      return "U";
    }
  };

  // Context value
  const value = {
    // State
    ...state,

    // Actions
    login,
    logout,
    updateUser,
    updateTokens,
    clearError,

    // Utilities
    hasPermission,
    hasRole,
    getDisplayName,
    getUserInitials,

    // Loading states
    isInitializing: state.isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use authentication context
export const useAuthContext = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }

  return context;
};

// Higher-order component for protected routes
export const withAuth = (Component) => {
  return (props) => {
    const { isAuthenticated, isLoading } = useAuthContext();

    if (isLoading) {
      // Show loading screen while checking authentication
      return (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text>Loading...</Text>
        </View>
      );
    }

    if (!isAuthenticated) {
      // Redirect to login screen
      // In a real app, you would use navigation here
      console.log("User not authenticated, should redirect to login");
      return null;
    }

    return <Component {...props} />;
  };
};

// Component to check authentication status
export const AuthGuard = ({
  children,
  fallback = null,
  requireAuth = true,
}) => {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return (
      fallback || (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text>Checking authentication...</Text>
        </View>
      )
    );
  }

  if (requireAuth && !isAuthenticated) {
    return fallback;
  }

  if (!requireAuth && isAuthenticated) {
    return fallback;
  }

  return children;
};

export default AuthContext;
