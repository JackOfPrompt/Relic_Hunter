import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GameState } from "@/engine/GameEngine";
import { WORLDS } from "@/constants/GameConfig";

interface Props {
  gameState: GameState;
  worldIndex: number;
}

export function HUD({ gameState, worldIndex }: Props) {
  const insets = useSafeAreaInsets();
  const world = WORLDS[worldIndex] ?? WORLDS[0];
  const p = gameState.player;

  const hpPct = (p.hp / p.maxHp) * 100;
  const hpColor = hpPct > 60 ? "#44FF88" : hpPct > 25 ? "#FFAA00" : "#FF3333";

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPad + 6 }]}>
      {/* Left side: HP and ammo */}
      <View style={styles.leftPanel}>
        {/* HP Bar */}
        <View style={styles.hpRow}>
          <Text style={styles.label}>HP</Text>
          <View style={styles.hpBg}>
            <View style={[styles.hpFill, { width: `${hpPct}%` as any, backgroundColor: hpColor }]} />
          </View>
          <Text style={[styles.hpNum, { color: hpColor }]}>{p.hp}</Text>
        </View>
        {/* Ammo dots */}
        <View style={styles.ammoRow}>
          {Array.from({ length: p.maxAmmo }).map((_, i) => (
            <View key={i} style={[styles.ammoDot, { backgroundColor: i < p.ammo ? "#FFD700" : "#444" }]} />
          ))}
        </View>
      </View>

      {/* Center: Coins + Score */}
      <View style={styles.centerPanel}>
        <Text style={styles.coinText}>⬡ {gameState.coins}</Text>
        <Text style={styles.scoreText}>{Math.floor(gameState.score).toLocaleString()}</Text>
      </View>

      {/* Right side: Whip stars + Act */}
      <View style={styles.rightPanel}>
        <View style={styles.whipRow}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Text key={i} style={[styles.star, { color: i < p.whipLevel ? "#F5C842" : "#333" }]}>★</Text>
          ))}
        </View>
        <View style={[styles.actBadge, { borderColor: world.accentColor }]}>
          <Text style={[styles.actText, { color: world.accentColor }]}>ACT {gameState.act}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0, left: 0, right: 0,
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 10,
  },
  leftPanel: {
    flex: 1,
    gap: 4,
  },
  hpRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  label: {
    color: "#FFF8E7",
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    width: 20,
  },
  hpBg: {
    flex: 1,
    height: 8,
    backgroundColor: "#333",
    borderRadius: 4,
    overflow: "hidden",
  },
  hpFill: {
    height: "100%",
    borderRadius: 4,
  },
  hpNum: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    width: 28,
    textAlign: "right",
  },
  ammoRow: {
    flexDirection: "row",
    gap: 3,
    paddingLeft: 26,
  },
  ammoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  centerPanel: {
    alignItems: "center",
    paddingHorizontal: 8,
  },
  coinText: {
    color: "#F5C842",
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  scoreText: {
    color: "#FFF8E7",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    opacity: 0.8,
  },
  rightPanel: {
    flex: 1,
    alignItems: "flex-end",
    gap: 4,
  },
  whipRow: {
    flexDirection: "row",
    gap: 2,
  },
  star: {
    fontSize: 12,
  },
  actBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  actText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
});
