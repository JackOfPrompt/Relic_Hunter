import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable, Animated, Platform, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Rect, Circle, Path, G, Polygon, Line, Text as SvgText } from "react-native-svg";
import { Feather } from "@expo/vector-icons";
import { useGame } from "@/context/GameContext";
import { GAME_WIDTH, GAME_HEIGHT } from "@/constants/GameConfig";

const { width: SW, height: SH } = Dimensions.get("window");

export function MenuScreen() {
  const { setScreen, saveData, loadSave } = useGame();
  const insets = useSafeAreaInsets();
  const pulse = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const torchFlicker = useRef(new Animated.Value(0)).current;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    loadSave();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.06, duration: 900, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 1.0, duration: 900, useNativeDriver: false }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1400, useNativeDriver: false }),
        Animated.timing(glow, { toValue: 0, duration: 1400, useNativeDriver: false }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(torchFlicker, { toValue: 1, duration: 200, useNativeDriver: false }),
        Animated.timing(torchFlicker, { toValue: 0, duration: 200, useNativeDriver: false }),
        Animated.timing(torchFlicker, { toValue: 0.7, duration: 150, useNativeDriver: false }),
        Animated.timing(torchFlicker, { toValue: 0, duration: 250, useNativeDriver: false }),
      ])
    ).start();
    const iv = setInterval(() => setTick(t => t + 1), 80);
    return () => clearInterval(iv);
  }, []);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const svgW = Math.min(SW, GAME_WIDTH);
  const svgH = SH * 0.38;

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad }]}>
      {/* Animated background art */}
      <View style={styles.artContainer}>
        <Svg width={svgW} height={svgH} viewBox={`0 0 390 280`}>
          {/* Night sky */}
          <Rect x={0} y={0} width={390} height={280} fill="#080300" />
          {/* Stars */}
          {[20,60,110,170,230,290,350,40,130,200,300,370,80,160,260,320].map((sx, i) => (
            <Circle key={i} cx={sx} cy={[18,32,12,44,25,15,38,52,8,48,28,20,60,36,10,50][i]}
              r={tick % 16 === i ? 2 : 1} fill="#F5C842" opacity={(tick % 16 === i ? 0.9 : 0.5)} />
          ))}
          {/* Moon */}
          <Circle cx={320} cy={45} r={28} fill="#EEEEF0" opacity={0.85} />
          <Circle cx={333} cy={38} r={22} fill="#080300" />
          {/* Pyramid silhouette */}
          <Polygon points="60,240 160,80 260,240" fill="#1a0e00" />
          <Polygon points="0,240 80,120 160,240" fill="#110900" />
          <Polygon points="220,240 330,90 390,240" fill="#0d0600" />
          {/* Ground */}
          <Rect x={0} y={238} width={390} height={42} fill="#2d1800" />
          <Rect x={0} y={238} width={390} height={4} fill="#8B6914" opacity={0.8} />
          {/* Torches */}
          <Rect x={70} y={215} width={8} height={26} fill="#5C3A1A" />
          <Circle cx={74} cy={212} r={10} fill="#FF6600" opacity={0.7 + Math.sin(tick * 0.4) * 0.3} />
          <Circle cx={74} cy={208} r={6}  fill="#FFAA00" opacity={0.8 + Math.cos(tick * 0.5) * 0.2} />
          <Rect x={290} y={210} width={8} height={26} fill="#5C3A1A" />
          <Circle cx={294} cy={207} r={10} fill="#FF6600" opacity={0.6 + Math.cos(tick * 0.35) * 0.4} />
          <Circle cx={294} cy={203} r={6}  fill="#FFAA00" opacity={0.75 + Math.sin(tick * 0.45) * 0.25} />
          {/* Hero silhouette */}
          <G>
            <Rect x={177} y={168} width={22} height={50} fill="#D4A017" rx={3} />
            <Circle cx={188} cy={162} r={14} fill="#D4A574" />
            <Rect x={172} y={155} width={32} height={5} fill="#2D1E0E" rx={2} />
            <Rect x={178} y={148} width={20} height={10} fill="#1D0E00" rx={2} />
            <Rect x={181} y={216} width={8} height={18} fill="#3D2B1F" rx={2} />
            <Rect x={193} y={216} width={8} height={18} fill="#3D2B1F" rx={2} />
            {/* Whip animated */}
            <Path d={`M196,175 Q${220+Math.sin(tick*0.12)*15},${170+Math.cos(tick*0.08)*10} ${240+Math.sin(tick*0.07)*20},${180+Math.sin(tick*0.1)*15}`}
              stroke="#8B4513" strokeWidth={2.5} fill="none" />
            <Circle cx={240+Math.sin(tick*0.07)*20} cy={180+Math.sin(tick*0.1)*15} r={4} fill="#8B4513" />
          </G>
          {/* Title glow line */}
          <Rect x={40} y={254} width={310} height={2} fill="#F5C842" opacity={0.3 + Math.sin(tick*0.1)*0.3} />
        </Svg>
      </View>

      {/* Title */}
      <Animated.View style={[styles.titleBlock, { transform: [{ scale: pulse }] }]}>
        <Text style={styles.titleSmall}>⚔  ADVENTURE  ⚔</Text>
        <Text style={styles.titleBig}>RELIC</Text>
        <Text style={styles.titleBig}>HUNTER</Text>
      </Animated.View>

      {/* Stats strip */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Feather name="award" size={14} color="#F5C842" />
          <Text style={styles.statValue}>{saveData.coins}</Text>
          <Text style={styles.statLabel}>Coins</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Feather name="target" size={14} color="#FF6644" />
          <Text style={styles.statValue}>{saveData.totalKills}</Text>
          <Text style={styles.statLabel}>Kills</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Feather name="star" size={14} color="#44AAFF" />
          <Text style={styles.statValue}>{saveData.bossesDefeated.filter(Boolean).length}/4</Text>
          <Text style={styles.statLabel}>Bosses</Text>
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.buttonGroup}>
        <Pressable
          style={({ pressed }) => [styles.playBtn, pressed && styles.playBtnPressed]}
          onPress={() => setScreen("worldSelect")}
        >
          <Feather name="play" size={20} color="#1a0a00" />
          <Text style={styles.playBtnText}>PLAY</Text>
        </Pressable>

        <View style={styles.secondaryRow}>
          <Pressable style={styles.secondaryBtn}>
            <Feather name="volume-2" size={18} color={saveData.audioOn ? "#F5C842" : "#555"} />
          </Pressable>
          <Pressable style={styles.secondaryBtn}>
            <Feather name="info" size={18} color="#8B7355" />
          </Pressable>
        </View>
      </View>

      {/* Whip level indicator */}
      <View style={styles.whipRow}>
        <Text style={styles.whipLabel}>WHIP LVL</Text>
        {Array.from({ length: 5 }).map((_, i) => (
          <Text key={i} style={[styles.whipStar, { color: i < saveData.whipLevel ? "#F5C842" : "#2a1800" }]}>★</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080300",
    alignItems: "center",
    justifyContent: "space-between",
  },
  artContainer: {
    width: "100%",
    alignItems: "center",
    backgroundColor: "#080300",
  },
  titleBlock: {
    alignItems: "center",
    marginVertical: 0,
  },
  titleSmall: {
    color: "#8B7355",
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 4,
    marginBottom: 2,
  },
  titleBig: {
    color: "#F5C842",
    fontSize: 52,
    fontFamily: "Inter_700Bold",
    letterSpacing: 8,
    lineHeight: 54,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(245,200,66,0.08)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(245,200,66,0.2)",
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    gap: 16,
    alignItems: "center",
  },
  statBox: {
    alignItems: "center",
    gap: 2,
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: "rgba(245,200,66,0.15)",
  },
  statValue: {
    color: "#FFF8E7",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    color: "#8B7355",
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  buttonGroup: {
    width: "100%",
    paddingHorizontal: 24,
    gap: 12,
    alignItems: "center",
  },
  playBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5C842",
    width: "80%",
    paddingVertical: 18,
    borderRadius: 14,
    gap: 10,
    elevation: 8,
  },
  playBtnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  playBtnText: {
    color: "#1a0a00",
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  secondaryRow: {
    flexDirection: "row",
    gap: 16,
  },
  secondaryBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(139,115,85,0.15)",
    borderWidth: 1,
    borderColor: "rgba(139,115,85,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  whipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingBottom: 4,
  },
  whipLabel: {
    color: "#8B7355",
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    letterSpacing: 2,
    marginRight: 4,
  },
  whipStar: {
    fontSize: 16,
  },
});
