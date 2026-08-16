import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View, ViewStyle, type TextInputProps, type PressableProps } from "react-native";
import { useTheme } from "@/src/theme";
import { radius } from "@/src/theme/tokens";

/* ── Carte verre dépoli ── */
export function Card({ children, style, onPress }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }) {
  const { c } = useTheme();
  const content = (
    <View
      style={[
        {
          backgroundColor: c.bgGlass,
          borderColor: c.borderSubtle,
          borderWidth: 1,
          borderRadius: radius.lg,
          padding: 20,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => (pressed ? { opacity: 0.85, transform: [{ scale: 0.99 }] } : undefined)}>
        {content}
      </Pressable>
    );
  }
  return content;
}

/* ── Bouton ── */
export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "success";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const { c } = useTheme();
  const sizes = { sm: { py: 10, px: 16, fs: 13 }, md: { py: 14, px: 22, fs: 15 }, lg: { py: 16, px: 28, fs: 16 } };
  const s = sizes[size];
  const bg = variant === "primary" ? { backgroundColor: c.accentIndigo } : variant === "success" ? { backgroundColor: "rgba(61,220,151,0.15)" } : variant === "ghost" ? { backgroundColor: "transparent" } : { backgroundColor: c.bgGlass };
  const fg = variant === "primary" ? "#FFFFFF" : variant === "success" ? c.successMint : c.textPrimary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          ...bg,
          paddingVertical: s.py,
          paddingHorizontal: s.px,
          borderRadius: radius.md,
          borderWidth: variant === "secondary" || variant === "success" ? 1 : 0,
          borderColor: variant === "success" ? "rgba(61,220,151,0.35)" : c.borderSubtle,
          alignItems: "center",
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      <Text style={{ color: fg, fontSize: s.fs, fontWeight: "600" }}>{title}</Text>
    </Pressable>
  );
}

/* ── Chip ── */
export function Chip({ label, tone = "default" }: { label: string; tone?: "default" | "success" | "gold" | "accent" }) {
  const { c, accent } = useTheme();
  const colors =
    tone === "success"
      ? { fg: c.successMint, border: "rgba(61,220,151,0.35)", bg: "rgba(61,220,151,0.10)" }
      : tone === "gold"
        ? { fg: c.rewardGold, border: "rgba(244,183,64,0.35)", bg: "rgba(244,183,64,0.10)" }
        : tone === "accent"
          ? { fg: accent, border: `${accent}55`, bg: `${accent}1A` }
          : { fg: c.textSecondary, border: c.borderSubtle, bg: c.bgGlass };
  return (
    <View style={{ ...styles.chip, backgroundColor: colors.bg, borderColor: colors.border }}>
      <Text style={{ color: colors.fg, fontSize: 12, fontWeight: "600" }}>{label}</Text>
    </View>
  );
}

/* ── Champ ── */
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.textSecondary, fontSize: 13, fontWeight: "500" }}>{label}</Text>
      <TextInput
        placeholderTextColor={c.textMuted}
        {...props}
        style={[
          {
            backgroundColor: "rgba(255,255,255,0.05)",
            borderColor: c.borderSubtle,
            borderWidth: 1,
            borderRadius: radius.md,
            paddingHorizontal: 16,
            paddingVertical: 12,
            color: c.textPrimary,
            fontSize: 15,
          },
          props.style,
        ]}
      />
    </View>
  );
}

/* ── Avatar Spark ── */
export function SparkAvatar({ size = 80, aura = "calme", level }: { size?: number; aura?: "calme" | "concentre" | "rayonnant"; level?: number }) {
  const { c, accent } = useTheme();
  const glow = aura === "rayonnant" ? c.accentCoral : aura === "concentre" ? accent : c.successMint;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: "#B9AFFF",
          borderWidth: 2,
          borderColor: glow,
          opacity: 0.95,
          shadowColor: glow,
          shadowOpacity: 0.5,
          shadowRadius: size / 4,
          shadowOffset: { width: 0, height: 0 },
          elevation: 6,
        }}
      />
      {typeof level === "number" ? (
        <View
          style={{
            position: "absolute",
            bottom: -2,
            backgroundColor: c.accentIndigo,
            borderRadius: radius.full,
            paddingHorizontal: 8,
            paddingVertical: 2,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}>{level}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: "flex-start",
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
});
