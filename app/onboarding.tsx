import React, { useState } from "react";
import { Text, View, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/theme";
import { Card, Button, Chip } from "@/src/components/ui";
import { fonts } from "@/src/theme/tokens";

const STEPS = [
  { emoji: "🗓️", title: "Organise ta vraie vie", text: "Cours, devoirs, travail, sport : l'IA découpe tes tâches et trouve des blocs réalistes." },
  { emoji: "🍅", title: "Reste concentré·e", text: "Minuteur focus, pauses qui comptent, Focus Party avec de vrais amis." },
  { emoji: "✨", title: "Spark grandit avec toi", text: "Un avatar cosmétique, jamais punitif. Rien à perdre, jamais." },
];

/** Onboarding : bienvenue + explication rapide + configuration initiale. */
export default function OnboardingScreen() {
  const { c } = useTheme();
  const router = useRouter();
  const [step, setStep] = useState(0);

  function next() {
    if (step < STEPS.length - 1) setStep(step + 1);
    else router.replace("/(tabs)");
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={{ flexDirection: "row", gap: 6, justifyContent: "center", marginBottom: 24 }}>
          {STEPS.map((_, i) => (
            <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: i <= step ? c.accentIndigo : c.borderSubtle }} />
          ))}
        </View>

        <Text style={{ fontSize: 44, textAlign: "center" }}>{STEPS[step].emoji}</Text>
        <Text style={[styles.title, { color: c.textPrimary }]}>{STEPS[step].title}</Text>
        <Text style={{ color: c.textSecondary, fontSize: 15, lineHeight: 22, textAlign: "center", marginTop: 8 }}>{STEPS[step].text}</Text>

        <View style={{ marginTop: 28, gap: 10 }}>
          <Button title={step === STEPS.length - 1 ? "C'est parti 🚀" : "Suivant"} onPress={next} size="lg" />
          {step < STEPS.length - 1 ? (
            <Button title="Passer" variant="ghost" onPress={() => router.replace("/(tabs)")} />
          ) : null}
        </View>

        <View style={{ marginTop: 20, flexDirection: "row", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          <Chip label="Un vrai outil, pas un faux ami" tone="accent" />
          <Chip label="Zéro dark pattern" tone="success" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 28, paddingBottom: 48, flexGrow: 1, justifyContent: "center" },
  title: { fontSize: 28, fontWeight: "700", fontFamily: fonts.display, textAlign: "center", marginTop: 16, letterSpacing: -0.4 },
});
