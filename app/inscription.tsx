import React, { useState } from "react";
import { Text, View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/theme";
import { Card, Button, Field } from "@/src/components/ui";
import { db } from "@/src/lib/storage";
import { isDemoMode, supabase } from "@/src/lib/supabase";
import { fonts } from "@/src/theme/tokens";

function maxBirthDate(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 13);
  return d.toISOString().slice(0, 10);
}

/** Inscription avec date de naissance (obligatoire) → réglages prudents si < 18 ans. */
export default function InscriptionScreen() {
  const { c, accent } = useTheme();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  const age = birthDate ? new Date().getFullYear() - new Date(birthDate).getFullYear() : null;
  const minor = age !== null && age < 18;

  async function signUp() {
    setError(null);
    if (!birthDate) return setError("Indique ta date de naissance pour adapter tes réglages.");
    if (birthDate > maxBirthDate()) return setError("Legazy est conçu pour les 13 ans et plus.");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    try {
      if (isDemoMode || !supabase) {
        await db.saveUser({ email: email.trim(), name: name.trim() || "Toi", birthDate, createdAt: new Date().toISOString() });
        router.replace("/onboarding");
        return;
      }
      const { error: e } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: name.trim(), birth_date: birthDate } },
      });
      if (e) throw e;
      router.replace("/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Inscription impossible.");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: c.textPrimary }]}>Créer ton compte</Text>
          <Text style={{ color: c.textSecondary, marginTop: 4 }}>Un seul compte pour l'app mobile, le logiciel PC et le web.</Text>
          <Card style={{ gap: 14, marginTop: 20 }}>
            <Field label="Prénom ou surnom" value={name} onChangeText={setName} placeholder="Alex" />
            <Field label="Adresse courriel" value={email} onChangeText={setEmail} placeholder="toi@exemple.com" keyboardType="email-address" autoCapitalize="none" />
            <Field label="Mot de passe" value={password} onChangeText={setPassword} placeholder="8 caractères minimum" secureTextEntry />
            <Field label="Date de naissance" value={birthDate} onChangeText={setBirthDate} placeholder="AAAA-MM-JJ" maxLength={10} />
            {minor ? (
              <Text style={{ color: accent, fontSize: 12, lineHeight: 17 }}>
                🛡️ Moins de 18 ans : réglages prudents automatiques (groupes fermés uniquement, profil non public).
              </Text>
            ) : null}
            {error ? <Text style={{ color: c.dangerSoft, fontSize: 13 }}>{error}</Text> : null}
            <Button title="Créer mon compte" onPress={signUp} size="lg" />
            <Text style={{ color: c.textMuted, fontSize: 11, textAlign: "center", lineHeight: 16 }}>
              Aucune donnée vendue. Conditions d'utilisation et politique de confidentialité disponibles sur legazy.app.
            </Text>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 30, fontWeight: "700", fontFamily: fonts.display, letterSpacing: -0.5, marginTop: 20 },
});
