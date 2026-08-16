import React, { useEffect, useState } from "react";
import { Text, View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/theme";
import { Card, Button, Chip, SparkAvatar } from "@/src/components/ui";
import { supabase, isDemoMode } from "@/src/lib/supabase";
import { fonts } from "@/src/theme/tokens";

/**
 * Focus Party — coaccountability en direct.
 * Production : présence temps réel via Supabase Realtime (channel `focus_party:<id>`,
 * présence par user_id, aucune caméra/micro). Mode démo : présence simulée locale.
 */
export default function FocusPartyScreen() {
  const { c } = useTheme();
  const router = useRouter();
  const [members, setMembers] = useState<{ id: string; name: string; working: boolean }[]>([]);
  const [partyId] = useState(() => "demo-" + Math.random().toString(36).slice(2, 8));

  useEffect(() => {
    const client = supabase;
    if (!isDemoMode && client) {
      const channel = client.channel(`focus_party:${partyId}`);
      channel
        .on("presence", { event: "sync" }, () => {
          const state = channel.presenceState();
          const list = Object.values(state).flatMap((v) => v as unknown as { id: string; name: string; working: boolean }[]);
          setMembers(list);
        })
        .subscribe(async (status) => {
          if (status === "SUBSCRIBED") {
            await channel.track({ id: "moi", name: "Toi", working: true });
          }
        });
      return () => {
        client.removeChannel(channel);
      };
    }
    // Démo : 2 amis présents (simulation)
    setMembers([
      { id: "a", name: "Camille", working: true },
      { id: "b", name: "Noah", working: false },
    ]);
    return undefined;
  }, [partyId]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }}>
      <View style={styles.container}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={[styles.title, { color: c.textPrimary }]}>Focus Party</Text>
          <Text style={{ color: c.textMuted, fontSize: 13 }} onPress={() => router.back()}>Fermer ✕</Text>
        </View>
        <Text style={{ color: c.textSecondary, fontSize: 14, marginTop: 4 }}>Salle #{partyId} — présence silencieuse, zéro caméra requise.</Text>

        <Card style={{ marginTop: 20, gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Chip label={`${members.length} présent·e·s`} tone="success" />
            <Chip label="En direct" tone="accent" />
          </View>
          {members.map((m) => (
            <View key={m.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 }}>
              <SparkAvatar size={36} aura={m.working ? "concentre" : "calme"} />
              <Text style={{ color: c.textPrimary, fontSize: 15, flex: 1 }}>{m.name}</Text>
              <Text style={{ color: m.working ? c.successMint : c.textMuted, fontSize: 13 }}>
                {m.working ? "● travaille" : "○ en pause"}
              </Text>
            </View>
          ))}
        </Card>

        <Card style={{ marginTop: 14, gap: 8 }}>
          <Text style={{ color: c.textPrimary, fontWeight: "700", fontFamily: fonts.display, fontSize: 16 }}>Les règles d'or</Text>
          <Text style={{ color: c.textSecondary, fontSize: 13, lineHeight: 19 }}>
            1. Durée courte (25–50 min) · 2. Objectifs annoncés au début · 3. Zéro jugement si quelqu'un part tôt · 4. On célèbre à la fin, sans compétition.
          </Text>
        </Card>

        <View style={{ marginTop: 20, gap: 10 }}>
          <Button title="Lancer mon minuteur 25 min" size="lg" onPress={() => router.back()} />
          <Button title="Inviter des amis (groupe fermé)" variant="secondary" onPress={() => router.back()} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 26, fontWeight: "700", fontFamily: fonts.display, letterSpacing: -0.4 },
});
