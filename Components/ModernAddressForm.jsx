import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  SafeAreaView,
  StatusBar,
} from "react-native";
import * as Location from "expo-location";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useLocationStore } from "../Store/locationstore";
import theme from "../utils/Theme";

const ADDRESS_TYPES = [
  { id: "home", label: "Home", icon: "home-outline" },
  { id: "work", label: "Work", icon: "business-outline" },
  { id: "other", label: "Other", icon: "location-outline" },
];

const ModernAddressForm = ({
  coordinates,
  onSave,
  onCancel,
  initialAddress = null,
}) => {
  const { addSavedAddress, updateCurrentAddress } = useLocationStore();

  const [formData, setFormData] = useState({
    type: initialAddress?.type || "home",
    customTypeName: initialAddress?.customTypeName || "",
    houseNumber: initialAddress?.houseNumber || "",
    streetAddress: initialAddress?.streetAddress || "",
    landmark: initialAddress?.landmark || "",
    pincode: initialAddress?.pincode || "201301",
    city: "Noida",
    state: "Uttar Pradesh",
    country: "India",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [detectedAddress, setDetectedAddress] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    if (coordinates) {
      detectAddressFromCoordinates();
    }
  }, [coordinates]);

  const detectAddressFromCoordinates = async () => {
    try {
      const addressResponse = await Location.reverseGeocodeAsync(coordinates);
      if (addressResponse && addressResponse.length > 0) {
        const address = addressResponse[0];
        const detectedStr = `${address.name || ""}, ${address.street || ""}, ${
          address.district || ""
        }`
          .replace(/,\s*,/g, ",")
          .replace(/^,\s*|,\s*$/g, "");
        setDetectedAddress(detectedStr);

        // Auto-fill some fields if available
        if (address.street && !formData.streetAddress) {
          setFormData((prev) => ({ ...prev, streetAddress: address.street }));
        }
        if (address.postalCode && !formData.pincode) {
          setFormData((prev) => ({ ...prev, pincode: address.postalCode }));
        }
      }
    } catch (error) {
      console.error("Error detecting address:", error);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.houseNumber.trim()) {
      errors.houseNumber = "House/Flat number is required";
    }

    if (!formData.streetAddress.trim()) {
      errors.streetAddress = "Street address is required";
    }

    if (formData.type === "other" && !formData.customTypeName.trim()) {
      errors.customTypeName = "Please specify the address type";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    setIsLoading(true);
    try {
      const addressData = {
        ...formData,
        coordinates,
        formattedAddress: `${formData.houseNumber}, ${
          formData.streetAddress
        }, ${formData.landmark ? formData.landmark + ", " : ""}${
          formData.city
        }, ${formData.state} ${formData.pincode}`,
        createdAt: new Date().toISOString(),
      };

      await addSavedAddress(addressData);
      await updateCurrentAddress(addressData.formattedAddress);

      Alert.alert(
        "Address Saved",
        "Your delivery address has been saved successfully.",
        [{ text: "OK", onPress: () => onSave(addressData) }]
      );
    } catch (error) {
      Alert.alert("Error", "Failed to save address. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateFormData = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear validation error when user starts typing
    if (validationErrors[field]) {
      setValidationErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Modern Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onCancel}>
            <Ionicons
              name="arrow-back"
              size={24}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Add Address</Text>
            <Text style={styles.headerSubtitle}>
              Complete your delivery details
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.saveButton, isLoading && styles.disabledButton]}
            onPress={handleSave}
            disabled={isLoading}
          >
            {isLoading ? (
              <Ionicons
                name="hourglass-outline"
                size={20}
                color={theme.colors.white}
              />
            ) : (
              <Ionicons name="checkmark" size={20} color={theme.colors.white} />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          {/* Detected Address */}
          {detectedAddress && (
            <View style={styles.detectedSection}>
              <View style={styles.detectedHeader}>
                <MaterialIcons
                  name="location-on"
                  size={20}
                  color={theme.colors.primary}
                />
                <Text style={styles.detectedTitle}>Detected Location</Text>
              </View>
              <Text style={styles.detectedAddress}>{detectedAddress}</Text>
            </View>
          )}

          {/* Address Type Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Save as</Text>
            <View style={styles.typeContainer}>
              {ADDRESS_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.typeButton,
                    formData.type === type.id && styles.selectedTypeButton,
                  ]}
                  onPress={() => updateFormData("type", type.id)}
                >
                  <Ionicons
                    name={type.icon}
                    size={20}
                    color={
                      formData.type === type.id
                        ? theme.colors.white
                        : theme.colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.typeButtonText,
                      formData.type === type.id &&
                        styles.selectedTypeButtonText,
                    ]}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {formData.type === "other" && (
              <View style={styles.inputContainer}>
                <TextInput
                  style={[
                    styles.input,
                    validationErrors.customTypeName && styles.inputError,
                  ]}
                  placeholder="Specify address type (e.g., Friend's house)"
                  value={formData.customTypeName}
                  onChangeText={(text) =>
                    updateFormData("customTypeName", text)
                  }
                  placeholderTextColor={theme.colors.textSecondary}
                />
                {validationErrors.customTypeName && (
                  <Text style={styles.errorText}>
                    {validationErrors.customTypeName}
                  </Text>
                )}
              </View>
            )}
          </View>

          {/* Address Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address Details</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>House/Flat/Office No.*</Text>
              <TextInput
                style={[
                  styles.input,
                  validationErrors.houseNumber && styles.inputError,
                ]}
                placeholder="e.g., A-101, Building Name"
                value={formData.houseNumber}
                onChangeText={(text) => updateFormData("houseNumber", text)}
                placeholderTextColor={theme.colors.textSecondary}
              />
              {validationErrors.houseNumber && (
                <Text style={styles.errorText}>
                  {validationErrors.houseNumber}
                </Text>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Street Address*</Text>
              <TextInput
                style={[
                  styles.input,
                  validationErrors.streetAddress && styles.inputError,
                ]}
                placeholder="e.g., Sector 62, Main Road"
                value={formData.streetAddress}
                onChangeText={(text) => updateFormData("streetAddress", text)}
                placeholderTextColor={theme.colors.textSecondary}
              />
              {validationErrors.streetAddress && (
                <Text style={styles.errorText}>
                  {validationErrors.streetAddress}
                </Text>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Landmark (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Near Metro Station, Opposite Mall"
                value={formData.landmark}
                onChangeText={(text) => updateFormData("landmark", text)}
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>

            <View style={styles.rowContainer}>
              <View
                style={[styles.inputContainer, { flex: 1, marginRight: 12 }]}
              >
                <Text style={styles.inputLabel}>PIN Code</Text>
                <TextInput
                  style={styles.input}
                  placeholder="201301"
                  value={formData.pincode}
                  onChangeText={(text) => updateFormData("pincode", text)}
                  keyboardType="numeric"
                  maxLength={6}
                  placeholderTextColor={theme.colors.textSecondary}
                />
              </View>
              <View style={[styles.inputContainer, { flex: 1 }]}>
                <Text style={styles.inputLabel}>City</Text>
                <TextInput
                  style={[styles.input, styles.disabledInput]}
                  value={formData.city}
                  editable={false}
                />
              </View>
            </View>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* Bottom Action */}
        <View style={styles.bottomAction}>
          <TouchableOpacity
            style={[styles.saveMainButton, isLoading && styles.disabledButton]}
            onPress={handleSave}
            disabled={isLoading}
          >
            {isLoading ? (
              <View style={styles.loadingRow}>
                <Ionicons
                  name="hourglass-outline"
                  size={20}
                  color={theme.colors.white}
                />
                <Text style={styles.saveButtonText}>Saving...</Text>
              </View>
            ) : (
              <View style={styles.saveRow}>
                <Text style={styles.saveButtonText}>Save Address</Text>
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color={theme.colors.white}
                />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  saveButton: {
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
  disabledButton: {
    backgroundColor: theme.colors.lightGray,
    shadowOpacity: 0,
    elevation: 0,
  },

  // Form
  form: {
    flex: 1,
    paddingHorizontal: 20,
  },

  // Detected Address
  detectedSection: {
    backgroundColor: "rgba(102, 126, 234, 0.08)",
    padding: 16,
    borderRadius: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "rgba(102, 126, 234, 0.2)",
  },
  detectedHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  detectedTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.primary,
    marginLeft: 6,
  },
  detectedAddress: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },

  // Sections
  section: {
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: 16,
    letterSpacing: -0.3,
  },

  // Address Type
  typeContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(0, 0, 0, 0.1)",
    backgroundColor: "rgba(0, 0, 0, 0.02)",
    gap: 8,
  },
  selectedTypeButton: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.textSecondary,
  },
  selectedTypeButtonText: {
    color: theme.colors.white,
  },

  // Input Fields
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  input: {
    backgroundColor: "rgba(0, 0, 0, 0.04)",
    borderWidth: 1.5,
    borderColor: "rgba(0, 0, 0, 0.08)",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: theme.colors.textPrimary,
    fontWeight: "500",
  },
  inputError: {
    borderColor: "#FF6B6B",
    backgroundColor: "rgba(255, 107, 107, 0.08)",
  },
  disabledInput: {
    backgroundColor: "rgba(0, 0, 0, 0.02)",
    color: theme.colors.textSecondary,
  },
  errorText: {
    fontSize: 12,
    color: "#FF6B6B",
    marginTop: 6,
    fontWeight: "500",
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  // Bottom Action
  bottomAction: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.06)",
  },
  saveMainButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  saveRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.white,
    letterSpacing: -0.2,
  },

  bottomSpacer: {
    height: 40,
  },
});

export default ModernAddressForm;
