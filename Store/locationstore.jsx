import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";

// Create the location store with Zustand
const useLocationStore = create(
  persist(
    (set, get) => ({
      // State
      currentLocation: null,
      currentAddress: "Getting location...",
      savedAddresses: [],
      locationPermission: null,
      isLocationEnabled: false,
      isLoading: false,
      error: null,

      // Actions
      requestLocationPermission: async () => {
        set({ isLoading: true, error: null });

        try {
          const { status } = await Location.requestForegroundPermissionsAsync();

          set({ locationPermission: status });

          if (status === "granted") {
            set({ isLocationEnabled: true });
            await get().getCurrentLocation();
          } else {
            set({
              isLocationEnabled: false,
              currentAddress: "Location access denied",
              error: "Location permission denied",
            });
          }
        } catch (error) {
          console.error("Error requesting location permission:", error);
          set({
            error: error.message,
            currentAddress: "Unable to access location",
            isLoading: false,
          });
        } finally {
          set({ isLoading: false });
        }
      },

      getCurrentLocation: async () => {
        const { locationPermission } = get();

        if (locationPermission !== "granted") {
          set({ error: "Location permission not granted" });
          return null;
        }

        set({ isLoading: true, error: null });

        try {
          // Get current position
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
            timeout: 15000,
          });

          set({ currentLocation: location });

          // Get address from coordinates
          const addressResponse = await Location.reverseGeocodeAsync({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });

          if (addressResponse && addressResponse.length > 0) {
            const address = addressResponse[0];
            const formattedAddress = get().formatAddress(address);
            set({ currentAddress: formattedAddress });
            return { location, address: formattedAddress };
          } else {
            set({ currentAddress: "Current Location" });
            return { location, address: "Current Location" };
          }
        } catch (error) {
          console.error("Error getting location:", error);
          set({
            error: error.message,
            currentAddress: "Unable to get location",
          });
          return null;
        } finally {
          set({ isLoading: false });
        }
      },

      formatAddress: (address) => {
        const parts = [];

        if (address.name && address.name !== address.street) {
          parts.push(address.name);
        }

        if (address.street) {
          parts.push(address.street);
        }

        if (address.district || address.subregion) {
          parts.push(address.district || address.subregion);
        }

        if (address.city) {
          parts.push(address.city);
        }

        const formattedAddress = parts.filter(Boolean).join(", ");
        return formattedAddress || "Current Location";
      },

      addSavedAddress: (address) => {
        const { savedAddresses } = get();
        const newAddress = {
          id: Date.now().toString(),
          ...address,
          createdAt: new Date().toISOString(),
        };

        set({
          savedAddresses: [newAddress, ...savedAddresses].slice(0, 10), // Keep only 10 recent addresses
        });
      },

      removeSavedAddress: (addressId) => {
        const { savedAddresses } = get();
        set({
          savedAddresses: savedAddresses.filter(
            (addr) => addr.id !== addressId
          ),
        });
      },

      updateCurrentAddress: (address) => {
        // Ensure address is always a string
        const addressString =
          typeof address === "string"
            ? address
            : address?.formattedAddress ||
              address?.fullAddress ||
              "Current Location";
        set({ currentAddress: addressString });
      },

      setLocationEnabled: (enabled) => {
        set({ isLocationEnabled: enabled });
      },

      // Getters
      getShortAddress: () => {
        const { currentAddress } = get();
        if (!currentAddress || currentAddress.length <= 25) {
          return currentAddress;
        }

        const parts = currentAddress.split(", ");
        if (parts.length >= 2) {
          return `${parts[0]}, ${parts[1]}`;
        }

        return currentAddress.substring(0, 25) + "...";
      },

      hasLocationPermission: () => {
        const { locationPermission } = get();
        return locationPermission === "granted";
      },

      // Error handling
      setError: (error) => {
        set({ error, isLoading: false });
      },

      clearError: () => {
        set({ error: null });
      },

      // Loading state
      setLoading: (isLoading) => {
        set({ isLoading });
      },

      // Reset location data
      resetLocation: () => {
        set({
          currentLocation: null,
          currentAddress: "Getting location...",
          locationPermission: null,
          isLocationEnabled: false,
          error: null,
        });
      },
    }),
    {
      name: "location-storage",
      storage: createJSONStorage(() => AsyncStorage),
      // Don't persist sensitive location data, only addresses and preferences
      partialize: (state) => ({
        savedAddresses: state.savedAddresses,
        currentAddress: state.currentAddress,
        locationPermission: state.locationPermission,
        isLocationEnabled: state.isLocationEnabled,
      }),
    }
  )
);

export { useLocationStore };
