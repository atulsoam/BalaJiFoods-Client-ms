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
import { useRouter, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import authService from "../../services/authService";
import { useAuthStore } from "../../Store/authstore";
import theme from "../../utils/Theme";

const RegisterScreen = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  // Get parameters from OTP verification
  const { phone, otp, verified } = useLocalSearchParams();

  // Redirect if not coming from OTP verification
  React.useEffect(() => {
    if (verified !== "true" || !phone || !otp) {
      Alert.alert(
        "Error",
        "Invalid access. Please start from phone verification.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/(auth)/PhoneInputScreen"),
          },
        ]
      );
    }
  }, []);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateDateOfBirth = (date) => {
    if (!date) return true; // Optional field
    const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    return dateRegex.test(date);
  };

  const handleRegister = async () => {
    // Validation
    if (!firstName.trim()) {
      Alert.alert("Error", "Please enter your first name");
      return;
    }

    if (!lastName.trim()) {
      Alert.alert("Error", "Please enter your last name");
      return;
    }

    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email address");
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      const registrationData = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone,
        otp: otp,
        dateOfBirth: dateOfBirth || undefined,
        gender: gender || undefined,
      };

      const response = await authService.register(registrationData);

      if (response.success) {
        // Update auth store with new user data using direct store access
        const authStore = useAuthStore.getState();
        await authStore.login(
          response.data.tokens.accessToken,
          response.data.tokens.refreshToken,
          response.data.user
        );

        Alert.alert(
          "Welcome to BalaJi Foods!",
          "Your account has been created successfully.",
          [
            {
              text: "Get Started",
              onPress: () => {
                setTimeout(() => {
                  router.replace("/");
                }, 500);
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "Registration Failed",
          response.message || "Please try again."
        );
      }
    } catch (error) {
      console.error("Registration Error:", error);
      Alert.alert(
        "Error",
        "Network error. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const genderOptions = [
    { label: "Select Gender (Optional)", value: "" },
    { label: "Male", value: "male" },
    { label: "Female", value: "female" },
    { label: "Other", value: "other" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" backgroundColor={theme.colors.white} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity style={styles.backButton} onPress={handleBack}>
                <View style={styles.backIcon} />
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>
            </View>

            {/* Title Section */}
            <View style={styles.titleSection}>
              <View style={styles.welcomeIcon}>
                <View style={styles.checkmark} />
              </View>
              <Text style={styles.title}>Complete your profile</Text>
              <Text style={styles.subtitle}>
                You're almost done! Just a few more details{"\n"}
                <Text style={styles.phoneText}>+91 {phone}</Text>
              </Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <View style={styles.nameRow}>
                <View style={styles.nameInputHalf}>
                  <Text style={styles.inputLabel}>First Name</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter first name"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={firstName}
                    onChangeText={setFirstName}
                    autoCapitalize="words"
                  />
                </View>
                <View style={styles.nameInputHalf}>
                  <Text style={styles.inputLabel}>Last Name</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter last name"
                    placeholderTextColor={theme.colors.textTertiary}
                    value={lastName}
                    onChangeText={setLastName}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your email"
                  placeholderTextColor={theme.colors.textTertiary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Date of Birth (Optional)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="DD/MM/YYYY"
                  placeholderTextColor={theme.colors.textTertiary}
                  value={dateOfBirth}
                  onChangeText={setDateOfBirth}
                  keyboardType="numeric"
                  maxLength={10}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Gender (Optional)</Text>
                <TouchableOpacity
                  style={styles.genderPicker}
                  onPress={() => setShowGenderPicker(!showGenderPicker)}
                >
                  <Text
                    style={[
                      styles.genderText,
                      !gender && styles.placeholderText,
                    ]}
                  >
                    {gender
                      ? genderOptions.find((opt) => opt.value === gender)?.label
                      : "Select gender"}
                  </Text>
                  <View style={styles.dropdownIcon} />
                </TouchableOpacity>

                {showGenderPicker && (
                  <View style={styles.genderOptions}>
                    {genderOptions.slice(1).map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={styles.genderOption}
                        onPress={() => {
                          setGender(option.value);
                          setShowGenderPicker(false);
                        }}
                      >
                        <Text style={styles.genderOptionText}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <TouchableOpacity
                style={[
                  styles.registerButton,
                  (!firstName || !lastName || !email || isLoading) &&
                    styles.disabledButton,
                ]}
                onPress={handleRegister}
                disabled={!firstName || !lastName || !email || isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={theme.colors.white} size="small" />
                ) : (
                  <Text style={styles.registerButtonText}>Create Account</Text>
                )}
              </TouchableOpacity>

              <Text style={styles.termsText}>
                By creating an account, you agree to our{"\n"}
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
  content: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "ios" ? 20 : 40,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 40,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingRight: 16,
  },
  backIcon: {
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 12,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    borderRightColor: theme.colors.textSecondary,
    marginRight: 8,
  },
  backText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textSecondary,
  },
  titleSection: {
    alignItems: "center",
    marginBottom: 48,
  },
  welcomeIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.success,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    shadowColor: theme.colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  checkmark: {
    width: 24,
    height: 12,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: theme.colors.white,
    transform: [{ rotate: "-45deg" }],
    marginTop: -6,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: theme.colors.textPrimary,
    textAlign: "center",
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  phoneText: {
    fontWeight: "700",
    color: theme.colors.primary,
  },
  form: {
    gap: 24,
  },
  nameRow: {
    flexDirection: "row",
    gap: 16,
  },
  nameInputHalf: {
    flex: 1,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: theme.colors.textPrimary,
    backgroundColor: theme.colors.inputBackground,
    fontWeight: "500",
  },
  genderPicker: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: theme.colors.inputBackground,
  },
  genderText: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    fontWeight: "500",
  },
  placeholderText: {
    color: theme.colors.textTertiary,
  },
  dropdownIcon: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 6,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: theme.colors.textSecondary,
  },
  genderOptions: {
    backgroundColor: theme.colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginTop: 8,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  genderOption: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  genderOptionText: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    fontWeight: "500",
  },
  registerButton: {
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
    marginTop: 8,
  },
  disabledButton: {
    backgroundColor: theme.colors.lightGray,
    shadowOpacity: 0,
    elevation: 0,
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.white,
    letterSpacing: 0.2,
  },
  termsText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 16,
  },
  linkText: {
    color: theme.colors.primary,
    fontWeight: "600",
  },
});

export default RegisterScreen;