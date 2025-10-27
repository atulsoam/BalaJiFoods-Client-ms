import { Stack } from "expo-router";

export default function CategoryLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="CategoryScreen"
        options={{
          headerShown: false,
          presentation: "card",
        }}
      />
    </Stack>
  );
}
