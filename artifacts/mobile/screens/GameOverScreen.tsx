import React, { useRef, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Animated, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Svg, { Rect, Circle, G, Path, Polygon } from "react-native-svg";
import { useGame } from "@/context/GameContext";
import { WORLDS } from "@/constants/GameConfig";

interface Props {
  score: number;
  coins: number;
  kills: number;
  isVictory: boolean;
}

export function GameOverScreen({ score, coins, kills, isVictory }: Props) {
  const { setScreen, selectedWorld, updateSave, defeatBoss, saveData, addCoins } = useGame();
  const insets = useSafeAreaInsets();
  const world = WORLDS[selectedWorld] ?? WORLDS[0];
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 60, useNativeDriver: false }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: false }),
    ]).start();

    if (isVictory) {
      // Save victory
      const newHighScores = [...saveData.highScores];
      if (score > (newHighScores[selectedWorld] ?? 0)) {
        newHighScores[selectedWorld] = score;
      }
      addCoins(coins);
      defeatBoss(selectedWorld);
      updateSave({
        highScores: newHighScores,
        totalKills: saveData.totalKills + kills,
      });
    } else {
      addCoins(Math.floor(coins * 0.5));
      updateSave({ totalKills: saveData.totalKills + kills });
    }
  }, []);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const stars = isVictory
    ? Math.min(5, Math.ceil(score / 1000))
    : Math.min(2, Math.ceil(score / 500));

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      {/* Background art */}
      <View style={styles.artBg}>
        <Svg width="100%" height={200} viewBox="0 0 390 200">
          <Rect width={390} height={200} fill={isVictory ? "#0a0800" : "#0a0000"} />
          {isVictory ? (
            <>
              {[30,70,140,220,300,360,50,170,260,340].map((sx, i) => (
                <Circle key={i} cx={sx} cy={[30,60,20,80,40,70,50,100,55,85][i]} r={2} fill="#F5C842" opacity={0.8} />
              ))}
              <Circle cx={195} cy={100} r={60} fill="#F5C842" opacity={0.04} />
              <Circle cx={195} cy={100} r={40} fill="#F5C842" opacity={0.06} />
              <Circle cx={195} cy={100} r={22} fill="#F5C842" opacity={0.1} />
              <Polygon points="185,75 195,55 205,75 225,75 208,87 215,110 195,97 175,110 182,87 165,75"
                fill="#F5C842" opacity={0.6} />
            </>
          ) : (
            <>
              {[30,90,160,250,330].map((sx, i) => (
                <G key={i}>
                  <Rect x={sx} y={80} width={4} height={80} fill="#FF2200" opacity={0.3} />
                  <Circle cx={sx+2} cy={78} r={8} fill="#FF4400" opacity={0.3} />
                </G>
              ))}
              <Polygon points="195,60 240,180 150,180" fill="#FF0000" opacity={0.07} />
            </>
          )}
        </Svg>
      </View>

      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
        {/* Result label */}
        <View style={[styles.resultBadge, { backgroundColor: isVictory ? "rgba(245,200,66,0.12)" : "rgba(255,50,50,0.12)", borderColor: isVictory ? "#F5C842" : "#FF3333" }]}>
          <Text style={[styles.resultText, { color: isVictory ? "#F5C842" : "#FF3333" }]}>
            {isVictory ? "VICTORY!" : "DEFEATED"}
          </Text>
        </View>

        {isVictory && (
          <Text style={[styles.worldCleared, { color: world.accentColor }]}>
            {world.name} — CLEARED
          </Text>
        )}

        {/* Stars */}
        <View style={styles.starsRow}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Text key={i} style={[styles.starIcon, { color: i < stars ? "#F5C842" : "#2a1800" }]}>★</Text>
          ))}
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Feather name="trending-up" size={16} color="#F5C842" />
            <Text style={styles.statValue}>{Math.floor(score).toLocaleString()}</Text>
            <Text style={styles.statLabel}>SCORE</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Feather name="award" size={16} color="#F5C842" />
            <Text style={styles.statValue}>{coins}</Text>
            <Text style={styles.statLabel}>COINS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Feather name="target" size={16} color="#FF6644" />
            <Text style={styles.statValue}>{kills}</Text>
            <Text style={styles.statLabel}>KILLS</Text>
          </View>
        </View>

        {isVictory && selectedWorld < 3 && (
          <View style={[styles.unlockBanner, { borderColor: WORLDS[selectedWorld + 1]?.accentColor ?? "#F5C842" }]}>
            <Feather name="unlock" size={14} color={WORLDS[selectedWorld + 1]?.accentColor ?? "#F5C842"} />
            <Text style={[styles.unlockText, { color: WORLDS[selectedWorld + 1]?.accentColor ?? "#F5C842" }]}>
              {WORLDS[selectedWorld + 1]?.name} UNLOCKED!
            </Text>
          </View>
        )}

        {/* Buttons */}
        <View style={styles.buttonsRow}>
          <Pressable
            style={({ pressed }) => [styles.btn, styles.menuBtn, pressed && { opacity: 0.8 }]}
            onPress={() => setScreen("menu")}
          >
            <Feather name="home" size={16} color="#8B7355" />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.btn, styles.retryBtn, { borderColor: world.accentColor }, pressed && { opacity: 0.85 }]}
            onPress={() => setScreen("game")}
          >
            <Feather name="refresh-cw" size={16} color={world.accentColor} />
            <Text style={[styles.retryText, { color: world.accentColor }]}>RETRY</Text>
          </Pressable>
          {isVictory && selectedWorld < 3 && saveData.worldsUnlocked[selectedWorld + 1] && (
            <Pressable
              style={({ pressed }) => [styles.btn, styles.nextBtn, pressed && { opacity: 0.85 }]}
              onPress={() => setScreen("worldSelect")}
            >
              <Text style={styles.nextBtnText}>NEXT</Text>
              <Feather name="chevron-right" size={16} color="#1a0a00" />
            </Pressable>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080300",
    alignItems: "center",
    justifyContent: "center",
  },
  artBg: {
    position: "absolute",
    top: 0, left: 0, right: 0,
  },
  card: {
    width: "88%",
    backgroundColor: "rgba(255,248,231,0.05)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(245,200,66,0.2)",
    padding: 24,
    alignItems: "center",
    gap: 16,
  },
  resultBadge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  resultText: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  worldCleared: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 2,
    textAlign: "center",
  },
  starsRow: {
    flexDirection: "row",
    gap: 6,
  },
  starIcon: {
    fontSize: 26,
  },
  statsGrid: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 12,
    padding: 14,
    width: "100%",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255,248,231,0.1)",
  },
  statValue: {
    color: "#FFF8E7",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    color: "#8B7355",
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 1,
  },
  unlockBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    width: "100%",
    justifyContent: "center",
  },
  unlockText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  buttonsRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    justifyContent: "center",
  },
  btn: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
  },
  menuBtn: {
    backgroundColor: "rgba(139,115,85,0.15)",
    borderWidth: 1,
    borderColor: "rgba(139,115,85,0.3)",
    width: 52,
  },
  retryBtn: {
    flex: 1,
    borderWidth: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  retryText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  nextBtn: {
    flex: 1,
    backgroundColor: "#F5C842",
  },
  nextBtnText: {
    color: "#1a0a00",
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
});
