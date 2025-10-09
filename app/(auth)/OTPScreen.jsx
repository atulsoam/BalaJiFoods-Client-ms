import React, { useState, useEffect, useRef } from "react";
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
  Animated,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import authService from "../../services/authService";
import { useAuth, useAuthStore } from "../../Store/authstore";
import theme from "../../utils/Theme";

const OTPScreen = () => {
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [mounted, setMounted] = useState(false);

  const inputRefs = useRef([]);
  const router = useRouter();
  const shakeAnimation = useRef(new Animated.Value(0)).current;

  // Get parameters from navigation - destructure once to avoid re-renders
  const params = useLocalSearchParams();
  const phone = params.phone || "";
  const isRegistered = params.isRegistered || "false";
  const message = params.message || "";
  const developmentNote = params.developmentNote || "";

  // Convert string to boolean for isRegistered
  const userIsRegistered = isRegistered === "true";

  useEffect(() => {
    setMounted(true);

    // Start countdown timer
    const timer = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      setMounted(false);
    };
  }, []);

  const handleOtpChange = (value, index) => {
    // Only allow digits
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all digits are entered
    if (newOtp.every((digit) => digit !== "") && newOtp.join("").length === 4) {
      verifyOTP(newOtp.join(""));
    }
  };

  const handleKeyPress = (key, index) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const verifyOTP = async (otpCode = otp.join("")) => {
    if (otpCode.length !== 4) {
      Alert.alert("Error", "Please enter the complete 4-digit OTP");
      return;
    }

    // Prevent multiple calls
    if (isLoading || !mounted) return;

    setIsLoading(true);

    try {
      if (userIsRegistered) {
        // Existing user - login with phone and OTP
        const response = await authService.login(phone, otpCode);

        if (response.success) {
          // Update auth store directly to avoid hook re-render issues
          const authStore = useAuthStore.getState();
          await authStore.login(
            response.data.tokens.accessToken,
            response.data.tokens.refreshToken,
            response.data.user
          );

          // Wait for state to update, then navigate to main screen
          setTimeout(() => {
            router.replace("/");
          }, 500);
        } else {
          Alert.alert("Error", response.message || "OTP verification failed");
          // Shake animation for error feedback
          shakeOTPInputs();
          // Clear OTP inputs on error
          setOtp(["", "", "", ""]);
          inputRefs.current[0]?.focus();
        }
      } else {
        // New user - navigate to registration with verified phone and OTP
        router.push({
          pathname: "/(auth)/RegisterScreen",
          params: {
            phone: phone,
            otp: otpCode,
            verified: "true",
          },
        });
      }
    } catch (error) {
      console.error("OTP Verification Error:", error);
      Alert.alert("Error", "Network error. Please try again.");
      shakeOTPInputs();
      setOtp(["", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend) return;

    setIsLoading(true);
    setCanResend(false);
    setResendTimer(60);

    try {
      const response = await authService.checkPhoneAndSendOTP(phone);

      if (response.success) {
        Alert.alert(
          "OTP Resent",
          response.data.developmentNote
            ? `${response.message}\n\n${response.data.developmentNote}`
            : response.message
        );

        // Restart timer
        const timer = setInterval(() => {
          setResendTimer((prev) => {
            if (prev <= 1) {
              setCanResend(true);
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        Alert.alert("Error", response.message || "Failed to resend OTP");
        setCanResend(true);
      }
    } catch (error) {
      console.error("Resend OTP Error:", error);
      Alert.alert("Error", "Network error. Please try again.");
      setCanResend(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const shakeOTPInputs = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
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
            {/* Header with Back Button */}
            <View style={styles.header}>
              <TouchableOpacity style={styles.backButton} onPress={handleBack}>
                <View style={styles.backIcon} />
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>
            </View>

            {/* Main Content */}
            <View style={styles.mainContent}>
              <View style={styles.topSection}>
                <View style={styles.illustrationContainer}>
                  <View style={styles.phoneIllustration}>
                    <View style={styles.phoneScreen} />
                    <View style={styles.messageIndicator} />
                  </View>
                </View>

                <View style={styles.titleSection}>
                  <Text style={styles.title}>Verify your number</Text>
                  <Text style={styles.subtitle}>
                    Enter the 4-digit code sent to{"\n"}
                    <Text style={styles.phoneNumber}>+91 {phone}</Text>
                  </Text>
                </View>

                <Animated.View
                  style={[
                    styles.otpSection,
                    { transform: [{ translateX: shakeAnimation }] },
                  ]}
                >
                  <View style={styles.otpContainer}>
                    {otp.map((digit, index) => (
                      <View key={index} style={styles.otpInputWrapper}>
                        <TextInput
                          ref={(ref) => (inputRefs.current[index] = ref)}
                          style={[
                            styles.otpInput,
                            digit && styles.otpInputActive,
                          ]}
                          value={digit}
                          onChangeText={(value) =>
                            handleOtpChange(value, index)
                          }
                          onKeyPress={({ nativeEvent }) =>
                            handleKeyPress(nativeEvent.key, index)
                          }
                          keyboardType="numeric"
                          maxLength={1}
                          textAlign="center"
                          selectTextOnFocus
                        />
                      </View>
                    ))}
                  </View>
                </Animated.View>
              </View>

              <View style={styles.bottomSection}>
                <TouchableOpacity
                  style={[
                    styles.verifyButton,
                    (otp.join("").length !== 4 || isLoading) &&
                      styles.disabledButton,
                  ]} 
                  onPress={() => verifyOTP()}
                  disabled={otp.join("").length !== 4 || isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator
                      color={theme.colors.white}
                      size="small"
                    />
                  ) : (
                    <Text style={styles.verifyButtonText}>
                      {userIsRegistered ? "Sign In" : "Continue"}
                    </Text>
                  )}
                </TouchableOpacity>

                <View style={styles.resendSection}>
                  {canResend ? (
                    <TouchableOpacity
                      onPress={handleResendOTP}
                      disabled={isLoading}
                      style={styles.resendButton}
                    >
                      <Text style={styles.resendText}>Resend code</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.timerText}>
                      Resend code in {resendTimer}s
                    </Text>
                  )}
                </View>
              </View>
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
    paddingTop: Platform.OS === "ios" ? 20 : 40,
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
  mainContent: {
    flex: 1,
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 60,
    justifyContent: "space-between",
  },
  topSection: {
    alignItems: "center",
    flex: 1,
  },
  bottomSection: {
    alignItems: "center",
    paddingBottom: 20,
  },
  illustrationContainer: {
    alignItems: "center",
    marginBottom: 48,
  },
  phoneIllustration: {
    width: 100,
    height: 180,
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: 20,
    position: "relative",
    borderWidth: 3,
    borderColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  phoneScreen: {
    width: 80,
    height: 140,
    backgroundColor: theme.colors.white,
    borderRadius: 12,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  messageIndicator: {
    position: "absolute",
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: theme.colors.white,
  },
  titleSection: {
    alignItems: "center",
    marginBottom: 48,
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
  phoneNumber: {
    fontWeight: "700",
    color: theme.colors.primary,
  },
  otpSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginBottom: 32,
  },
  otpInputWrapper: {
    position: "relative",
  },
  otpInput: {
    width: 56,
    height: 64,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 12,
    fontSize: 24,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    backgroundColor: theme.colors.inputBackground,
    textAlign: "center",
  },
  otpInputActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.white,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  verifyButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 40,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 24,
    minWidth: 200,
  },
  disabledButton: {
    backgroundColor: theme.colors.lightGray,
    shadowOpacity: 0,
    elevation: 0,
  },
  verifyButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.white,
    letterSpacing: 0.2,
  },
  resendSection: {
    alignItems: "center",
  },
  resendButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  resendText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.primary,
  },
  timerText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: "500",
  },
});

export default OTPScreen;
