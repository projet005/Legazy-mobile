/**
 * Couche de persistance hors-ligne (AsyncStorage).
 * En mode démo : seule source de vérité.
 * En production : cache local + synchronisation avec Supabase au retour du réseau
 * (les mêmes tables existent côté serveur, cf. SUPABASE_SETUP.md).
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Task {
  id: string;
  title: string;
  due?: string;
  time?: string;
  course?: string;
  done: boolean;
  subtasks: { id: string; title: string; done: boolean }[];
  createdAt: string;
}

export interface MoodCheckin {
  id: string;
  date: string;
  emoji: string;
  note?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  prompt: string;
  text: string;
}

export interface FocusSession {
  id: string;
  date: string;
  minutes: number;
  kind: "focus" | "pause";
}

export interface SparkState {
  level: number;
  aura: "calme" | "concentre" | "rayonnant";
}

export interface DemoUser {
  email: string;
  name: string;
  birthDate: string;
  createdAt: string;
}

const K = {
  user: "legazy.user",
  tasks: "legazy.tasks",
  moods: "legazy.moods",
  journal: "legazy.journal",
  focus: "legazy.focus",
  spark: "legazy.spark",
  settings: "legazy.settings",
};

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): Promise<void> {
  return AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export const db = {
  async getUser(): Promise<DemoUser | null> {
    return read<DemoUser | null>(K.user, null);
  },
  async saveUser(u: DemoUser): Promise<void> {
    await write(K.user, u);
  },
  async clearUser(): Promise<void> {
    await AsyncStorage.removeItem(K.user);
  },
  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(K));
  },

  async getTasks(): Promise<Task[]> {
    return read<Task[]>(K.tasks, []);
  },
  async saveTasks(t: Task[]): Promise<void> {
    await write(K.tasks, t);
  },

  async getMoods(): Promise<MoodCheckin[]> {
    return read<MoodCheckin[]>(K.moods, []);
  },
  async saveMoods(m: MoodCheckin[]): Promise<void> {
    await write(K.moods, m);
  },

  async getJournal(): Promise<JournalEntry[]> {
    return read<JournalEntry[]>(K.journal, []);
  },
  async saveJournal(j: JournalEntry[]): Promise<void> {
    await write(K.journal, j);
  },

  async getFocus(): Promise<FocusSession[]> {
    return read<FocusSession[]>(K.focus, []);
  },
  async saveFocus(f: FocusSession[]): Promise<void> {
    await write(K.focus, f);
  },

  async getSpark(): Promise<SparkState> {
    return read<SparkState>(K.spark, { level: 12, aura: "calme" });
  },
  async saveSpark(s: SparkState): Promise<void> {
    await write(K.spark, s);
  },

  async getSettings(): Promise<{ theme: "dark" | "light"; gentleBreak: boolean; reminders: boolean; parentalConsent?: boolean }> {
    return read(K.settings, { theme: "dark", gentleBreak: true, reminders: true });
  },
  async saveSettings(s: { theme: "dark" | "light"; gentleBreak: boolean; reminders: boolean; parentalConsent?: boolean }): Promise<void> {
    await write(K.settings, s);
  },
};

/** Ressources d'aide jeunesse (toujours visibles, jamais payantes). Numéros vérifiés (recherche légale, août 2026). */
export const helpResources = [
  { region: "Canada / Québec", name: "Jeunesse, J'écoute", phone: "1 800 668-6868", note: "24/7, anonyme — texto 686868" },
  { region: "Canada / Québec", name: "988 — ligne de crise", phone: "988", note: "24/7, Canada" },
  { region: "Québec", name: "Tel-jeunes", phone: "1 800 263-2266", note: "Aide aux 12-17 ans" },
  { region: "France", name: "3114", phone: "3114", note: "Prévention du suicide, 24/7" },
  { region: "France", name: "Fil Santé Jeunes", phone: "0 800 235 236", note: "9h–23h, anonyme" },
  { region: "France", name: "119 — Allô Enfance en Danger", phone: "119", note: "24/7, confidentiel" },
  { region: "France", name: "3018", phone: "3018", note: "Cyberharcèlement" },
  { region: "Belgique", name: "Télé-Accueil", phone: "107", note: "24/7" },
  { region: "Belgique", name: "Écoute-Enfants", phone: "103", note: "Pour les jeunes" },
  { region: "Suisse", name: "La Main Tendue", phone: "143", note: "24/7" },
  { region: "Suisse", name: "Pro Juventute (147)", phone: "147", note: "Aide aux jeunes" },
  { region: "International", name: "Urgences", phone: "911 / 112", note: "En cas de danger immédiat" },
  { region: "International", name: "findahelpline.com", phone: "en ligne", note: "Lignes d'écoute par pays" },
];
