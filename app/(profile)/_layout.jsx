import { Stack } from "expo-router";

export default function ProfileLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="ProfileScreen"
        options={{
          headerShown: false,
          presentation: "card",
        }}
      />
    </Stack>
  );
}
