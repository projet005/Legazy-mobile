import React, { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, Share, Text, View, StyleSheet, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/theme";
import { Card, Button, SparkAvatar } from "@/src/components/ui";
import { db, helpResources, uid, type SparkState } from "@/src/lib/storage";
import { buildIcs } from "@/src/lib/ics";
import { fonts } from "@/src/theme/tokens";

/** Profil : compte, Spark, réglages (portail parental, thème, rappels), ressources. */
export default function ProfileScreen() {
  const { c, accent, mode, toggle } = useTheme();
  const router = useRouter();
  const [user, setUser] = useState<{ email: string; name: string; birthDate: string } | null>(null);
  const [spark, setSpark] = useState<SparkState>({ level: 12, aura: "calme" });
  const [settings, setSettings] = useState({ gentleBreak: true, reminders: true, parentalShare: false });

  const reload = useCallback(async () => {
    const [u, s, st] = await Promise.all([db.getUser(), db.getSpark(), db.getSettings()]);
    setUser(u);
    setSpark(s);
    setSettings({ gentleBreak: st.gentleBreak, reminders: st.reminders, parentalShare: st.parentalConsent === true });
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);

  async function updateSettings(patch: Partial<typeof settings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    await db.saveSettings({ theme: mode, gentleBreak: next.gentleBreak, reminders: next.reminders, parentalConsent: next.parentalShare });
  }

  const minor = user ? new Date().getFullYear() - new Date(user.birthDate).getFullYear() < 18 : false;

  async function exportIcs() {
    const tasks = await db.getTasks();
    if (tasks.length === 0) {
      Alert.alert("Rien à exporter", "Ajoute des tâches avant d'exporter ton agenda.");
      return;
    }
    const events = tasks.map((t, i) => ({
      uid: `${t.id || uid()}-${i}`,
      summary: t.title,
      start: new Date(),
      end: new Date(Date.now() + 25 * 60 * 1000),
    }));
    const ics = buildIcs(events);
    try {
      await Share.share({ message: ics, title: "Mon agenda Legazy (.ics)" });
    } catch {
      // partage annulé : pas une erreur
    }
  }

  function deleteAccount() {
    Alert.alert(
      "Supprimer ton compte ?",
      "Toutes tes données locales (tâches, humeur, journal, Spark) seront supprimées pour de bon. Tu confirmes ?",
      [
        { text: "Garder", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            await db.clearAll();
            setUser(null);
            setSpark({ level: 12, aura: "calme" });
            Alert.alert("C'est fait", "Ton compte et tes données ont été supprimés. Bonne chance pour la suite 💛");
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: c.textPrimary }]}>Profil</Text>

        {/* Spark */}
        <Card style={{ alignItems: "center", gap: 8 }}>
          <SparkAvatar size={80} aura={spark.aura} level={spark.level} />
          <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>
            Spark — {spark.aura === "rayonnant" ? "rayonnant ✨" : spark.aura === "concentre" ? "concentré" : "calme"}
          </Text>
          <Text style={{ color: c.textSecondary, fontSize: 13, textAlign: "center" }}>
            Cosmétique, non punitif : il n'y a rien à perdre, jamais.
          </Text>
        </Card>

        {/* Compte */}
        <Card style={{ gap: 10 }}>
          <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>Compte unique</Text>
          {user ? (
            <>
              <Text style={{ color: c.textSecondary, fontSize: 14 }}>{user.name} · {user.email}</Text>
              {minor ? (
                <Text style={{ color: accent, fontSize: 12 }}>
                  🛡️ Réglages prudents actifs (moins de 18 ans) : groupes fermés uniquement, profil non public.
                </Text>
              ) : null}
              <Button title="Se déconnecter" variant="secondary" onPress={() => db.clearUser().then(reload)} />
            </>
          ) : (
            <>
              <Text style={{ color: c.textSecondary, fontSize: 13 }}>
                Connecte-toi pour synchroniser tes données sur mobile, PC et web. En mode démo, tout reste sur cet appareil.
              </Text>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Button title="Se connecter" onPress={() => router.push("/connexion")} style={{ flex: 1 }} />
                <Button title="Créer un compte" variant="secondary" onPress={() => router.push("/inscription")} style={{ flex: 1 }} />
              </View>
            </>
          )}
        </Card>

        {/* Réglages */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>Réglages</Text>
          <Row label={`Mode ${mode === "dark" ? "sombre" : "clair"}`} onPress={toggle} value={mode === "dark" ? "Sombre" : "Clair"} />
          <RowSwitch label="Rappels bienveillants" value={settings.reminders} onChange={(v) => updateSettings({ reminders: v })} />
          <RowSwitch label="Rappel de pause après 60 min" value={settings.gentleBreak} onChange={(v) => updateSettings({ gentleBreak: v })} />
          {minor ? (
            <View style={{ gap: 6 }}>
              <RowSwitch
                label="Partager un résumé avec un adulte de confiance (optionnel)"
                value={settings.parentalShare}
                onChange={(v) => updateSettings({ parentalShare: v })}
              />
              <Text style={{ color: c.textMuted, fontSize: 11 }}>
                Résumé uniquement (régularité, tâches faites) — jamais le détail de ton journal. Désactivable à tout moment.
                {settings.parentalShare ? " L'invitation par courriel s'activera avec la synchronisation (Supabase)." : ""}
              </Text>
            </View>
          ) : null}
        </Card>

        {/* Données */}
        <Card style={{ gap: 10 }}>
          <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>Tes données</Text>
          <Text style={{ color: c.textSecondary, fontSize: 13 }}>Aucune donnée vendue. Export et suppression en quelques clics.</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button title="Exporter (.ics)" variant="secondary" onPress={exportIcs} style={{ flex: 1 }} />
            <Button title="Supprimer le compte" variant="secondary" onPress={deleteAccount} style={{ flex: 1 }} />
          </View>
        </Card>

        {/* Ressources */}
        <Card style={{ gap: 8 }}>
          <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>Besoin d'aide ?</Text>
          <Text style={{ color: c.textSecondary, fontSize: 13 }}>{helpResources[0].name} : {helpResources[0].phone} — {helpResources[0].note}</Text>
          <Button title="Toutes les lignes d'écoute" variant="secondary" onPress={() => router.push("/resources")} />
        </Card>

        <Text style={{ color: c.textMuted, fontSize: 11, textAlign: "center", marginTop: 8 }}>Legazy v0.1.0 · Fait au Québec · Loi 25 & RGPD</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <Text style={{ color: c.textSecondary, fontSize: 14 }}>{label}</Text>
      <Button title={value} variant="ghost" size="sm" onPress={onPress} />
    </View>
  );
}

function RowSwitch({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const { c, accent } = useTheme();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
      <Text style={{ color: c.textSecondary, fontSize: 14, flex: 1 }}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: accent, false: c.borderSubtle }} thumbColor={c.bgElevated} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, gap: 14 },
  title: { fontSize: 30, fontWeight: "700", fontFamily: fonts.display, letterSpacing: -0.5 },
});
