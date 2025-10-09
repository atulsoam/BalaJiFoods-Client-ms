import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import authService from "../../services/authService";
import theme from "../../utils/Theme";

const PhoneInputScreen = () => {
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const validatePhoneNumber = (phoneNumber) => {
    // Indian phone number validation (10 digits starting with 6-9)
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phoneNumber);
  };

  const handleSendOTP = async () => {
    if (!phone.trim()) {
      Alert.alert("Error", "Please enter your phone number");
      return;
    }

    if (!validatePhoneNumber(phone)) {
      Alert.alert("Error", "Please enter a valid 10-digit Indian phone number");
      return;
    }

    setIsLoading(true);

    try {
      const response = await authService.checkPhoneAndSendOTP(phone);

      if (response.success) {
        // Navigate to OTP screen with phone number and registration status
        router.push({
          pathname: "/(auth)/OTPScreen",
          params: {
            phone: phone,
            isRegistered: response.data.isRegistered,
            message: response.message,
            developmentNote: response.data.developmentNote || "",
          },
        });
      } else {
        Alert.alert("Error", response.message || "Failed to send OTP");
      }
    } catch (error) {
      console.error("Send OTP Error:", error);
      Alert.alert(
        "Error",
        "Network error. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneChange = (text) => {
    // Remove any non-digit characters
    const cleanedText = text.replace(/\D/g, "");
    // Limit to 10 digits
    if (cleanedText.length <= 10) {
      setPhone(cleanedText);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" backgroundColor={theme.colors.white} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Header Section */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <View style={styles.logoIcon}>
                  <View style={styles.logoInner} />
                </View>
                <Text style={styles.brandName}>BalaJi Foods</Text>
              </View>

              <View style={styles.headerText}>
                <Text style={styles.welcomeTitle}>Welcome back</Text>
                <Text style={styles.welcomeSubtitle}>
                  Sign in or create an account to continue
                </Text>
              </View>
            </View>

            {/* Main Content */}
            <View style={styles.mainContent}>
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>Phone number</Text>
                <View style={styles.phoneContainer}>
                  <View style={styles.countrySelector}>
                    <View style={styles.flagContainer}>
                      <View style={styles.flagOrange} />
                      <View style={styles.flagWhite} />
                      <View style={styles.flagGreen} />
                    </View>
                    <Text style={styles.countryCode}>+91</Text>
                  </View>
                  <TextInput
                    style={styles.phoneInput}
                    placeholder="Enter your phone number"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={phone}
                    onChangeText={handlePhoneChange}
                    keyboardType="phone-pad"
                    maxLength={10}
                    autoFocus
                  />
                </View>
                {phone && !validatePhoneNumber(phone) && (
                  <Text style={styles.errorText}>
                    Please enter a valid 10-digit phone number
                  </Text>
                )}
              </View>

              <View style={styles.buttonSection}>
                <TouchableOpacity
                  style={[
                    styles.continueButton,
                    (!phone || !validatePhoneNumber(phone) || isLoading) &&
                      styles.disabledButton,
                  ]}
                  onPress={handleSendOTP}
                  disabled={!phone || !validatePhoneNumber(phone) || isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator
                      color={theme.colors.white}
                      size="small"
                    />
                  ) : (
                    <Text style={styles.continueButtonText}>Continue</Text>
                  )}
                </TouchableOpacity>

                <View style={styles.dividerContainer}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                <TouchableOpacity style={styles.socialButton}>
                  <View style={styles.socialIcon} />
                  <Text style={styles.socialButtonText}>
                    Continue with Google
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.termsText}>
                By continuing, you agree to our{" "}
                <Text style={styles.linkText}>Terms of Service</Text> and{" "}
                <Text style={styles.linkText}>Privacy Policy</Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  header: {
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  logoIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  logoInner: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: theme.colors.white,
    opacity: 0.9,
  },
  brandName: {
    fontSize: 28,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
  },
  headerText: {
    alignItems: "center",
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: theme.colors.textPrimary,
    textAlign: "center",
    letterSpacing: -0.8,
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 280,
  },
  mainContent: {
    flex: 1,
    paddingTop: 20,
  },
  inputSection: {
    marginBottom: 32,
  },
  buttonSection: {
    gap: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 12,
  },
  phoneContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.inputBackground,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    overflow: "hidden",
  },
  countrySelector: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
  },
  flagContainer: {
    width: 24,
    height: 16,
    borderRadius: 2,
    marginRight: 8,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: theme.colors.border,
  },
  flagOrange: {
    height: "33.33%",
    backgroundColor: "#FF9933",
  },
  flagWhite: {
    height: "33.33%",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  flagGreen: {
    height: "33.33%",
    backgroundColor: "#138808",
  },
  countryCode: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.textPrimary,
    paddingVertical: 18,
    paddingHorizontal: 16,
    fontWeight: "500",
  },
  errorText: {
    fontSize: 14,
    color: theme.colors.error,
    marginTop: 8,
    marginLeft: 4,
  },
  continueButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 24,
  },
  disabledButton: {
    backgroundColor: theme.colors.lightGray,
    shadowOpacity: 0,
    elevation: 0,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.white,
    letterSpacing: 0.2,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border,
  },
  dividerText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginHorizontal: 16,
    fontWeight: "500",
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    marginBottom: 24,
  },
  socialIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#DB4437",
    marginRight: 12,
  },
  socialButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
  },
  footer: {
    marginTop: "auto",
    paddingBottom: Platform.OS === "ios" ? 20 : 10,
  },
  termsText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 20,
  },
  linkText: {
    color: theme.colors.primary,
    fontWeight: "600",
  },
});

export default PhoneInputScreen;
