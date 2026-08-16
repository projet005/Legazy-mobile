import { Tabs } from "expo-router";
import { Text } from "react-native";
import { useTheme } from "@/src/theme";

function TabIcon({ focused, glyph }: { focused: boolean; glyph: string }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{glyph}</Text>;
}

export default function TabsLayout() {
  const { c, accent } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: c.bgElevated,
          borderTopColor: c.borderSubtle,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: accent,
        tabBarInactiveTintColor: c.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Aujourd'hui", tabBarIcon: ({ focused }) => <TabIcon focused={focused} glyph="☀️" /> }} />
      <Tabs.Screen name="tasks" options={{ title: "Tâches", tabBarIcon: ({ focused }) => <TabIcon focused={focused} glyph="✅" /> }} />
      <Tabs.Screen name="focus" options={{ title: "Focus", tabBarIcon: ({ focused }) => <TabIcon focused={focused} glyph="🍅" /> }} />
      <Tabs.Screen name="wellbeing" options={{ title: "Mieux-être", tabBarIcon: ({ focused }) => <TabIcon focused={focused} glyph="💚" /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarIcon: ({ focused }) => <TabIcon focused={focused} glyph="✨" /> }} />
    </Tabs>
  );
}
