import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  Animated,
  StatusBar,
} from "react-native";
import MapView, { Marker, Polygon, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useLocationStore } from "../Store/locationstore";
import theme from "../utils/Theme";

const { width, height } = Dimensions.get("window");

// Custom map style for a more modern look
const mapStyle = [
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [
      {
        color: "#e9e9e9",
      },
      {
        lightness: 17,
      },
    ],
  },
  {
    featureType: "landscape",
    elementType: "geometry",
    stylers: [
      {
        color: "#f5f5f5",
      },
      {
        lightness: 20,
      },
    ],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.fill",
    stylers: [
      {
        color: "#ffffff",
      },
      {
        lightness: 17,
      },
    ],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [
      {
        color: "#ffffff",
      },
      {
        lightness: 29,
      },
      {
        weight: 0.2,
      },
    ],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry",
    stylers: [
      {
        color: "#ffffff",
      },
      {
        lightness: 18,
      },
    ],
  },
  {
    featureType: "road.local",
    elementType: "geometry",
    stylers: [
      {
        color: "#ffffff",
      },
      {
        lightness: 16,
      },
    ],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [
      {
        color: "#f5f5f5",
      },
      {
        lightness: 21,
      },
    ],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [
      {
        color: "#dedede",
      },
      {
        lightness: 21,
      },
    ],
  },
  {
    elementType: "labels.text.stroke",
    stylers: [
      {
        visibility: "on",
      },
      {
        color: "#ffffff",
      },
      {
        lightness: 16,
      },
    ],
  },
  {
    elementType: "labels.text.fill",
    stylers: [
      {
        saturation: 36,
      },
      {
        color: "#333333",
      },
      {
        lightness: 40,
      },
    ],
  },
  {
    elementType: "labels.icon",
    stylers: [
      {
        visibility: "off",
      },
    ],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [
      {
        color: "#f2f2f2",
      },
      {
        lightness: 19,
      },
    ],
  },
  {
    featureType: "administrative",
    elementType: "geometry.fill",
    stylers: [
      {
        color: "#fefefe",
      },
      {
        lightness: 20,
      },
    ],
  },
  {
    featureType: "administrative",
    elementType: "geometry.stroke",
    stylers: [
      {
        color: "#fefefe",
      },
      {
        lightness: 17,
      },
      {
        weight: 1.2,
      },
    ],
  },
];

// Noida boundaries (approximate)
const NOIDA_BOUNDS = {
  northEast: {
    latitude: 28.62,
    longitude: 77.41,
  },
  southWest: {
    latitude: 28.49,
    longitude: 77.28,
  },
};

