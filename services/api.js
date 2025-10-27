// API Configuration
import { APIBASEURL } from "../utils/config";

const API_CONFIG = {
  BASE_URL: process.env.EXPO_PUBLIC_API_URL || APIBASEURL,
  ENDPOINTS: {
    CATEGORIES: "/categories",
    PRODUCTS: "/products",
    RESTAURANTS: "/restaurants",
    USER_PROFILE: "/user/profile",
    ORDERS: "/orders",
    SEARCH: "/search",
    AUTH: "/auth",
  },
  TIMEOUT: 10000,
};

// API Request Helper
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;

  console.log(`🌐 API Request: ${url}`);

  const defaultOptions = {
    timeout: API_CONFIG.TIMEOUT,
    headers: {
      "Content-Type": "application/json",
      // Add auth token if available
      ...(options.token && { Authorization: `Bearer ${options.token}` }),
      ...options.headers,
    },
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      defaultOptions.timeout
    );

    const response = await fetch(url, {
      ...defaultOptions,
      ...options,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log(`📡 API Response Status: ${response.status} for ${endpoint}`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log(`✅ API Success for ${endpoint}:`, data);
    return { success: true, data: data.data || data };
  } catch (error) {
    console.error(`❌ API Request failed for ${endpoint}:`, error);
    return { success: false, error: error.message };
  }
};

export { API_CONFIG, apiRequest };
