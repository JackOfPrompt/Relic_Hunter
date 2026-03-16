import React, { useRef, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, Animated } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Svg, { Rect, Circle, Path, G, Polygon } from "react-native-svg";
import { useGame } from "@/context/GameContext";
import { WORLDS } from "@/constants/GameConfig";

const WORLD_ICONS = ["🏺", "🔥", "🏰", "💎"];

export function WorldSelectScreen() {
  const { setScreen, setSelectedWorld, saveData } = useGame();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleSelect = (idx: number) => {
    setSelectedWorld(idx);
    setScreen("game");
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => setScreen("menu")} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#F5C842" />
        </Pressable>
        <Text style={styles.headerTitle}>SELECT WORLD</Text>
        <View style={styles.headerRight}>
          <Feather name="award" size={14} color="#F5C842" />
          <Text style={styles.coinsText}>{saveData.coins}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: botPad + 20 }]}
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
                { borderColor: unlocked ? world.accentColor : "#333", opacity: pressed && unlocked ? 0.88 : 1 },
              ]}
              onPress={() => unlocked && handleSelect(idx)}
              disabled={!unlocked}
            >
              {/* World mini art */}
              <View style={[styles.worldArt, { backgroundColor: world.bgColor }]}>
                <WorldArt theme={world.theme} accentColor={world.accentColor} />
                {!unlocked && (
                  <View style={styles.lockOverlay}>
                    <Feather name="lock" size={28} color="#8B7355" />
                    <Text style={styles.lockText}>Complete World {idx}</Text>
                  </View>
                )}
                {bossDefeated && (
                  <View style={styles.clearedBadge}>
                    <Feather name="check-circle" size={12} color="#44FF88" />
                    <Text style={styles.clearedText}>CLEARED</Text>
                  </View>
                )}
              </View>

              {/* World info */}
              <View style={styles.worldInfo}>
                <View style={styles.worldTitleRow}>
                  <Text style={[styles.worldSubtitle, { color: world.accentColor }]}>{world.subtitle}</Text>
                  {bossDefeated && <Feather name="star" size={12} color={world.accentColor} />}
                </View>
                <Text style={[styles.worldName, { color: unlocked ? "#FFF8E7" : "#555" }]}>{world.name}</Text>
                <View style={styles.worldDetails}>
                  <View style={styles.worldDetailItem}>
                    <Feather name="user" size={11} color="#8B7355" />
                    <Text style={styles.worldDetailText}>{world.enemyTypes.join(", ")}</Text>
                  </View>
                  <View style={styles.worldDetailItem}>
                    <Feather name="zap" size={11} color="#8B7355" />
                    <Text style={styles.worldDetailText}>{world.bossName}</Text>
                  </View>
                </View>
                {highScore > 0 && (
                  <Text style={styles.highScore}>Best: {Math.floor(highScore).toLocaleString()} pts</Text>
                )}
              </View>

              {unlocked && (
                <View style={[styles.playArrow, { backgroundColor: world.accentColor + "22", borderColor: world.accentColor + "44" }]}>
                  <Feather name="chevron-right" size={20} color={world.accentColor} />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function WorldArt({ theme, accentColor }: { theme: string; accentColor: string }) {
  const W = 120, H = 80;
  if (theme === "egypt") return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#0d0500" />
      <Polygon points="20,72 55,20 90,72" fill="#2a1600" />
      <Rect x={0} y={68} width={W} height={12} fill="#3D2B0A" />
      <Circle cx={98} cy={20} r={10} fill="#F5C842" opacity={0.7} />
      <Circle cx={25} cy={45} r={4} fill="#FF6600" opacity={0.8} />
      <Circle cx={95} cy={50} r={4} fill="#FF6600" opacity={0.7} />
      {[5,20,35,50].map((sx, i) => <Circle key={i} cx={sx*2+10} cy={[10,20,15,25][i]} r={1} fill="#F5C842" opacity={0.7} />)}
    </Svg>
  );
  if (theme === "temple") return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#0d0000" />
      <Rect x={0} y={50} width={W} height={30} fill="#4a0000" />
      <Rect x={35} y={55} width={50} height={10} fill="#FF4500" opacity={0.5} />
      <Rect x={10} y={20} width={18} height={50} fill="#3a0000" />
      <Rect x={92} y={25} width={18} height={45} fill="#3a0000" />
      <Rect x={52} y={30} width={16} height={40} fill="#3a0000" />
      {[25,65,105].map((cx, i) => <Circle key={i} cx={cx} cy={52} r={6} fill="#FF3300" opacity={0.6} />)}
    </Svg>
  );
  if (theme === "castle") return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#040414" />
      <Circle cx={90} cy={22} r={15} fill="#EEEEF0" opacity={0.7} />
      <Circle cx={98} cy={18} r={12} fill="#040414" />
      <Rect x={0}  y={45} width={38} height={35} fill="#1a1a3a" />
      <Rect x={8}  y={36} width={14} height={14} fill="#1a1a3a" />
      <Rect x={26} y={36} width={14} height={14} fill="#1a1a3a" />
      <Rect x={82} y={50} width={38} height={30} fill="#0d0d2a" />
      <Rect x={90} y={41} width={14} height={14} fill="#0d0d2a" />
      <Rect x={108} y={41} width={14} height={14} fill="#0d0d2a" />
      {[8,22,36,50,64,78,92,106].map((sx, i) => <Circle key={i} cx={sx} cy={[12,24,8,20,16,30,10,22][i]} r={1} fill="white" opacity={0.5} />)}
    </Svg>
  );
  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect width={W} height={H} fill="#001000" />
      <Rect x={0} y={60} width={W} height={20} fill="#003300" />
      {[10,40,70,100].map((cx, i) => (
        <G key={i}>
          <Rect x={cx} y={30 - i*4} width={12} height={40} fill="#002200" />
          <Circle cx={cx+6} cy={30 - i*4} r={8} fill="#00BFFF" opacity={0.4} />
        </G>
      ))}
      {[20,50,85,110].map((bx, i) => <Circle key={i} cx={bx} cy={[20,35,18,28][i]} r={3} fill="#00FF88" opacity={0.5} />)}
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(245,200,66,0.1)",
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    color: "#F5C842",
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    width: 40,
    justifyContent: "flex-end",
  },
  coinsText: {
    color: "#F5C842",
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
  },
  worldCard: {
    flexDirection: "row",
    backgroundColor: "rgba(255,248,231,0.04)",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
  },
  worldArt: {
    width: 120,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  lockText: {
    color: "#8B7355",
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  clearedBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  clearedText: {
    color: "#44FF88",
    fontSize: 8,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  worldInfo: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 3,
  },
  worldTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  worldSubtitle: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  worldName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  worldDetails: {
    gap: 2,
    marginTop: 2,
  },
  worldDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  worldDetailText: {
    color: "#8B7355",
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    textTransform: "capitalize",
  },
  highScore: {
    color: "#F5C842",
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
  playArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
});