// Default Noida center
const NOIDA_CENTER = {
  latitude: 28.5355,
  longitude: 77.391,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

const InteractiveMapView = ({ onLocationSelect, onClose, initialLocation }) => {
  const mapRef = useRef(null);
  const { getCurrentLocation, hasLocationPermission } = useLocationStore();

  const [selectedLocation, setSelectedLocation] = useState(
    initialLocation || NOIDA_CENTER
  );
  const [isLoading, setIsLoading] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    loadCurrentLocation();
  }, []);

  const loadCurrentLocation = async () => {
    if (hasLocationPermission()) {
      try {
        const result = await getCurrentLocation();
        if (result && result.location) {
          setCurrentLocation(result.location.coords);

          // If location is within Noida bounds, update selected location
          const { latitude, longitude } = result.location.coords;
          if (isLocationInNoida(latitude, longitude)) {
            setSelectedLocation({
              latitude,
              longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            });
          }
        }
      } catch (error) {
        console.error("Error getting current location:", error);
      }
    }
    setIsLoading(false);
  };

  const isLocationInNoida = (latitude, longitude) => {
    return (
      latitude >= NOIDA_BOUNDS.southWest.latitude &&
      latitude <= NOIDA_BOUNDS.northEast.latitude &&
      longitude >= NOIDA_BOUNDS.southWest.longitude &&
      longitude <= NOIDA_BOUNDS.northEast.longitude
    );
  };

  const handleMapPress = (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;

    if (!isLocationInNoida(latitude, longitude)) {
      Alert.alert(
        "Location Outside Service Area",
        "Please select a location within Noida. We currently deliver only in Noida.",
        [{ text: "OK" }]
      );
      return;
    }

    setSelectedLocation({
      latitude,
      longitude,
      latitudeDelta: selectedLocation.latitudeDelta || 0.01,
      longitudeDelta: selectedLocation.longitudeDelta || 0.01,
    });
  };

  const handleUseCurrentLocation = async () => {
    setIsLoading(true);
    try {
      const result = await getCurrentLocation();
      if (result && result.location) {
        const { latitude, longitude } = result.location.coords;

        if (!isLocationInNoida(latitude, longitude)) {
          Alert.alert(
            "Location Outside Service Area",
            "Your current location is outside Noida. Please select a location within Noida for delivery.",
            [{ text: "OK" }]
          );
          setIsLoading(false);
          return;
        }

        const newLocation = {
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };

        setSelectedLocation(newLocation);
        setCurrentLocation({ latitude, longitude });

        // Animate to current location
        if (mapRef.current) {
          mapRef.current.animateToRegion(newLocation, 1000);
        }
      }
    } catch (error) {
      Alert.alert("Location Error", "Unable to get your current location.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmLocation = () => {
    if (selectedLocation) {
      onLocationSelect({
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      });
    } else {
      Alert.alert("Select Location", "Please select a location on the map.");
    }
  };

  const onMapReady = () => {
    setMapReady(true);
    setIsLoading(false);
  };

  // Noida boundary coordinates for polygon
  const noidaBoundaryCoordinates = [
    NOIDA_BOUNDS.southWest,
    {
      latitude: NOIDA_BOUNDS.northEast.latitude,
      longitude: NOIDA_BOUNDS.southWest.longitude,
    },
    NOIDA_BOUNDS.northEast,
    {
      latitude: NOIDA_BOUNDS.southWest.latitude,
      longitude: NOIDA_BOUNDS.northEast.longitude,
    },
  ];

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <View style={styles.container}>
        {/* Modern Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onClose}>
            <Ionicons
              name="arrow-back"
              size={24}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Choose Location</Text>
            <Text style={styles.headerSubtitle}>
              Pin your exact delivery address
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.locationButton,
              isLoading && styles.locationButtonLoading,
            ]}
            onPress={handleUseCurrentLocation}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.colors.white} />
            ) : (
              <MaterialIcons
                name="my-location"
                size={20}
                color={theme.colors.white}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Map Container */}
        <View style={styles.mapContainer}>
          {isLoading && !mapReady && (
            <View style={styles.loadingOverlay}>
              <View style={styles.loadingContent}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Loading Map...</Text>
              </View>
            </View>
          )}

          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            customMapStyle={mapStyle}
            initialRegion={NOIDA_CENTER}
            region={selectedLocation}
            onPress={handleMapPress}
            onMapReady={onMapReady}
            showsUserLocation={false}
            showsMyLocationButton={false}
            showsCompass={false}
            showsScale={false}
            rotateEnabled={true}
            scrollEnabled={true}
            zoomEnabled={true}
            pitchEnabled={false}
            mapType="standard"
            showsBuildings={true}
            showsTraffic={false}
            showsIndoors={true}
            showsPointsOfInterest={true}
            zoomControlEnabled={false}
          >
            {/* Selected Location Marker with Custom Design */}
            {selectedLocation && (
              <Marker
                coordinate={{
                  latitude: selectedLocation.latitude,
                  longitude: selectedLocation.longitude,
                }}
                title="Delivery Location"
                description="Your food will be delivered here"
                draggable={true}
                onDragEnd={(e) => {
                  const { latitude, longitude } = e.nativeEvent.coordinate;
                  if (isLocationInNoida(latitude, longitude)) {
                    setSelectedLocation({
                      ...selectedLocation,
                      latitude,
                      longitude,
                    });
                  } else {
                    Alert.alert(
                      "Location Outside Service Area",
                      "Please select a location within Noida for delivery."
                    );
                  }
                }}
              >
                <View style={styles.customMarker}>
                  <View style={styles.markerPin}>
                    <MaterialIcons
                      name="location-on"
                      size={32}
                      color={theme.colors.primary}
                    />
                  </View>
                  <View style={styles.markerShadow} />
                </View>
              </Marker>
            )}

            {/* Current Location Marker */}
            {currentLocation && (
              <Marker
                coordinate={currentLocation}
                title="Your Current Location"
                description="Detected GPS location"
              >
                <View style={styles.currentLocationMarker}>
                  <View style={styles.currentLocationPulse}>
                    <View style={styles.currentLocationDot}>
                      <MaterialIcons
                        name="my-location"
                        size={16}
                        color={theme.colors.white}
                      />
                    </View>
                  </View>
                </View>
              </Marker>
            )}

            {/* Noida Boundary Polygon */}
            <Polygon
              coordinates={noidaBoundaryCoordinates}
              strokeColor={theme.colors.primary}
              strokeWidth={3}
              fillColor={`${theme.colors.primary}15`}
              lineDashPattern={[5, 5]}
            />
          </MapView>

          {/* Modern Map Controls */}
          <View style={styles.mapControls}>
            <TouchableOpacity
              style={styles.zoomButton}
              onPress={() => {
                if (mapRef.current && selectedLocation) {
                  mapRef.current.animateToRegion(
                    {
                      ...selectedLocation,
                      latitudeDelta: selectedLocation.latitudeDelta * 0.5,
                      longitudeDelta: selectedLocation.longitudeDelta * 0.5,
                    },
                    500
                  );
                }
              }}
            >
              <Ionicons name="add" size={24} color={theme.colors.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.zoomButton}
              onPress={() => {
                if (mapRef.current && selectedLocation) {
                  mapRef.current.animateToRegion(
                    {
                      ...selectedLocation,
                      latitudeDelta: selectedLocation.latitudeDelta * 2,
                      longitudeDelta: selectedLocation.longitudeDelta * 2,
                    },
                    500
                  );
                }
              }}
            >
              <Ionicons
                name="remove"
                size={24}
                color={theme.colors.textPrimary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Modern Bottom Card */}
        {selectedLocation && (
          <View style={styles.bottomCard}>
            <View style={styles.locationInfoContainer}>
              <View style={styles.locationHeader}>
                <MaterialIcons
                  name="location-on"
                  size={24}
                  color={theme.colors.primary}
                />
                <Text style={styles.locationTitle}>Delivery Location</Text>
              </View>
              <View style={styles.coordinatesContainer}>
                <Text style={styles.coordinatesText}>
                  {selectedLocation.latitude.toFixed(6)},{" "}
                  {selectedLocation.longitude.toFixed(6)}
                </Text>
              </View>
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.editButton}>
                <Ionicons
                  name="create-outline"
                  size={20}
                  color={theme.colors.primary}
                />
                <Text style={styles.editButtonText}>Adjust Pin</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  !selectedLocation && styles.disabledButton,
                ]}
                onPress={handleConfirmLocation}
                disabled={!selectedLocation}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmButtonText}>Confirm Location</Text>
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color={theme.colors.white}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },

  // Modern Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.06)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  locationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  locationButtonLoading: {
    backgroundColor: theme.colors.lightGray,
  },

  // Map
  mapContainer: {
    flex: 1,
    position: "relative",
  },
  map: {
    flex: 1,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  loadingContent: {
    alignItems: "center",
    backgroundColor: theme.colors.white,
    paddingHorizontal: 32,
    paddingVertical: 24,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textSecondary,
  },

  // Custom Markers
  customMarker: {
    alignItems: "center",
  },
  markerPin: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.white,
    borderRadius: 20,
    width: 40,
    height: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  markerShadow: {
    width: 8,
    height: 8,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    borderRadius: 4,
    marginTop: -4,
  },
  currentLocationMarker: {
    alignItems: "center",
    justifyContent: "center",
  },
  currentLocationPulse: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(76, 175, 80, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  currentLocationDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: theme.colors.white,
  },

  // Map Controls
  mapControls: {
    position: "absolute",
    right: 20,
    top: 20,
    gap: 12,
  },
  zoomButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
  },

  // Modern Bottom Card
  bottomCard: {
    backgroundColor: theme.colors.white,
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.06)",
  },
  locationInfoContainer: {
    marginBottom: 20,
  },
  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  locationTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginLeft: 8,
    letterSpacing: -0.3,
  },
  coordinatesContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.04)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 32,
  },
  coordinatesText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontFamily: "monospace",
    fontWeight: "500",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: "rgba(102, 126, 234, 0.08)",
    gap: 6,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.primary,
  },
  confirmButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  disabledButton: {
    backgroundColor: theme.colors.lightGray,
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.white,
    letterSpacing: -0.2,
  },
});

export default InteractiveMapView;
