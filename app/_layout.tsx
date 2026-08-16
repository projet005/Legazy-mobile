import { useEffect } from "react";
import { Stack } from "expo-router";
import { useFonts, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold } from "@expo-google-fonts/outfit";
import { ThemeProvider, useTheme } from "@/src/theme";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ActivityIndicator, View } from "react-native";

function RootNavigator() {
  const { c } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: c.bgBase },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="connexion" options={{ presentation: "modal" }} />
      <Stack.Screen name="inscription" options={{ presentation: "modal" }} />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="focus-party" options={{ presentation: "modal" }} />
      <Stack.Screen name="resources" options={{ presentation: "modal" }} />
    </Stack>
  );
}

export default function Layout() {
  const [fontsLoaded] = useFonts({ Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold });

  useEffect(() => {
    // Premier lancement : rien de spécial — l'onboarding se déclenche depuis l'onglet Profil
    // si aucun compte n'existe. (Simple et prévisible.)
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#0E0E13" }}>
        <ActivityIndicator color="#7C6CF6" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
