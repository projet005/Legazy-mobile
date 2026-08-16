import React, { useState } from "react";
import { Text, View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Pressable, Linking } from "react-native";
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

/** Âge exact en années à une date donnée. */
function ageAt(birthDate: string, now = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(d.getTime())) return null;
  let age = now.getFullYear() - d.getFullYear();
  const mo = now.getMonth() - d.getMonth();
  if (mo < 0 || (mo === 0 && now.getDate() < d.getDate())) age -= 1;
  return age;
}

/** Inscription avec date de naissance (obligatoire) → réglages prudents si < 18 ans, consentement parental si < 14 ans. */
export default function InscriptionScreen() {
  const { c, accent } = useTheme();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [parentalConsent, setParentalConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const age = birthDate ? ageAt(birthDate) : null;
  const minor = age !== null && age < 18;
  const under14 = age !== null && age < 14;

  async function signUp() {
    setError(null);
    if (!birthDate) return setError("Indique ta date de naissance (AAAA-MM-JJ) pour adapter tes réglages.");
    if (age === null) return setError("La date de naissance doit être au format AAAA-MM-JJ.");
    if (birthDate > maxBirthDate()) return setError("Legazy est conçu pour les 13 ans et plus.");
    if (under14 && !parentalConsent)
      return setError("Un parent ou un tuteur doit donner son accord (obligatoire au Québec pour les moins de 14 ans).");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    try {
      if (isDemoMode || !supabase) {
        await db.saveUser({ email: email.trim(), name: name.trim() || "Toi", birthDate, createdAt: new Date().toISOString() });
        if (parentalConsent) {
          const st = await db.getSettings();
          await db.saveSettings({ ...st, parentalConsent: true });
        }
        router.replace("/onboarding");
        return;
      }
      const { error: e } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
            birth_date: birthDate,
            parental_consent: parentalConsent || null,
          },
        },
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
            <Field label="Date de naissance" value={birthDate} onChangeText={setBirthDate} placeholder="AAAA-MM-JJ" maxLength={10} autoCapitalize="none" />
            {under14 ? (
              <View style={{ gap: 8 }}>
                <Text style={{ color: accent, fontSize: 12, lineHeight: 17 }}>
                  🧑‍⚖️ Tu as moins de 14 ans : la loi québécoise (Loi 25) exige l'accord d'un parent ou d'un tuteur pour créer un compte.
                </Text>
                <Pressable
                  onPress={() => setParentalConsent(!parentalConsent)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: parentalConsent }}
                  style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}
                >
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 6,
                      borderWidth: 1.5,
                      borderColor: parentalConsent ? accent : c.textMuted,
                      backgroundColor: parentalConsent ? accent : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                      marginTop: 1,
                    }}
                  >
                    {parentalConsent ? <Text style={{ color: "#0E0E13", fontSize: 12, fontWeight: "700" }}>✓</Text> : null}
                  </View>
                  <Text style={{ color: c.textSecondary, fontSize: 12, lineHeight: 17, flex: 1 }}>
                    Mon parent ou mon tuteur a donné son accord pour que j'utilise Legazy.
                  </Text>
                </Pressable>
              </View>
            ) : null}
            {minor && !under14 ? (
              <Text style={{ color: accent, fontSize: 12, lineHeight: 17 }}>
                🛡️ Moins de 18 ans : réglages prudents automatiques (groupes fermés uniquement, profil non public).
              </Text>
            ) : null}
            {error ? <Text style={{ color: c.dangerSoft, fontSize: 13 }}>{error}</Text> : null}
            <Button title="Créer mon compte" onPress={signUp} size="lg" />
            <Text style={{ color: c.textMuted, fontSize: 11, textAlign: "center", lineHeight: 16 }}>
              Aucune donnée vendue. {""}
              <Text style={{ color: accent }} onPress={() => Linking.openURL("https://legazy.app/conditions")}>
                Conditions d'utilisation
              </Text>{" "}
              et{" "}
              <Text style={{ color: accent }} onPress={() => Linking.openURL("https://legazy.app/confidentialite")}>
                politique de confidentialité
              </Text>{" "}
              disponibles sur legazy.app.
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
