import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable, Animated, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Rect, Circle, Path, G, Polygon } from "react-native-svg";
import { Feather } from "@expo/vector-icons";
import { useGame } from "@/context/GameContext";

const { width: DW, height: DH } = Dimensions.get("window");
const SW = Math.max(DW, DH);
const SH = Math.min(DW, DH);

export function MenuScreen() {
  const { setScreen, saveData, loadSave, updateSave } = useGame();
  const insets = useSafeAreaInsets();
  const pulse = useRef(new Animated.Value(1)).current;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    loadSave();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.05, duration: 1000, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 1.0, duration: 1000, useNativeDriver: false }),
      ])
    ).start();
    const iv = setInterval(() => setTick(t => t + 1), 80);
    return () => clearInterval(iv);
  }, []);

  const artW = SW * 0.46;
  const artH = SH;

  return (
    <View style={[styles.container, { paddingLeft: insets.left, paddingRight: insets.right }]}>
      {/* Left: animated scene art */}
      <View style={[styles.artPanel, { width: artW }]}>
        <Svg width={artW} height={artH} viewBox={`0 0 460 390`}>
          {/* Sky */}
          <Rect x={0} y={0} width={460} height={390} fill="#080300" />
          {/* Stars */}
          {[20,70,130,200,270,350,420,50,160,300,400,90,240,380].map((sx, i) => (
            <Circle key={i} cx={sx} cy={[18,30,12,42,22,16,36,50,8,45,25,60,32,20][i]}
              r={tick % 14 === i ? 2.5 : 1.2} fill="#F5C842" opacity={tick % 14 === i ? 0.95 : 0.45} />
          ))}
          {/* Moon */}
          <Circle cx={380} cy={55} r={35} fill="#EEEEF0" opacity={0.85} />
          <Circle cx={398} cy={46} r={27} fill="#080300" />
          {/* Pyramids */}
          <Polygon points="30,390 160,140 290,390" fill="#1a0e00" />
          <Polygon points="0,390 90,200 180,390" fill="#110900" />
          <Polygon points="250,390 390,110 460,390" fill="#0d0600" />
          {/* Ground */}
          <Rect x={0} y={355} width={460} height={40} fill="#2d1800" />
          <Rect x={0} y={355} width={460} height={5} fill="#8B6914" opacity={0.9} />
          {/* Left torch */}
          <Rect x={80} y={320} width={8} height={38} fill="#5C3A1A" />
          <Circle cx={84} cy={316} r={12} fill="#FF6600" opacity={0.65 + Math.sin(tick * 0.4) * 0.35} />
          <Circle cx={84} cy={310} r={7}  fill="#FFAA00" opacity={0.75 + Math.cos(tick * 0.5) * 0.25} />
          {/* Right torch */}
          <Rect x={365} y={325} width={8} height={33} fill="#5C3A1A" />
          <Circle cx={369} cy={321} r={12} fill="#FF6600" opacity={0.6 + Math.cos(tick * 0.35) * 0.4} />
          <Circle cx={369} cy={315} r={7}  fill="#FFAA00" opacity={0.8 + Math.sin(tick * 0.45) * 0.2} />
          {/* Hero */}
          <G>
            <Rect x={210} y={268} width={26} height={58} fill="#D4A017" rx={3} />
            <Circle cx={223} cy={260} r={17} fill="#D4A574" />
            <Rect x={206} y={251} width={34} height={6} fill="#2D1E0E" rx={2} />
            <Rect x={212} y={243} width={22} height={12} fill="#1D0E00" rx={2} />
            <Rect x={213} y={324} width={10} height={22} fill="#3D2B1F" rx={2} />
            <Rect x={226} y={324} width={10} height={22} fill="#3D2B1F" rx={2} />
            {/* Boots */}
            <Rect x={210} y={340} width={13} height={7} fill="#2D1A0A" rx={2} />
            <Rect x={223} y={340} width={13} height={7} fill="#2D1A0A" rx={2} />
            {/* Eyes */}
            <Circle cx={228} cy={260} r={2.5} fill="#000" />
            {/* Whip animated */}
            <Path d={`M235,278 Q${265+Math.sin(tick*0.12)*18},${272+Math.cos(tick*0.08)*12} ${295+Math.sin(tick*0.07)*22},${282+Math.sin(tick*0.1)*16}`}
              stroke="#8B4513" strokeWidth={3} fill="none" />
            <Circle cx={295+Math.sin(tick*0.07)*22} cy={282+Math.sin(tick*0.1)*16} r={5} fill="#8B4513" />
            <Circle cx={295+Math.sin(tick*0.07)*22} cy={282+Math.sin(tick*0.1)*16} r={8} fill="#FF8800" opacity={0.3} />
          </G>
          {/* Glow line */}
          <Rect x={30} y={368} width={400} height={2} fill="#F5C842" opacity={0.25 + Math.sin(tick * 0.08) * 0.25} />
        </Svg>
      </View>

      {/* Right: UI panel */}
      <View style={styles.uiPanel}>
        {/* Title */}
        <Animated.View style={[styles.titleBlock, { transform: [{ scale: pulse }] }]}>
          <Text style={styles.titleSmall}>⚔  ADVENTURE  ⚔</Text>
          <Text style={styles.titleBig}>RELIC</Text>
          <Text style={styles.titleBig}>HUNTER</Text>
        </Animated.View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Feather name="award" size={13} color="#F5C842" />
            <Text style={styles.statValue}>{saveData.coins}</Text>
            <Text style={styles.statLabel}>COINS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Feather name="target" size={13} color="#FF6644" />
            <Text style={styles.statValue}>{saveData.totalKills}</Text>
            <Text style={styles.statLabel}>KILLS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Feather name="star" size={13} color="#44AAFF" />
            <Text style={styles.statValue}>{saveData.bossesDefeated.filter(Boolean).length}/4</Text>
            <Text style={styles.statLabel}>BOSSES</Text>
          </View>
        </View>

        {/* Play button */}
        <Pressable
          style={({ pressed }) => [styles.playBtn, pressed && styles.playBtnPressed]}
          onPress={() => setScreen("worldSelect")}
        >
          <Feather name="play" size={18} color="#1a0a00" />
          <Text style={styles.playBtnText}>PLAY</Text>
        </Pressable>

        {/* Secondary buttons */}
        <View style={styles.secondaryRow}>
          <Pressable style={styles.secondaryBtn} onPress={() => updateSave({ audioOn: !saveData.audioOn })}>
            <Feather name={saveData.audioOn ? "volume-2" : "volume-x"} size={17} color={saveData.audioOn ? "#F5C842" : "#555"} />
          </Pressable>
          <Pressable style={styles.secondaryBtn}>
            <Feather name="info" size={17} color="#8B7355" />
          </Pressable>
        </View>

        {/* Whip level */}
        <View style={styles.whipRow}>
          <Text style={styles.whipLabel}>WHIP LVL</Text>
          {Array.from({ length: 5 }).map((_, i) => (
            <Text key={i} style={[styles.whipStar, { color: i < saveData.whipLevel ? "#F5C842" : "#2a1800" }]}>★</Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080300",
    flexDirection: "row",
    alignItems: "stretch",
  },
  artPanel: {
    overflow: "hidden",
    backgroundColor: "#080300",
  },
  uiPanel: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 14,
    borderLeftWidth: 1,
    borderLeftColor: "rgba(245,200,66,0.1)",
  },
  titleBlock: {
    alignItems: "center",
  },
  titleSmall: {
    color: "#8B7355",
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 4,
    marginBottom: 1,
  },
  titleBig: {
    color: "#F5C842",
    fontSize: 40,
    fontFamily: "Inter_700Bold",
    letterSpacing: 7,
    lineHeight: 42,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(245,200,66,0.07)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(245,200,66,0.18)",
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: "center",
    gap: 12,
    alignSelf: "stretch",
  },
  statBox: {
    alignItems: "center",
    gap: 2,
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: "rgba(245,200,66,0.15)",
  },
  statValue: {
    color: "#FFF8E7",
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    color: "#8B7355",
    fontSize: 7,
    fontFamily: "Inter_400Regular",
    letterSpacing: 1,
  },
  playBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5C842",
    alignSelf: "stretch",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    elevation: 8,
  },
  playBtnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  playBtnText: {
    color: "#1a0a00",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  secondaryRow: {
    flexDirection: "row",
    gap: 14,
  },
  secondaryBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(139,115,85,0.12)",
    borderWidth: 1,
    borderColor: "rgba(139,115,85,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  whipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  whipLabel: {
    color: "#8B7355",
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 2,
    marginRight: 3,
  },
  whipStar: {
    fontSize: 14,
  },
});
