import React, { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/src/theme";
import { Card, Chip, SparkAvatar, Button } from "@/src/components/ui";
import { db, today, type Task, type SparkState } from "@/src/lib/storage";
import { radius, fonts } from "@/src/theme/tokens";

/** Vue « Aujourd'hui » — répond à « qu'est-ce que je fais maintenant ? ». */
export default function TodayScreen() {
  const { c, accent } = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [focusMinutes, setFocusMinutes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [spark, setSpark] = useState<SparkState>({ level: 12, aura: "calme" });

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const [t, f, s] = await Promise.all([db.getTasks(), db.getFocus(), db.getSpark()]);
        if (!active) return;
        setTasks(t.filter((x) => !x.due || x.due === today()));
        setFocusMinutes(f.filter((x) => x.date === today() && x.kind === "focus").reduce((a, x) => a + x.minutes, 0));
        // Streak bienveillant : jamais négatif, jamais affiché comme « perdu »
        const days = new Set(f.map((x) => x.date));
        let streak = 0;
        const d = new Date();
        while (days.has(d.toISOString().slice(0, 10))) {
          streak += 1;
          d.setDate(d.getDate() - 1);
        }
        setStreak(streak);
        setSpark(s);
      })();
      return () => {
        active = false;
      };
    }, []),
  );

  const done = tasks.filter((t) => t.done).length;
  const now = new Date();
  const greeting = now.getHours() < 12 ? "Bonjour" : now.getHours() < 18 ? "Bon après-midi" : "Bonsoir";
  const auraText = spark.aura === "rayonnant" ? "Il rayonne grâce à toi ✨" : spark.aura === "concentre" ? "Il est concentré, comme toi." : "Il t'attend, sans pression.";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.date, { color: c.textMuted }]}>
          {now.toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long" })}
        </Text>
        <Text style={[styles.title, { color: c.textPrimary }]}>{greeting} 👋</Text>

        {/* Spark + stats */}
        <Card style={styles.sparkCard}>
          <SparkAvatar size={64} aura={spark.aura} level={spark.level} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: c.textPrimary, fontWeight: "600", fontSize: 16, fontFamily: fonts.display }}>Spark</Text>
            <Text style={{ color: c.textSecondary, fontSize: 13 }}>{auraText}</Text>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.10)", overflow: "hidden", marginTop: 4 }}>
              <View style={{ width: `${spark.level}%`, height: "100%", borderRadius: 3, backgroundColor: accent }} />
            </View>
          </View>
        </Card>

        {/* Stats rapides */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: c.textPrimary }]}>{done}/{tasks.length}</Text>
            <Text style={[styles.statLabel, { color: c.textSecondary }]}>tâches faites</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: c.textPrimary }]}>{focusMinutes} min</Text>
            <Text style={[styles.statLabel, { color: c.textSecondary }]}>de focus</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: c.textPrimary }]}>{streak} j</Text>
            <Text style={[styles.statLabel, { color: c.textSecondary }]}>de série douce</Text>
          </Card>
        </View>

        {/* Tâches du jour */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>Aujourd'hui</Text>
          <Chip label={tasks.length === 0 ? "Libre 🌿" : `${done}/${tasks.length}`} tone={done === tasks.length && tasks.length > 0 ? "success" : "default"} />
        </View>
        {tasks.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={{ fontSize: 28, textAlign: "center" }}>🌱</Text>
            <Text style={{ color: c.textPrimary, fontWeight: "600", textAlign: "center", marginTop: 8 }}>Aucune tâche pour l'instant.</Text>
            <Text style={{ color: c.textSecondary, textAlign: "center", marginTop: 4, fontSize: 13 }}>
              Crée ta première tâche — 30 secondes suffisent.
            </Text>
            <View style={{ marginTop: 12 }}>
              <Button title="Ajouter une tâche" onPress={() => {}} size="sm" />
            </View>
          </Card>
        ) : (
          tasks.map((t) => (
            <Card key={t.id} style={styles.taskCard}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: t.done ? c.successMint : c.borderSubtle,
                    backgroundColor: t.done ? "rgba(61,220,151,0.15)" : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {t.done ? <Text style={{ color: c.successMint, fontSize: 13 }}>✓</Text> : null}
                </View>
                <Text
                  style={{
                    flex: 1,
                    color: t.done ? c.textMuted : c.textPrimary,
                    textDecorationLine: t.done ? "line-through" : "none",
                    fontSize: 15,
                  }}
                >
                  {t.title}
                </Text>
                {t.course ? <Chip label={t.course} tone="accent" /> : null}
              </View>
            </Card>
          ))
        )}

        {/* Humeur */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>Comment tu te sens ?</Text>
        </View>
        <Card>
          <Text style={{ color: c.textSecondary, fontSize: 22, textAlign: "center", letterSpacing: 8 }}>😄 🙂 😌 😐 😔 😰</Text>
          <Text style={{ color: c.textMuted, fontSize: 12, textAlign: "center", marginTop: 8 }}>
            Un tap, c'est tout. Jamais obligatoire, jamais culpabilisant.
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, gap: 14 },
  date: { fontSize: 13, fontWeight: "600", textTransform: "capitalize" },
  title: { fontSize: 30, fontWeight: "700", fontFamily: fonts.display, letterSpacing: -0.5 },
  sparkCard: { flexDirection: "row", alignItems: "center", gap: 16 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, padding: 14, alignItems: "center" },
  statValue: { fontSize: 20, fontWeight: "700", fontFamily: fonts.display },
  statLabel: { fontSize: 11, marginTop: 2, textAlign: "center" },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  sectionTitle: { fontSize: 19, fontWeight: "700", fontFamily: fonts.display },
  taskCard: { padding: 14 },
  emptyCard: { padding: 28, alignItems: "center", borderStyle: "dashed" },
});
