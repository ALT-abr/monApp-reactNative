import { Stack } from "expo-router";
import { FavoritesProvider } from "../context/FavoritesContext";

export default function RootLayout() {
  return (
    <FavoritesProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTintColor: "#282A3A",
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: "#F6F6FA" },
          headerBackTitle: "Retour",
        }}
      >
        <Stack.Screen name="index" options={{ title: "Profils" }} />
        <Stack.Screen name="favoris" options={{ title: "Favoris" }} />
        <Stack.Screen name="profile/[id]" options={{ title: "Profil" }} />
        <Stack.Screen
          name="new"
          options={{ title: "Nouveau profil", presentation: "modal" }}
        />
      </Stack>
    </FavoritesProvider>
  );
}
