import React, { useEffect, useState } from "react";
import { ScrollView, Text, View, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/theme";
import { Card, Button, Chip } from "@/src/components/ui";
import { db, today, type FocusSession } from "@/src/lib/storage";
import { fonts } from "@/src/theme/tokens";

const FOCUS_MIN = 25;
const BREAK_MIN = 5;

/** Mode Focus / Pomodoro + entrée Focus Party (présence réelle partagée). */
export default function FocusScreen() {
  const { c, accent } = useTheme();
  const router = useRouter();
  const [seconds, setSeconds] = useState(FOCUS_MIN * 60);
  const [running, setRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessions, setSessions] = useState<FocusSession[]>([]);

  useEffect(() => {
    db.getFocus().then(setSessions);
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          // Session terminée → enregistrement bienveillant (aucune pénalité)
          const minutes = isBreak ? BREAK_MIN : FOCUS_MIN;
          const session: FocusSession = { id: Math.random().toString(36), date: today(), minutes, kind: isBreak ? "pause" : "focus" };
          db.saveFocus([session, ...sessions]);
          setSessions((prev) => [session, ...prev]);
          setIsBreak(!isBreak);
          setRunning(false);
          return (isBreak ? FOCUS_MIN : BREAK_MIN) * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, isBreak, sessions]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const todayMinutes = sessions.filter((s) => s.date === today() && s.kind === "focus").reduce((a, s) => a + s.minutes, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: c.textPrimary }]}>Focus</Text>
        <Text style={{ color: c.textSecondary, fontSize: 14, marginTop: -8 }}>
          {todayMinutes > 0 ? `${todayMinutes} minutes de focus aujourd'hui — bravo. 🌿` : "25 minutes, une pause, on recommence."}
        </Text>

        {/* Minuteur */}
        <Card style={styles.timerCard}>
          <Chip label={isBreak ? "Pause 🌿" : "Focus 🍅"} tone={isBreak ? "success" : "accent"} />
          <Text style={[styles.timer, { color: c.textPrimary }]}>
            {mm}:{ss}
          </Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
            <Button title={running ? "Pause" : isBreak ? "Commencer la pause" : "Commencer"} onPress={() => setRunning(!running)} style={{ flex: 1 }} size="lg" />
            <Button
              title="↺"
              onPress={() => {
                setRunning(false);
                setSeconds((isBreak ? BREAK_MIN : FOCUS_MIN) * 60);
              }}
              variant="secondary"
              size="lg"
            />
          </View>
          <Text style={{ color: c.textMuted, fontSize: 12, textAlign: "center", marginTop: 14 }}>
            Les pauses comptent aussi. Aucune pénalité si tu t'arrêtes.
          </Text>
        </Card>

        {/* Focus Party */}
        <Card style={{ gap: 10 }}>
          <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>Focus Party 👥</Text>
          <Text style={{ color: c.textSecondary, fontSize: 13, lineHeight: 19 }}>
            Étudie en présence silencieuse de vrais amis : chacun voit que l'autre travaille, sans caméra ni micro.
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Chip label="Groupes fermés uniquement" tone="default" />
            <Chip label="Zéro jugement" tone="success" />
          </View>
          <Button title="Rejoindre ou créer une salle" variant="secondary" onPress={() => router.push("/focus-party")} />
        </Card>

        {/* Séances récentes */}
        <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>Séances récentes</Text>
        {sessions.length === 0 ? (
          <Card style={styles.empty}>
            <Text style={{ color: c.textSecondary, textAlign: "center" }}>Ta première session de focus t'attend — sans pression.</Text>
          </Card>
        ) : (
          sessions.slice(0, 5).map((s, i) => (
            <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.borderSubtle }}>
              <Text style={{ color: c.textSecondary, fontSize: 13 }}>
                {s.kind === "focus" ? "🍅 Focus" : "🌿 Pause"} · {s.minutes} min
              </Text>
              <Text style={{ color: c.textMuted, fontSize: 13 }}>{s.date}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, gap: 14 },
  title: { fontSize: 30, fontWeight: "700", fontFamily: fonts.display, letterSpacing: -0.5 },
  timerCard: { alignItems: "center", paddingVertical: 28 },
  timer: { fontSize: 64, fontWeight: "700", fontFamily: fonts.display, marginTop: 12, fontVariant: ["tabular-nums"] },
  sectionTitle: { fontSize: 17, fontWeight: "700", fontFamily: fonts.display, marginTop: 8 },
  empty: { padding: 20, alignItems: "center" },
});
