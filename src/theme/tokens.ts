/**
 * Tokens du DESIGN_SYSTEM.md (v1.0) — implémentation React Native.
 * Doit rester synchronisé avec le site web (globals.css) et le logiciel PC.
 */

export const colors = {
  // Mode sombre
  dark: {
    bgBase: "#0E0E13",
    bgElevated: "#121218",
    bgGlass: "rgba(255,255,255,0.06)",
    bgGlassStrong: "rgba(18,18,24,0.72)",
    textPrimary: "#F4F4F8",
    textSecondary: "#A9A9B8",
    textMuted: "#6E6E7E",
    borderSubtle: "rgba(255,255,255,0.10)",
    accentIndigo: "#7C6CF6",
    accentCoral: "#FF6F91",
    successMint: "#3DDC97",
    rewardGold: "#F4B740",
    dangerSoft: "#FF8FA3",
  },
  // Mode clair
  light: {
    bgBase: "#F6F5F2",
    bgElevated: "#FFFFFF",
    bgGlass: "rgba(255,255,255,0.72)",
    bgGlassStrong: "rgba(255,255,255,0.82)",
    textPrimary: "#1A1A22",
    textSecondary: "#52525F",
    textMuted: "#7A7A88",
    borderSubtle: "rgba(26,26,34,0.10)",
    accentIndigo: "#7C6CF6",
    accentCoral: "#FF6F91",
    successMint: "#3DDC97",
    rewardGold: "#B8860B",
    dangerSoft: "#C0392B",
  },
};

export const accentGradient = ["#7C6CF6", "#FF6F91"] as const;

export const radius = { sm: 12, md: 16, lg: 20, xl: 24, full: 999 };

export const spacing = [4, 8, 12, 16, 24, 32, 48, 64, 96];

export const fonts = {
  display: "Outfit_600SemiBold",
  displayMedium: "Outfit_500Medium",
  body: undefined, // police système (Inter non disponible nativement)
};

export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
};

/** Thème adaptatif : accent légèrement indigo le matin, corail le soir. */
export function accentShift(hour: number): number {
  // 0 = indigo pur, 1 = corail pur — interpolation douce selon l'heure
  if (hour >= 6 && hour < 11) return 0.25;
  if (hour >= 20 || hour < 5) return 0.75;
  return 0.5;
}
