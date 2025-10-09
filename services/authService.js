// API configuration

import { APIBASEURL } from "../utils/config";

const API_BASE_URL = APIBASEURL; // Change this to your backend URL

// API service functions for authentication
class AuthService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Helper method to make API calls
  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    console.log("Making API request to:", url);
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      return {
        success: true,
        data: data.data,
        message: data.message,
        ...data,
      };
    } catch (error) {
      console.error("API Request Error:", error);
      return {
        success: false,
        message: error.message || "Network error occurred",
        error: error.name || "NETWORK_ERROR",
      };
    }
  }

  // Check if phone number is registered and send OTP
  async checkPhoneAndSendOTP(phone) {
    console.log("Checking phone and sending OTP...", phone);
    return this.makeRequest("/auth/check-phone", {
      method: "POST",
      body: JSON.stringify({ phone }),
    });
  }

  // Register new user with OTP verification
  async register(registrationData) {
    const { firstName, lastName, email, phone, otp, dateOfBirth, gender } =
      registrationData;

    return this.makeRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        phone,
        otp,
        dateOfBirth,
        gender,
      }),
    });
  }

  // Login existing user with phone and OTP
  async login(phone, otp) {
    return this.makeRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ phone, otp }),
    });
  }

  // Refresh access token
  async refreshToken(refreshToken) {
    return this.makeRequest("/auth/refresh-token", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  }

  // Logout user
  async logout(accessToken) {
    return this.makeRequest("/auth/logout", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  // Logout from all devices
  async logoutAll(accessToken) {
    return this.makeRequest("/auth/logout-all", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  // Get user profile
  async getProfile(accessToken) {
    return this.makeRequest("/auth/profile", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }
}

// Create and export singleton instance
const authService = new AuthService();

export default authService;

// Export individual methods for convenience
export const {
  checkPhoneAndSendOTP,
  register,
  login,
  refreshToken,
  logout,
  logoutAll,
  getProfile,
} = authService;
