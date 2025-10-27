import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  Dimensions,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import * as Location from "expo-location";
import { useLocationStore } from "../Store/locationstore";
import theme from "../utils/Theme";

const { width, height } = Dimensions.get("window");

const SplashScreen = ({ onAnimationComplete }) => {
  // Location store
  const {
    requestLocationPermission: storeRequestLocation,
    currentAddress: storeCurrentAddress,
    isLoading: locationLoading,
    error: locationError,
    hasLocationPermission,
  } = useLocationStore();

  // State
  const [locationStatus, setLocationStatus] = useState("requesting");
  const [locationPermissionGranted, setLocationPermissionGranted] =
    useState(false);

  // Animation values
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(30)).current;
  const titleScale = useRef(new Animated.Value(0.8)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(20)).current;
  const loadingOpacity = useRef(new Animated.Value(0)).current;
  const backgroundOpacity = useRef(new Animated.Value(0)).current;
  const locationCardOpacity = useRef(new Animated.Value(0)).current;
  const locationCardTranslateY = useRef(new Animated.Value(50)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    console.log("SplashScreen: Starting animations and location request");
    startAnimation();

    // Delay location request slightly to let UI render first
    setTimeout(() => {
      handleLocationRequest();
    }, 1000);

    // Emergency backup completion
    setTimeout(() => {
      console.log("Emergency splash completion triggered");
      if (onAnimationComplete) {
        onAnimationComplete();
      }
    }, 12000); // 12 seconds absolute maximum
  }, []);

  const handleLocationRequest = async () => {
    try {
      setLocationStatus("requesting");

      // Set a timeout for location request to prevent hanging
      const locationTimeout = setTimeout(() => {
        console.log("Location request timed out, proceeding anyway");
        setLocationStatus("error");
      }, 5000); // 5 second timeout

      await storeRequestLocation();
      clearTimeout(locationTimeout);

      if (hasLocationPermission()) {
        setLocationPermissionGranted(true);
        setLocationStatus("success");
        showLocationCard();
      } else {
        setLocationStatus("denied");
        setTimeout(() => {
          setLocationStatus("completed");
        }, 2000);
      }
    } catch (error) {
      console.error("Error requesting location permission:", error);
      setLocationStatus("error");
      setTimeout(() => {
        setLocationStatus("completed");
      }, 2000);
    }
  };
  const showLocationCard = () => {
    // Animate location card in
    Animated.parallel([
      Animated.timing(locationCardOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(locationCardTranslateY, {
        toValue: 0,
        tension: 80,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Hold for 2 seconds, then complete
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(locationCardOpacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(locationCardTranslateY, {
            toValue: -50,
            duration: 500,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setLocationStatus("completed");
        });
      }, 2000);
    });
  };

  const retryLocation = () => {
    handleLocationRequest();
  };

  const startAnimation = () => {
    // Background and glow fade in
    Animated.parallel([
      Animated.timing(backgroundOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowOpacity, {
            toValue: 0.3,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();

    // Logo animation sequence with modern effects
    Animated.sequence([
      // Wait a bit
      Animated.delay(500),

      // Logo scale, fade in and subtle rotation
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 40,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(logoRotate, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),

      // Wait a bit
      Animated.delay(300),

      // Title animation with scale effect
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(titleTranslateY, {
          toValue: 0,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(titleScale, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),

      // Wait a bit
      Animated.delay(200),

      // Tagline animation
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(taglineTranslateY, {
          toValue: 0,
          tension: 80,
          friction: 10,
          useNativeDriver: true,
        }),
      ]),

      // Wait a bit
      Animated.delay(300),

      // Loading indicator
      Animated.timing(loadingOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-complete after maximum time regardless of location status
    const maxWaitTime = 8000; // Maximum 8 seconds
    const minWaitTime = 4000; // Minimum 4 seconds

    const checkCompletion = () => {
      const shouldComplete =
        locationStatus === "completed" ||
        locationStatus === "error" ||
        locationStatus === "denied";

      if (shouldComplete) {
        // Final fade out
        Animated.parallel([
          Animated.timing(logoOpacity, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(titleOpacity, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(taglineOpacity, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(loadingOpacity, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(backgroundOpacity, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ]).start(() => {
          // Animation complete callback
          if (onAnimationComplete) {
            onAnimationComplete();
          }
        });
      } else {
        // Check again after a short delay
        setTimeout(checkCompletion, 500);
      }
    };

    // Start checking after initial animations complete
    setTimeout(checkCompletion, minWaitTime);

    // Force completion after max wait time
    setTimeout(() => {
      if (locationStatus !== "completed") {
        console.log("Force completing splash screen after max wait time");
        setLocationStatus("completed");
      }
    }, maxWaitTime);
  };

  const logoRotation = logoRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      <Animated.View style={[styles.container, { opacity: backgroundOpacity }]}>
        <LinearGradient
          colors={["#667eea", "#764ba2", "#f093fb", "#f5576c"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          {/* Animated Background Elements */}
          <Animated.View
            style={[styles.glowOverlay, { opacity: glowOpacity }]}
          />

          {/* Floating Shapes */}
          <View style={styles.backgroundPattern}>
            <Animated.View style={[styles.floatingShape, styles.shape1]} />
            <Animated.View style={[styles.floatingShape, styles.shape2]} />
            <Animated.View style={[styles.floatingShape, styles.shape3]} />
            <Animated.View style={[styles.floatingShape, styles.shape4]} />
          </View>

          {/* Main Content */}
          <View style={styles.content}>
            {/* Logo Container with Glassmorphism */}
            <Animated.View
              style={[
                styles.logoContainer,
                {
                  opacity: logoOpacity,
                  transform: [{ scale: logoScale }, { rotate: logoRotation }],
                },
              ]}
            >
              <BlurView intensity={20} tint="light" style={styles.logoGlass}>
                <View style={styles.logoPlaceholder}>
                  <Text style={styles.logoText}>🍽️</Text>
                  <View style={styles.logoBadge}>
                    <Text style={styles.logoInitials}>BF</Text>
                  </View>
                </View>
              </BlurView>
            </Animated.View>

            {/* App Title with Modern Typography */}
            <Animated.View
              style={[
                styles.titleContainer,
                {
                  opacity: titleOpacity,
                  transform: [
                    { translateY: titleTranslateY },
                    { scale: titleScale },
                  ],
                },
              ]}
            >
              <Text style={styles.title}>BalaJi Foods</Text>
              <View style={styles.titleUnderline} />
            </Animated.View>

            {/* Tagline with Glassmorphism */}
            <Animated.View
              style={[
                styles.taglineContainer,
                {
                  opacity: taglineOpacity,
                  transform: [{ translateY: taglineTranslateY }],
                },
              ]}
            >
              <BlurView intensity={15} tint="light" style={styles.taglineGlass}>
                <Text style={styles.tagline}>
                  Authentic flavors delivered fresh
                </Text>
              </BlurView>
            </Animated.View>
          </View>

          {/* Location Card */}
          <Animated.View
            style={[
              styles.locationCard,
              {
                opacity: locationCardOpacity,
                transform: [{ translateY: locationCardTranslateY }],
              },
            ]}
          >
            <BlurView
              intensity={25}
              tint="light"
              style={styles.locationCardGlass}
            >
              <View style={styles.locationContent}>
                <Text style={styles.locationIcon}>📍</Text>
                <View style={styles.locationInfo}>
                  <Text style={styles.locationLabel}>
                    {locationStatus === "requesting" &&
                      "Requesting location access..."}
                    {locationStatus === "fetching" &&
                      "Getting your location..."}
                    {locationStatus === "success" && "Location detected"}
                    {locationStatus === "denied" && "Location access denied"}
                    {locationStatus === "error" && "Unable to get location"}
                  </Text>
                  {storeCurrentAddress && (
                    <Text style={styles.locationAddress} numberOfLines={2}>
                      {storeCurrentAddress}
                    </Text>
                  )}
                </View>
                {locationStatus === "error" && (
                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={retryLocation}
                  >
                    <Text style={styles.retryText}>Retry</Text>
                  </TouchableOpacity>
                )}
              </View>
            </BlurView>
          </Animated.View>

          {/* Modern Loading Indicator */}
          <Animated.View
            style={[styles.loadingContainer, { opacity: loadingOpacity }]}
          >
            <BlurView intensity={20} tint="light" style={styles.loadingGlass}>
              <ModernLoadingDots />
            </BlurView>
          </Animated.View>

          {/* Footer with Glassmorphism */}
          <View style={styles.footer}>
            <BlurView intensity={15} tint="light" style={styles.footerGlass}>
              <Text style={styles.footerText}>
                ✨ Welcome to authentic flavors ✨
              </Text>
            </BlurView>
          </View>
        </LinearGradient>
      </Animated.View>
    </>
  );
};

// Modern Loading Dots Component
const ModernLoadingDots = () => {
  const dot1Scale = useRef(new Animated.Value(0.5)).current;
  const dot2Scale = useRef(new Animated.Value(0.5)).current;
  const dot3Scale = useRef(new Animated.Value(0.5)).current;
  const dot1Opacity = useRef(new Animated.Value(0.3)).current;
  const dot2Opacity = useRef(new Animated.Value(0.3)).current;
  const dot3Opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const createDotAnimation = (scale, opacity, delay) => {
      return Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 0.5,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.3,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]);
    };

    Animated.loop(
      Animated.parallel([
        createDotAnimation(dot1Scale, dot1Opacity, 0),
        createDotAnimation(dot2Scale, dot2Opacity, 200),
        createDotAnimation(dot3Scale, dot3Opacity, 400),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.dotsContainer}>
      <Animated.View
        style={[
          styles.modernDot,
          {
            opacity: dot1Opacity,
            transform: [{ scale: dot1Scale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.modernDot,
          {
            opacity: dot2Opacity,
            transform: [{ scale: dot2Scale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.modernDot,
          {
            opacity: dot3Opacity,
            transform: [{ scale: dot3Scale }],
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  glowOverlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  backgroundPattern: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  floatingShape: {
    position: "absolute",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 999,
  },
  shape1: {
    width: 120,
    height: 120,
    top: height * 0.1,
    right: -60,
    borderRadius: 60,
  },
  shape2: {
    width: 80,
    height: 80,
    bottom: height * 0.2,
    left: -40,
    borderRadius: 40,
  },
  shape3: {
    width: 60,
    height: 60,
    top: height * 0.25,
    left: width * 0.1,
    borderRadius: 30,
  },
  shape4: {
    width: 100,
    height: 100,
    bottom: height * 0.1,
    right: width * 0.1,
    borderRadius: 20,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
  },
  logoContainer: {
    marginBottom: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 20,
  },
  logoGlass: {
    borderRadius: 80,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  logoPlaceholder: {
    width: 140,
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  logoText: {
    fontSize: 50,
    marginBottom: 8,
  },
  logoBadge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 15,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  logoInitials: {
    fontSize: 14,
    fontWeight: "800",
    color: "#667eea",
    letterSpacing: 1,
  },
  titleContainer: {
    marginBottom: 30,
    alignItems: "center",
  },
  title: {
    fontSize: 42,
    fontWeight: "900",
    color: "white",
    textAlign: "center",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
    letterSpacing: 2,
  },
  titleUnderline: {
    width: 60,
    height: 4,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 2,
    marginTop: 8,
  },
  taglineContainer: {
    marginBottom: 50,
  },
  taglineGlass: {
    borderRadius: 25,
    overflow: "hidden",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  tagline: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    textAlign: "center",
    letterSpacing: 0.5,
  },
  // Location Card
  locationCard: {
    position: "absolute",
    bottom: height * 0.25,
    left: 20,
    right: 20,
    alignSelf: "center",
  },
  locationCardGlass: {
    borderRadius: 20,
    overflow: "hidden",
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  locationContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  locationInfo: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "white",
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    lineHeight: 16,
  },
  retryButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  retryText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },

  // Loading
  loadingContainer: {
    position: "absolute",
    bottom: height * 0.15,
    alignSelf: "center",
  },
  loadingGlass: {
    borderRadius: 25,
    overflow: "hidden",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  dotsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  modernDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "white",
    marginHorizontal: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },

  // Footer
  footer: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
  },
  footerGlass: {
    borderRadius: 20,
    overflow: "hidden",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  footerText: {
    fontSize: 14,
    color: "white",
    textAlign: "center",
    fontWeight: "500",
    letterSpacing: 0.5,
  },
});

export default SplashScreen;
