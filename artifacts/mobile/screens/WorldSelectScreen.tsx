import React from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Svg, { Rect, Circle, G, Polygon } from "react-native-svg";
import { useGame } from "@/context/GameContext";
import { WORLDS } from "@/constants/GameConfig";

export function WorldSelectScreen() {
  const { setScreen, setSelectedWorld, saveData } = useGame();
  const insets = useSafeAreaInsets();

  const handleSelect = (idx: number) => {
    setSelectedWorld(idx);
    setScreen("game");
  };

  return (
    <View style={[styles.container, { paddingLeft: insets.left, paddingRight: insets.right }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => setScreen("menu")} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#F5C842" />
        </Pressable>
        <Text style={styles.headerTitle}>SELECT WORLD</Text>
        <View style={styles.headerRight}>
          <Feather name="award" size={13} color="#F5C842" />
          <Text style={styles.coinsText}>{saveData.coins}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {WORLDS.map((world, idx) => {
          const unlocked = saveData.worldsUnlocked[idx] ?? (idx === 0);
          const bossDefeated = saveData.bossesDefeated[idx] ?? false;
          const highScore = saveData.highScores[idx] ?? 0;

          return (
            <Pressable
              key={world.id}
              style={({ pressed }) => [
                styles.worldCard,
                { borderColor: unlocked ? world.accentColor + "88" : "#333", opacity: pressed && unlocked ? 0.88 : 1 },
                !unlocked && styles.lockedCard,
              ]}
              onPress={() => unlocked && handleSelect(idx)}
              disabled={!unlocked}
            >
              {/* Mini art */}
              <View style={[styles.worldArt, { backgroundColor: world.bgColor }]}>
                <WorldArt theme={world.theme} />
                {!unlocked && (
                  <View style={styles.lockOverlay}>
                    <Feather name="lock" size={22} color="#8B7355" />
                    <Text style={styles.lockText}>World {idx}</Text>
                  </View>
                )}
                {bossDefeated && (
                  <View style={styles.clearedBadge}>
                    <Feather name="check-circle" size={10} color="#44FF88" />
                    <Text style={styles.clearedText}>CLEARED</Text>
                  </View>
                )}
              </View>

              {/* Info */}
              <View style={styles.worldInfo}>
                <Text style={[styles.worldSubtitle, { color: world.accentColor }]}>{world.subtitle}</Text>
                <Text style={[styles.worldName, { color: unlocked ? "#FFF8E7" : "#555" }]}>{world.name}</Text>
                <View style={styles.detailRow}>
                  <Feather name="zap" size={10} color="#8B7355" />
                  <Text style={styles.detailText}>{world.bossName}</Text>
                </View>
                {highScore > 0 && (
                  <Text style={styles.highScore}>{Math.floor(highScore).toLocaleString()} pts</Text>
                )}
              </View>

              {unlocked && (
                <Feather name="chevron-right" size={18} color={world.accentColor} style={styles.arrow} />
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function WorldArt({ theme }: { theme: string }) {
  const W = 100, H = 72;
  if (theme === "egypt") return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#0d0500" />
      <Polygon points="15,68 50,18 85,68" fill="#2a1600" />
      <Rect x={0} y={64} width={W} height={8} fill="#3D2B0A" />
      <Circle cx={90} cy={16} r={9} fill="#F5C842" opacity={0.7} />
      <Circle cx={22} cy={42} r={4} fill="#FF6600" opacity={0.8} />
      <Circle cx={88} cy={46} r={4} fill="#FF6600" opacity={0.7} />
    </Svg>
  );
  if (theme === "temple") return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#0d0000" />
      <Rect x={0} y={48} width={W} height={24} fill="#4a0000" />
      <Rect x={30} y={52} width={40} height={8} fill="#FF4500" opacity={0.45} />
      <Rect x={8} y={18} width={16} height={46} fill="#3a0000" />
      <Rect x={76} y={22} width={16} height={42} fill="#3a0000" />
      <Rect x={46} y={28} width={14} height={36} fill="#3a0000" />
    </Svg>
  );
  if (theme === "castle") return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#040414" />
      <Circle cx={80} cy={18} r={12} fill="#EEEEF0" opacity={0.7} />
      <Circle cx={87} cy={14} r={10} fill="#040414" />
      <Rect x={0}  y={42} width={32} height={30} fill="#1a1a3a" />
      <Rect x={6}  y={34} width={12} height={12} fill="#1a1a3a" />
      <Rect x={68} y={46} width={32} height={26} fill="#0d0d2a" />
      <Rect x={74} y={38} width={12} height={12} fill="#0d0d2a" />
    </Svg>
  );
  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#001000" />
      <Rect x={0} y={58} width={W} height={14} fill="#003300" />
      {[8,32,56,80].map((cx, i) => (
        <G key={i}>
          <Rect x={cx} y={25 - i*4} width={10} height={40} fill="#002200" />
          <Circle cx={cx+5} cy={25 - i*4} r={7} fill="#00BFFF" opacity={0.35} />
        </G>
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080300",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(245,200,66,0.1)",
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    color: "#F5C842",
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    width: 60,
    justifyContent: "flex-end",
  },
  coinsText: {
    color: "#F5C842",
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 10,
  },
  worldCard: {
    flexDirection: "row",
    backgroundColor: "rgba(255,248,231,0.04)",
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
  },
  lockedCard: {
    opacity: 0.55,
  },
  worldArt: {
    width: 100,
    height: 72,
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    gap: 2,
  },
  lockText: {
    color: "#8B7355",
    fontSize: 8,
    fontFamily: "Inter_400Regular",
  },
  clearedBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 6,
    paddingHorizontal: 3,
    paddingVertical: 1,
  },
  clearedText: {
    color: "#44FF88",
    fontSize: 7,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  worldInfo: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 2,
  },
  worldSubtitle: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  worldName: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  detailText: {
    color: "#8B7355",
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
  highScore: {
    color: "#F5C842",
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
  arrow: {
    marginRight: 12,
  },
});
