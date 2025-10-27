import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function OrderLayout() {
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="OrderTrackingScreen"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
