import React from "react";
import { Text, View, StyleSheet, ScrollView, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/theme";
import { Card, Chip } from "@/src/components/ui";
import { helpResources } from "@/src/lib/storage";
import { fonts } from "@/src/theme/tokens";

/** Lignes d'écoute jeunesse — toujours accessibles, jamais cachées. */
export default function ResourcesScreen() {
  const { c, accent } = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={[styles.title, { color: c.textPrimary }]}>Ressources d'aide</Text>
          <Text style={{ color: c.textMuted, fontSize: 13 }} onPress={() => router.back()}>Fermer ✕</Text>
        </View>
        <Text style={{ color: c.textSecondary, fontSize: 14, marginTop: 4, lineHeight: 20 }}>
          Si ça ne va pas, parler à un humain fait une vraie différence. Ces lignes sont gratuites, confidentielles et disponibles selon ta région.
        </Text>

        {helpResources.map((r, i) => (
          <Card key={i} style={{ gap: 6, marginTop: 12 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ color: c.textPrimary, fontSize: 16, fontWeight: "700" }}>{r.name}</Text>
              <Chip label={r.region} tone={i < 2 ? "success" : "default"} />
            </View>
            <Text style={{ color: c.textSecondary, fontSize: 13 }}>{r.note}</Text>
            <Text
              style={{ color: accent, fontSize: 16, fontWeight: "700", marginTop: 4 }}
              onPress={() => Linking.openURL(`tel:${r.phone.replace(/\s/g, "")}`)}
            >
              {r.phone}
            </Text>
          </Card>
        ))}

        <Card style={{ gap: 8, marginTop: 16 }}>
          <Text style={{ color: c.textPrimary, fontWeight: "700", fontFamily: fonts.display, fontSize: 16 }}>En cas d'urgence vitale</Text>
          <Text style={{ color: c.textSecondary, fontSize: 14, lineHeight: 20 }}>
            Compose le 911 (Amérique du Nord) ou le 112 (Europe) immédiatement. Legazy n'est pas un service d'urgence — et ne prétend jamais l'être.
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: "700", fontFamily: fonts.display, letterSpacing: -0.4 },
});
