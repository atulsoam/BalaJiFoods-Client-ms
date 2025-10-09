import React from "react";
import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PhoneInputScreen" />
      <Stack.Screen name="OTPScreen" />
      <Stack.Screen name="RegisterScreen" />
      <Stack.Screen name="LoginScreen" />
    </Stack>
  );
}
