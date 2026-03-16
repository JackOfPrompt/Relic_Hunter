import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { GameState } from "@/engine/GameEngine";
import { WORLDS } from "@/constants/GameConfig";

interface Props {
  gameState: GameState;
  worldIndex: number;
}

export function HUD({ gameState, worldIndex }: Props) {
  const world = WORLDS[worldIndex] ?? WORLDS[0];
  const p = gameState.player;
  const hpPct = (p.hp / p.maxHp) * 100;
  const hpColor = hpPct > 60 ? "#44FF88" : hpPct > 25 ? "#FFAA00" : "#FF3333";

  return (
    <View style={styles.container}>
      {/* HP */}
      <View style={styles.hpSection}>
        <Text style={styles.label}>HP</Text>
        <View style={styles.hpBg}>
          <View style={[styles.hpFill, { width: `${hpPct}%` as any, backgroundColor: hpColor }]} />
        </View>
        <Text style={[styles.hpNum, { color: hpColor }]}>{p.hp}</Text>
      </View>

      {/* Ammo dots */}
      <View style={styles.ammoRow}>
        {Array.from({ length: p.maxAmmo }).map((_, i) => (
          <View key={i} style={[styles.ammoDot, { backgroundColor: i < p.ammo ? "#FFD700" : "#333" }]} />
        ))}
      </View>

      {/* Score + Coins center */}
      <View style={styles.centerSection}>
        <Text style={styles.coinText}>⬡ {gameState.coins}</Text>
        <Text style={styles.scoreText}>{Math.floor(gameState.score).toLocaleString()}</Text>
      </View>

      {/* Whip level + Act */}
      <View style={styles.rightSection}>
        <View style={styles.whipRow}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Text key={i} style={[styles.star, { color: i < p.whipLevel ? "#F5C842" : "#2a1800" }]}>★</Text>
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
    alignItems: "center",
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 6,
    backgroundColor: "rgba(0,0,0,0.55)",
    gap: 10,
    zIndex: 10,
  },
  hpSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
  },
  label: {
    color: "#FFF8E7",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    width: 16,
  },
  hpBg: {
    flex: 1,
    height: 7,
    backgroundColor: "#2a2a2a",
    borderRadius: 4,
    overflow: "hidden",
  },
  hpFill: {
    height: "100%",
    borderRadius: 4,
  },
  hpNum: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    width: 24,
    textAlign: "right",
  },
  ammoRow: {
    flexDirection: "row",
    gap: 2,
    alignItems: "center",
  },
  ammoDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  centerSection: {
    alignItems: "center",
    paddingHorizontal: 6,
  },
  coinText: {
    color: "#F5C842",
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  scoreText: {
    color: "#FFF8E7",
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    opacity: 0.75,
  },
  rightSection: {
    alignItems: "flex-end",
    gap: 3,
  },
  whipRow: {
    flexDirection: "row",
    gap: 1,
  },
  star: {
    fontSize: 10,
  },
  actBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  actText: {
    fontSize: 8,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
});
