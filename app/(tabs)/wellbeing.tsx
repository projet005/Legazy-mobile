import React, { useState } from "react";
import { ScrollView, Text, TextInput, View, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/src/theme";
import { Card, Button, Chip } from "@/src/components/ui";
import { db, uid, today } from "@/src/lib/storage";
import { fonts } from "@/src/theme/tokens";

const EMOJIS = ["😄", "🙂", "😌", "😐", "😔", "😰"];
const PROMPTS = [
  "Une chose qui s'est bien passée aujourd'hui…",
  "Qu'est-ce qui pèse sur mes épaules ?",
  "De quoi suis-je reconnaissant·e ?",
  "Qu'est-ce que je veux retenir de cette journée ?",
];

/** Mieux-être : humeur, journal guidé, respirations, ressources d'aide. */
export default function WellbeingScreen() {
  const { c, accent } = useTheme();
  const router = useRouter();
  const [moodNote, setMoodNote] = useState("");
  const [prompt, setPrompt] = useState(PROMPTS[0]);
  const [journalText, setJournalText] = useState("");
  const [breathing, setBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState(0);
  const [saved, setSaved] = useState(false);

  async function pickMood(emoji: string) {
    const moods = await db.getMoods();
    await db.saveMoods([{ id: uid(), date: today(), emoji, note: moodNote.trim() || undefined }, ...moods.filter((m) => m.date !== today())]);
    const s = await db.getSpark();
    await db.saveSpark({ ...s, level: Math.min(100, s.level + 2), aura: s.level >= 66 ? "rayonnant" : s.level >= 33 ? "concentre" : "calme" });
    setMoodNote("");
  }

  async function saveJournal() {
    if (!journalText.trim()) return;
    const j = await db.getJournal();
    await db.saveJournal([{ id: uid(), date: today(), prompt, text: journalText.trim() }, ...j]);
    setJournalText("");
    setPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  // Micro-exercice de respiration : 4-7-8 simplifié (inspire 4 s, expire 6 s)
  function startBreathing() {
    setBreathing(true);
    setBreathPhase(0);
    setTimeout(() => setBreathPhase(1), 4000);
    setTimeout(() => {
      setBreathPhase(2);
      setTimeout(() => setBreathing(false), 6000);
    }, 10000);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bgBase }} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: c.textPrimary }]}>Mieux-être</Text>
        <Text style={{ color: c.textSecondary, fontSize: 14, marginTop: -8 }}>Court, doux, jamais obligatoire.</Text>

        {/* Humeur */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>Check-in d'humeur</Text>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            {EMOJIS.map((e) => (
              <Pressable key={e} onPress={() => pickMood(e)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, transform: [{ scale: pressed ? 0.9 : 1 }] })}>
                <Text style={{ fontSize: 26 }}>{e}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={moodNote}
            onChangeText={setMoodNote}
            placeholder="Note optionnelle (2 secondes)…"
            placeholderTextColor={c.textMuted}
            style={{
              borderWidth: 1,
              borderColor: c.borderSubtle,
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 10,
              color: c.textPrimary,
              fontSize: 14,
              backgroundColor: "rgba(255,255,255,0.04)",
            }}
          />
          <Text style={{ color: c.textMuted, fontSize: 11 }}>Si tu ne le fais pas, rien ne se passe — c'est voulu.</Text>
        </Card>

        {/* Journal */}
        <Card style={{ gap: 10 }}>
          <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>Journal guidé</Text>
          <View style={{ borderRadius: 12, padding: 12, backgroundColor: "rgba(255,255,255,0.04)", borderWidth: 1, borderColor: c.borderSubtle }}>
            <Text style={{ color: c.textSecondary, fontStyle: "italic", fontSize: 14 }}>{prompt}</Text>
          </View>
          <TextInput
            value={journalText}
            onChangeText={setJournalText}
            placeholder="Écris ce qui te passe par la tête. C'est privé."
            placeholderTextColor={c.textMuted}
            multiline
            numberOfLines={4}
            style={{
              borderWidth: 1,
              borderColor: c.borderSubtle,
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 12,
              color: c.textPrimary,
              fontSize: 14,
              minHeight: 90,
              textAlignVertical: "top",
              backgroundColor: "rgba(255,255,255,0.04)",
            }}
          />
          <Button title={saved ? "Enregistré ✓" : "Enregistrer"} variant="secondary" onPress={saveJournal} disabled={!journalText.trim()} />
          <Text style={{ color: c.textMuted, fontSize: 11 }}>Privé par défaut, protégé, jamais partagé sans ton choix.</Text>
        </Card>

        {/* Respirations */}
        <Card style={{ gap: 10, alignItems: "center" }}>
          <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>Respirations guidées</Text>
          {!breathing ? (
            <>
              <Text style={{ color: c.textSecondary, fontSize: 13, textAlign: "center" }}>
                2 minutes pour ralentir. Inspire 4 secondes, expire 6 secondes. Entre deux cours, avant un examen.
              </Text>
              <Button title="Commencer (2 min)" onPress={startBreathing} variant="success" />
            </>
          ) : (
            <View style={{ width: 160, height: 160, borderRadius: 80, borderWidth: 2, borderColor: c.successMint, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: c.successMint, fontSize: 18, fontWeight: "700" }}>{breathPhase === 1 ? "Expire…" : "Inspire…"}</Text>
            </View>
          )}
        </Card>

        {/* Ressources */}
        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: c.textPrimary, fontSize: 17, fontWeight: "700", fontFamily: fonts.display }}>Ressources d'aide</Text>
            <Chip label="Toujours accessible" tone="success" />
          </View>
          <Text style={{ color: c.textSecondary, fontSize: 13 }}>
            Des lignes d'écoute humaines, adaptées à ta région. Jamais cachées, jamais payantes.
          </Text>
          <Button title="Voir les lignes d'écoute" variant="secondary" onPress={() => router.push("/resources")} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, gap: 14 },
  title: { fontSize: 30, fontWeight: "700", fontFamily: fonts.display, letterSpacing: -0.5 },
});
