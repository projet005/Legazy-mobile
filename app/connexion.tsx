import React, { useState } from "react";
import { Alert, Text, View, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/theme";
import { Card, Button, Field } from "@/src/components/ui";
import { db } from "@/src/lib/storage";
import { isDemoMode, supabase } from "@/src/lib/supabase";
import { fonts } from "@/src/theme/tokens";

export default function ConnexionScreen() {
  const { c } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setError(null);
    try {
      if (isDemoMode || !supabase) {
        await db.saveUser({ email: email.trim() || "demo@legazy.app", name: (email.split("@")[0] || "Toi").trim() || "Toi", birthDate: "2004-01-01", createdAt: new Date().toISOString() });
        router.back();
        return;
      }
      const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (e) throw e;
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible.");
    }
  }

  async function signInWithGoogle() {
    setError(null);
    if (isDemoMode || !supabase) {
      Alert.alert(
        "Mode démo",
        "La connexion Google s'active avec la synchronisation Supabase. En attendant, connecte-toi avec ton courriel — le compte reste local à cet appareil.",
      );
      return;
    }
    const { error: e } = await supabase.auth.signInWithOAuth({ provider: "google" });
    if (e) setError(e.message);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <View style={styles.container}>
          <Text style={[styles.title, { color: c.textPrimary }]}>Bon retour 👋</Text>
          <Text style={{ color: c.textSecondary, marginTop: 4 }}>Ton compte fonctionne sur mobile, PC et web.</Text>
          <Card style={{ gap: 14, marginTop: 20 }}>
            <Field label="Adresse courriel" value={email} onChangeText={setEmail} placeholder="toi@exemple.com" keyboardType="email-address" autoCapitalize="none" />
            <Field label="Mot de passe" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
            {error ? <Text style={{ color: c.dangerSoft, fontSize: 13 }}>{error}</Text> : null}
            <Button title="Se connecter" onPress={signIn} size="lg" />
            <Button title="Continuer avec Google" variant="secondary" onPress={signInWithGoogle} />
            <Text style={{ color: c.textMuted, fontSize: 12, textAlign: "center" }}>
              {isDemoMode ? "Mode démo : le compte est local à cet appareil." : ""}
            </Text>
          </Card>
          <View style={{ marginTop: 16, alignItems: "center" }}>
            <Text style={{ color: c.textSecondary, fontSize: 14 }}>
              Pas encore de compte ? <Text style={{ color: c.accentIndigo, fontWeight: "700" }} onPress={() => router.replace("/inscription")}>Créer un compte</Text>
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  title: { fontSize: 30, fontWeight: "700", fontFamily: fonts.display, letterSpacing: -0.5 },
});
