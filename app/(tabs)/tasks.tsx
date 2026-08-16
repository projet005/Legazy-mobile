import React, { useCallback, useState } from "react";
import { ScrollView, Text, TextInput, View, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/src/theme";
import { Card, Button, Chip, Field } from "@/src/components/ui";
import { db, uid, today, type Task } from "@/src/lib/storage";
import { fonts, radius } from "@/src/theme/tokens";

/**
 * Tâches + sous-étapes. Le « planificateur IA » (découpage en sous-étapes)
 * est proposé ici en version locale : il découpe une phrase de devoir en
 * étapes génériques, sans jamais se présenter comme un ami. En production,
 * ces suggestions viennent d'une fonction Edge Supabase (cf. SUPABASE_SETUP.md).
 */
const IA_SUGGESTIONS = [
  "Comprendre la consigne et rassembler les infos",
  "Faire un plan rapide (5 min)",
  "Première partie — 25 min de focus",
  "Pause 5 min",
  "Deuxième partie — 25 min de focus",
  "Relire et finaliser",
];

function splitByAI(title: string): string[] {
  // Simple heuristique locale : si la tâche est longue, on propose un découpage.
  return title.length > 40 ? IA_SUGGESTIONS : [];
}

export default function TasksScreen() {
  const { c, accent } = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [subInput, setSubInput] = useState<Record<string, string>>({});
  const [aiTaskId, setAiTaskId] = useState<string | null>(null);

  const reload = useCallback(async () => setTasks(await db.getTasks()), []);
  useFocusEffect(useCallback(() => void reload(), [reload]));

  async function addTask() {
    if (!title.trim()) return;
    const task: Task = { id: uid(), title: title.trim(), course: course.trim() || undefined, due: today(), done: false, subtasks: [], createdAt: new Date().toISOString() };
    const steps = splitByAI(task.title);
    if (steps.length > 0) {
      task.subtasks = steps.map((s) => ({ id: uid(), title: s, done: false }));
      setAiTaskId(task.id);
    }
    await db.saveTasks([task, ...tasks]);
    setTitle("");
    setCourse("");
    await reload();
  }

  async function toggle(id: string) {
    await db.saveTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
    await reload();
  }

  async function addSubtask(taskId: string) {
    const v = (subInput[taskId] || "").trim();
    if (!v) return;
    await db.saveTasks(
      tasks.map((t) => (t.id === taskId ? { ...t, subtasks: [...t.subtasks, { id: uid(), title: v, done: false }] } : t)),
    );
    setSubInput({ ...subInput, [taskId]: "" });
    await reload();
  }

  async function toggleSubtask(taskId: string, subId: string) {
    await db.saveTasks(
      tasks.map((t) =>
        t.id === taskId ? { ...t, subtasks: t.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)) } : t,
      ),
    );
    await reload();
  }

  async function removeTask(id: string) {
    await db.saveTasks(tasks.filter((t) => t.id !== id));
    await reload();
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: c.textPrimary }]}>Tâches</Text>
        <Text style={{ color: c.textSecondary, fontSize: 14, marginTop: -8 }}>Devoirs, projets, vie quotidienne — tout au même endroit.</Text>

        <Card style={{ gap: 12 }}>
          <Field label="Nouvelle tâche" value={title} onChangeText={setTitle} placeholder="Ex. : rédiger le rapport de sciences" />
          <Field label="Cours (optionnel)" value={course} onChangeText={setCourse} placeholder="Ex. : Sciences" />
          <Button title="Ajouter" onPress={addTask} disabled={!title.trim()} />
          <Text style={{ color: c.textMuted, fontSize: 12 }}>
            Astuce : les tâches longues sont automatiquement découpées en sous-étapes par le planificateur IA — un outil, pas un ami.
          </Text>
        </Card>

        {tasks.length === 0 ? (
          <Card style={styles.empty}>
            <Text style={{ fontSize: 28, textAlign: "center" }}>🗂️</Text>
            <Text style={{ color: c.textPrimary, fontWeight: "600", textAlign: "center", marginTop: 8 }}>Aucune tâche pour l'instant.</Text>
            <Text style={{ color: c.textSecondary, textAlign: "center", marginTop: 4, fontSize: 13 }}>
              Ajoute ton premier devoir, l'IA t'aidera à le découper.
            </Text>
          </Card>
        ) : (
          tasks.map((t) => (
            <Card key={t.id} style={styles.taskCard}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 13,
                    borderWidth: 1.5,
                    borderColor: t.done ? c.successMint : c.borderSubtle,
                    backgroundColor: t.done ? "rgba(61,220,151,0.15)" : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {t.done ? <Text style={{ color: c.successMint }}>✓</Text> : null}
                </View>
                <Text style={{ flex: 1, color: t.done ? c.textMuted : c.textPrimary, fontSize: 15, textDecorationLine: t.done ? "line-through" : "none" }}>
                  {t.title}
                </Text>
                <Text onPress={() => removeTask(t.id)} style={{ color: c.textMuted, fontSize: 15, padding: 4 }}>
                  ✕
                </Text>
              </View>

              {aiTaskId === t.id ? (
                <View style={{ marginTop: 10, borderRadius: radius.md, padding: 12, backgroundColor: `${accent}14`, borderColor: `${accent}40`, borderWidth: 1 }}>
                  <Text style={{ color: accent, fontSize: 12, fontWeight: "700" }}>Coach IA Legazy (outil)</Text>
                  <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 4 }}>
                    Voici un découpage possible — tu restes maître·sse de ton plan :
                  </Text>
                </View>
              ) : null}

              {t.subtasks.length > 0 ? (
                <View style={{ marginTop: 10, gap: 6 }}>
                  {t.subtasks.map((s) => (
                    <View key={s.id} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                      <Text onPress={() => toggleSubtask(t.id, s.id)} style={{ color: s.done ? c.successMint : c.textMuted, fontSize: 15 }}>
                        {s.done ? "◉" : "○"}
                      </Text>
                      <Text style={{ color: s.done ? c.textMuted : c.textSecondary, fontSize: 13, textDecorationLine: s.done ? "line-through" : "none" }}>
                        {s.title}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}

              <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
                <TextInput
                  value={subInput[t.id] || ""}
                  onChangeText={(v) => setSubInput({ ...subInput, [t.id]: v })}
                  placeholder="Sous-étape…"
                  placeholderTextColor={c.textMuted}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: c.borderSubtle,
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    color: c.textPrimary,
                    fontSize: 13,
                    backgroundColor: "rgba(255,255,255,0.03)",
                  }}
                />
                <Button title="+" onPress={() => addSubtask(t.id)} size="sm" variant="secondary" />
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, gap: 14 },
  title: { fontSize: 30, fontWeight: "700", fontFamily: fonts.display, letterSpacing: -0.5 },
  empty: { padding: 28, alignItems: "center", borderStyle: "dashed" },
  taskCard: { padding: 16 },
});
