import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
  ScrollView,
  Dimensions,
  TextInput,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useLocationStore } from "../../Store/locationstore";
import InteractiveMapView from "../InteractiveMapView";
import ModernAddressForm from "../ModernAddressForm";
import theme from "../../utils/Theme";

const { width } = Dimensions.get("window");

const ModernHeader = ({
  style,
  onNotificationPress = () => {},
  onProfilePress = () => {},
  notificationCount = 0,
  searchQuery = "",
  onSearchChange = () => {},
}) => {
  const {
    currentAddress,
    savedAddresses,
    getCurrentLocation,
    updateCurrentAddress,
    requestLocationPermission,
    removeSavedAddress,
    hasLocationPermission,
  } = useLocationStore();

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [selectedCoordinates, setSelectedCoordinates] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Demo carousel data - replace with your actual food promotions
  const carouselData = [
    {
      id: 1,
      image: require("../../assets/splash-icon.png"),
      title: "Special Offer",
      subtitle: "Get 50% off on your first order",
    },
    {
      id: 2,
      image: require("../../assets/icon.png"),
      title: "Fresh Ingredients",
      subtitle: "Farm to table freshness guaranteed",
    },
    {
      id: 3,
      image: require("../../assets/adaptive-icon.png"),
      title: "Fast Delivery",
      subtitle: "30 minutes or it's free",
    },
  ];

  // Auto-running carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === carouselData.length - 1 ? 0 : prevIndex + 1
      );
    }, 3000); // Change image every 3 seconds

    return () => clearInterval(timer);
  }, []);

  const getShortAddress = () => {
    if (!currentAddress || typeof currentAddress !== "string")
      return "Location";
    const parts = currentAddress.split(",");
    return parts[0]?.trim() || currentAddress;
  };

  const getAddressType = () => {
    // Ensure we're comparing strings
    const currentAddressString =
      typeof currentAddress === "string"
        ? currentAddress
        : currentAddress?.formattedAddress || currentAddress?.fullAddress || "";

    const currentSaved = savedAddresses.find(
      (addr) => addr.formattedAddress === currentAddressString
    );
    return currentSaved ? currentSaved.type : "current";
  };

  const getDisplayName = () => {
    const addressType = getAddressType();
    switch (addressType) {
      case "home":
        return "Home";
      case "work":
        return "Work";
      case "other":
        return "Other";
      default:
        return "Current Location";
    }
  };

  const getLocationIcon = () => {
    const addressType = getAddressType();
    switch (addressType) {
      case "home":
        return "home";
      case "work":
        return "briefcase";
      case "other":
        return "location";
      default:
        return "location-outline";
    }
  };

  const getFullAddress = () => {
    // For saved addresses, get the full formatted address
    const currentAddressString =
      typeof currentAddress === "string"
        ? currentAddress
        : currentAddress?.formattedAddress || currentAddress?.fullAddress || "";

    const currentSaved = savedAddresses.find(
      (addr) => addr.formattedAddress === currentAddressString
    );

    if (currentSaved) {
      // If it's a saved address, construct full address from components
      const parts = [];
      if (currentSaved.houseNumber) parts.push(currentSaved.houseNumber);
      if (currentSaved.streetAddress) parts.push(currentSaved.streetAddress);
      if (currentSaved.landmark) parts.push(currentSaved.landmark);
      if (currentSaved.city) parts.push(currentSaved.city);

      return parts.join(", ") || currentAddressString;
    }

    // For current location, return the address string
    return currentAddressString || "Select delivery location";
  };

  const handleLocationPress = () => {
    if (!hasLocationPermission()) {
      Alert.alert(
        "Location Permission Required",
        "Please enable location permission to access this feature.",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Enable",
            onPress: requestLocationPermission,
          },
        ]
      );
    } else {
      setShowAddressModal(true);
    }
  };

  const handleUseCurrentLocation = async () => {
    setShowAddressModal(false);
    await getCurrentLocation();
  };

  const handleSelectSavedAddress = (address) => {
    updateCurrentAddress(address.formattedAddress);
    setShowAddressModal(false);
  };

  const handleAddNewAddress = () => {
    setShowAddressModal(false);
    setShowMapModal(true);
  };

  const handleMapLocationSelect = (coordinates) => {
    setSelectedCoordinates(coordinates);
    setShowMapModal(false);
    setShowAddressForm(true);
  };

  const handleAddressFormSave = (addressData) => {
    setShowAddressForm(false);
    setSelectedCoordinates(null);
    setShowAddressModal(true);
  };

  const handleAddressFormCancel = () => {
    setShowAddressForm(false);
    setSelectedCoordinates(null);
    setShowAddressModal(true);
  };

  const handleDeleteAddress = (addressId, addressName) => {
    Alert.alert(
      "Delete Address",
      `Are you sure you want to delete "${addressName}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            removeSavedAddress(addressId);
            Alert.alert(
              "Address Deleted",
              "The address has been removed from your saved addresses."
            );
          },
        },
      ]
    );
  };

  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="rgba(255, 107, 53, 0.1)"
        translucent
      />

      {/* Main Header Container */}
      <LinearGradient
        colors={["rgba(255, 255, 255, 0.95)", "rgba(255, 255, 255, 0.98)"]}
        style={[styles.headerContainer, style]}
      >
        {/* Status Bar Spacer */}
        <View style={styles.statusBarSpacer} />

        {/* Top Row - Location and Actions */}
        <View style={styles.topRow}>
          {/* Left Section - Location Display */}
          <TouchableOpacity
            style={styles.locationSection}
            onPress={handleLocationPress}
            activeOpacity={0.8}
          >
            <View style={styles.locationInfo}>
              <View style={styles.locationRow}>
                <View style={styles.locationIconWrapper}>
                  <Ionicons
                    name={getLocationIcon()}
                    size={18}
                    color={theme.colors.primary}
                  />
                </View>
                <View style={styles.locationTextContainer}>
                  <Text style={styles.locationName}>{getDisplayName()}</Text>
                  <Text
                    style={styles.locationAddress}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {getFullAddress()}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-down"
                  size={16}
                  color={theme.colors.textSecondary}
                />
              </View>
            </View>
          </TouchableOpacity>

          {/* Right Section - Notification and Profile */}
          <View style={styles.actionsSection}>
            {/* Notification Button */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={onNotificationPress}
              activeOpacity={0.8}
            >
              <View style={styles.actionButtonWrapper}>
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color={theme.colors.textPrimary}
                />
                {notificationCount > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.badgeText}>
                      {notificationCount > 99 ? "99+" : notificationCount}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>

            {/* Profile Button */}
            <TouchableOpacity
              style={styles.profileButton}
              onPress={onProfilePress}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[theme.colors.primary, "#FF8F5A"]}
                style={styles.profileGradient}
              >
                <Ionicons name="person" size={18} color={theme.colors.white} />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons
              name="search"
              size={20}
              color="#8E8E93"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="What are you craving today?"
              placeholderTextColor="#8E8E93"
              value={searchQuery}
              onChangeText={onSearchChange}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => onSearchChange("")}
                style={styles.clearButton}
              >
                <Ionicons name="close-circle" size={20} color="#8E8E93" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Carousel Section */}
        <View style={styles.carouselSection}>
          <View style={styles.carouselContainer}>
            <Image
              source={carouselData[currentImageIndex].image}
              style={styles.carouselImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.7)"]}
              style={styles.carouselOverlay}
            >
              <View style={styles.carouselContent}>
                <Text style={styles.carouselTitle}>
                  {carouselData[currentImageIndex].title}
                </Text>
                <Text style={styles.carouselSubtitle}>
                  {carouselData[currentImageIndex].subtitle}
                </Text>
              </View>

              <View style={styles.carouselIndicators}>
                {carouselData.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.indicator,
                      index === currentImageIndex && styles.activeIndicator,
                    ]}
                  />
                ))}
              </View>
            </LinearGradient>
          </View>
        </View>
      </LinearGradient>

      {/* Address Selection Modal */}
      <Modal
        visible={showAddressModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddressModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Delivery Location</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowAddressModal(false)}
              >
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.addressList}>
              {/* Current Location Option */}
              <TouchableOpacity
                style={styles.addressItem}
                onPress={handleUseCurrentLocation}
              >
                <View style={styles.addressIconContainer}>
                  <Ionicons
                    name="locate"
                    size={24}
                    color={theme.colors.primary}
                  />
                </View>
                <View style={styles.addressDetails}>
                  <Text style={styles.addressTitle}>Use Current Location</Text>
                  <Text style={styles.addressSubtitle}>
                    {typeof currentAddress === "string"
                      ? currentAddress
                      : "Detect automatically"}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={theme.colors.textSecondary}
                />
              </TouchableOpacity>

              {/* Saved Addresses */}
              {savedAddresses.map((address) => (
                <View key={address.id} style={styles.addressItemContainer}>
                  <TouchableOpacity
                    style={styles.addressItem}
                    onPress={() => handleSelectSavedAddress(address)}
                  >
                    <View style={styles.addressIconContainer}>
                      <Ionicons
                        name={
                          address.type === "home"
                            ? "home"
                            : address.type === "work"
                            ? "briefcase"
                            : "location"
                        }
                        size={24}
                        color={theme.colors.primary}
                      />
                    </View>
                    <View style={styles.addressDetails}>
                      <Text style={styles.addressTitle}>
                        {address.type.charAt(0).toUpperCase() +
                          address.type.slice(1)}
                      </Text>
                      <Text style={styles.addressSubtitle} numberOfLines={2}>
                        {address.formattedAddress}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={theme.colors.textSecondary}
                    />
                  </TouchableOpacity>

                  {/* Delete Button */}
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() =>
                      handleDeleteAddress(
                        address.id,
                        address.type.charAt(0).toUpperCase() +
                          address.type.slice(1)
                      )
                    }
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={theme.colors.error}
                    />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Add New Address Button */}
              <TouchableOpacity
                style={styles.addAddressButton}
                onPress={handleAddNewAddress}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={24}
                  color={theme.colors.primary}
                />
                <Text style={styles.addAddressText}>Add New Address</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Map Selection Modal */}
      <Modal
        visible={showMapModal}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <InteractiveMapView
          onLocationSelect={handleMapLocationSelect}
          onClose={() => {
            setShowMapModal(false);
            setShowAddressModal(true);
          }}
        />
      </Modal>

      {/* Address Form Modal */}
      <Modal
        visible={showAddressForm}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <ModernAddressForm
          initialCoordinates={selectedCoordinates}
          onSave={handleAddressFormSave}
          onCancel={handleAddressFormCancel}
        />
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingTop: 8,
    paddingHorizontal: 20,
    paddingBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  statusBarSpacer: {
    height: StatusBar.currentHeight || 44,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#2C3E50",
    fontWeight: "400",
  },
  clearButton: {
    padding: 4,
  },
  locationSection: {
    flex: 1,
    marginRight: 20,
  },
  locationInfo: {
    flex: 1,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "rgba(255, 107, 53, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  locationTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  locationName: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  locationAddress: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
  actionsSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    padding: 4,
    position: "relative",
  },
  actionButtonWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  notificationBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: theme.colors.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  badgeText: {
    color: "white",
    fontSize: 11,
    fontWeight: "700",
  },
  profileButton: {
    borderRadius: 12,
    overflow: "hidden",
    marginLeft: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  profileGradient: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  carouselSection: {
    marginBottom: 8,
  },
  carouselContainer: {
    height: 120,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  carouselImage: {
    width: "100%",
    height: "100%",
  },
  carouselOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "100%",
    justifyContent: "space-between",
    padding: 16,
  },
  carouselContent: {
    flex: 1,
    justifyContent: "center",
  },
  carouselTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.white,
    marginBottom: 4,
  },
  carouselSubtitle: {
    fontSize: 14,
    color: theme.colors.white,
    opacity: 0.9,
  },
  carouselIndicators: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.4)",
    marginHorizontal: 4,
  },
  activeIndicator: {
    backgroundColor: theme.colors.white,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: theme.colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.colors.textPrimary,
  },
  closeButton: {
    padding: 4,
  },
  addressList: {
    padding: 20,
  },
  addressItemContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  addressItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    padding: 16,
    backgroundColor: theme.colors.background,
    borderRadius: 12,
  },
  addressIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  addressDetails: {
    flex: 1,
  },
  addressTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  addressSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
  addAddressButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderStyle: "dashed",
    borderRadius: 12,
    marginTop: 16,
  },
  addAddressText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.primary,
    marginLeft: 8,
  },
});

export default ModernHeader;
