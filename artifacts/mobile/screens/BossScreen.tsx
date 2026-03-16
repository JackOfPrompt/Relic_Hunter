import React, { useRef, useEffect, useCallback, useState } from "react";
import { View, StyleSheet, Dimensions, Animated, Text, Pressable, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { BossCanvas, BossState } from "@/components/game/BossCanvas";
import { Controls } from "@/components/game/Controls";
import { GameState } from "@/engine/GameEngine";
import { useGame } from "@/context/GameContext";
import { BOSS_CONFIGS, WORLDS, GAME_WIDTH, GAME_HEIGHT, GRAVITY } from "@/constants/GameConfig";

const { width: DW, height: DH } = Dimensions.get("window");
const SW = Math.max(DW, DH);
const SH = Math.min(DW, DH);
const SCALE = Math.min(SW / GAME_WIDTH, SH / GAME_HEIGHT);

const BOSS_IDS = ["belloq", "mola_ram", "the_baron", "crystal_titan"];
const GROUND_Y = 255; // matches ground platform y (295) minus player height (42) + some offset

interface Props {
  incomingGameState: GameState;
  onVictory: (score: number, coins: number) => void;
  onDefeat: (score: number, coins: number) => void;
}

interface PlayerSim {
  x: number; y: number;
  vx: number; vy: number;
  grounded: boolean;
  hp: number; maxHp: number;
  invTimer: number;
  alive: boolean;
}

function uid() { return Date.now().toString(36) + Math.random().toString(36).substr(2, 5); }

export function BossScreen({ incomingGameState, onVictory, onDefeat }: Props) {
  const { selectedWorld, saveData } = useGame();
  const world = WORLDS[selectedWorld] ?? WORLDS[0];
  const bossId = BOSS_IDS[selectedWorld] ?? "belloq";
  const bossConfig = BOSS_CONFIGS[bossId];

  const [playerState, setPlayerState] = useState<PlayerSim>({
    x: 60, y: GROUND_Y, vx: 0, vy: 0,
    grounded: false,
    hp: incomingGameState.player.hp, maxHp: 100,
    invTimer: 0, alive: true,
  });

  const [bossState, setBossState] = useState<BossState>({
    hp: bossConfig.hp, maxHp: bossConfig.hp,
    phase: 1, phases: bossConfig.phases,
    x: GAME_WIDTH / 2 - 40, y: 180,
    facing: -1,
    attacking: false,
    stunTimer: 0,
    flashTimer: 0,
    attackPattern: "idle",
    attackTimer: 0,
    projectiles: [],
    enraged: false,
  });

  const [score, setScore] = useState(incomingGameState.score);
  const [coins, setCoins] = useState(incomingGameState.coins);
  const [flashEffect, setFlashEffect] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const introOpacity = useRef(new Animated.Value(1)).current;

  const playerRef = useRef(playerState);
  const bossRef = useRef(bossState);
  const controlsRef = useRef({ left: false, right: false, jump: false, whip: false, shoot: false, slide: false, jumpConsumed: false, whipConsumed: false, shootConsumed: false });
  const animRef = useRef<number | null>(null);
  const runningRef = useRef(false);
  const outcomeHandledRef = useRef(false);
  const scoreRef = useRef(incomingGameState.score);
  const coinsRef = useRef(incomingGameState.coins);

  playerRef.current = playerState;
  bossRef.current = bossState;

  useEffect(() => {
    setTimeout(() => {
      Animated.timing(introOpacity, { toValue: 0, duration: 600, useNativeDriver: false }).start(() => setShowIntro(false));
    }, 2000);
  }, []);

  useEffect(() => {
    if (!showIntro) {
      runningRef.current = true;
      animRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      runningRef.current = false;
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [showIntro]);

  const whipLevel = saveData.whipLevel;
  const whipRange = [120, 160, 200, 240, 300][Math.min(whipLevel - 1, 4)];
  const whipDmg = [15, 20, 28, 35, 60][Math.min(whipLevel - 1, 4)];

  const gameLoop = useCallback(() => {
    if (!runningRef.current) return;

    const p = { ...playerRef.current };
    const b = { ...bossRef.current };
    const ctrl = controlsRef.current;

    if (ctrl.left)       { p.vx = -5; }
    else if (ctrl.right) { p.vx = 5;  }
    else                 { p.vx *= 0.7; }

    if (ctrl.jump && !ctrl.jumpConsumed && p.grounded) {
      p.vy = -12;
      p.grounded = false;
      ctrl.jumpConsumed = true;
    }

    p.vy += GRAVITY;
    p.x += p.vx;
    p.y += p.vy;

    if (p.y >= GROUND_Y) { p.y = GROUND_Y; p.vy = 0; p.grounded = true; }
    if (p.x < 10) p.x = 10;
    if (p.x > GAME_WIDTH - 50) p.x = GAME_WIDTH - 50;
    if (p.invTimer > 0) p.invTimer--;

    b.attackTimer--;
    if (b.stunTimer > 0) b.stunTimer--;
    if (b.flashTimer > 0) b.flashTimer--;

    const bCX = b.x + 40;
    b.facing = bCX > p.x + 16 ? -1 : 1;

    if (b.attackTimer <= 0 && b.stunTimer <= 0) {
      if (Math.random() < 0.4) {
        b.attacking = true;
        b.attackPattern = "shoot";
        b.attackTimer = b.enraged ? 60 : 90;
        const projCount = b.phase === 1 ? 2 : b.phase === 2 ? 3 : 4;
        const newProjs = Array.from({ length: projCount }).map((_, i) => {
          const angle = (Math.PI * i) / (projCount - 1) + Math.PI * (b.facing === 1 ? 0 : -1);
          const speed = 3.5 + b.phase * 0.5;
          return {
            id: uid(),
            x: b.x + 40, y: b.y + 20,
            vx: Math.cos(angle + i * 0.3) * speed,
            vy: Math.sin(angle + i * 0.3) * speed - 2,
            color: bossConfig.color,
          };
        });
        b.projectiles = [...b.projectiles, ...newProjs];
      } else {
        b.attacking = false;
        b.attackPattern = "charge";
        b.attackTimer = b.enraged ? 40 : 70;
        const dir = p.x > bCX ? 1 : -1;
        b.x += dir * (4 + b.phase);
      }
    }

    if (b.stunTimer <= 0) {
      const dx = (p.x + 16) - bCX;
      if (Math.abs(dx) > 100) {
        b.x += Math.sign(dx) * (1.2 + b.phase * 0.5);
      }
    }

    b.x = Math.max(20, Math.min(GAME_WIDTH - 110, b.x));

    b.projectiles = b.projectiles.map(proj => ({
      ...proj,
      x: proj.x + proj.vx,
      y: proj.y + proj.vy,
      vy: proj.vy + 0.12,
    })).filter(proj => proj.x > -50 && proj.x < GAME_WIDTH + 50 && proj.y < GAME_HEIGHT + 80);

    if (ctrl.whip && !ctrl.whipConsumed && b.stunTimer <= 0) {
      const dist = Math.abs((p.x + 16) - bCX);
      if (dist < whipRange + 40) {
        b.hp -= whipDmg;
        b.flashTimer = 10;
        b.stunTimer = 30;
        b.projectiles = [];
        scoreRef.current += 150;
        setScore(scoreRef.current);
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      }
      ctrl.whipConsumed = true;
    }

    if (ctrl.shoot && !ctrl.shootConsumed) {
      b.hp -= 20;
      b.flashTimer = 6;
      ctrl.shootConsumed = true;
    }

    const newPhase = Math.max(1, Math.ceil((b.maxHp - b.hp) / (b.maxHp / b.phases)) + 1);
    if (newPhase > b.phase && newPhase <= b.phases) {
      b.phase = newPhase;
      b.stunTimer = 60;
      b.attackTimer = 100;
    }
    b.enraged = b.hp < b.maxHp * 0.25;

    for (const proj of b.projectiles) {
      if (p.invTimer <= 0 &&
        proj.x > p.x && proj.x < p.x + 32 &&
        proj.y > p.y && proj.y < p.y + 42) {
        p.hp -= 12 + b.phase * 3;
        p.invTimer = 60;
        p.vy = -5;
        setFlashEffect(true);
        setTimeout(() => setFlashEffect(false), 120);
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
    }

    if (p.invTimer <= 0 && Math.abs((p.x + 16) - bCX) < 55 && Math.abs((p.y + 21) - (b.y + 50)) < 60) {
      p.hp -= 8 + b.phase * 2;
      p.invTimer = 80;
      p.vx = (p.x < bCX ? -1 : 1) * 5;
      p.vy = -7;
      setFlashEffect(true);
      setTimeout(() => setFlashEffect(false), 120);
    }

    if (p.hp <= 0 && !outcomeHandledRef.current) {
      outcomeHandledRef.current = true;
      runningRef.current = false;
      setPlayerState({ ...p, hp: 0, alive: false });
      setTimeout(() => onDefeat(scoreRef.current, coinsRef.current), 500);
      return;
    }

    if (b.hp <= 0 && !outcomeHandledRef.current) {
      outcomeHandledRef.current = true;
      runningRef.current = false;
      scoreRef.current += 5000;
      coinsRef.current += 20;
      setBossState({ ...b, hp: 0 });
      setPlayerState(p);
      setTimeout(() => onVictory(scoreRef.current, coinsRef.current), 800);
      return;
    }

    setPlayerState(p);
    setBossState({ ...b });
    animRef.current = requestAnimationFrame(gameLoop);
  }, [whipDmg, whipRange, bossConfig.color]);

  const hpPct = (playerState.hp / playerState.maxHp) * 100;
  const hpColor = hpPct > 60 ? "#44FF88" : hpPct > 25 ? "#FFAA00" : "#FF3333";
  const bossHpPct = Math.max(0, (bossState.hp / bossState.maxHp) * 100);
  const bossHpColor = bossHpPct > 60 ? "#44FF88" : bossHpPct > 30 ? "#FFAA00" : "#FF3333";
  const bossName = ["Belloq", "Mola Ram", "The Baron", "Crystal Titan"][selectedWorld] ?? "Boss";
  const bossSubtitle = ["Guardian of the Ark", "High Priest of Doom", "Commander of Brunwald", "Ancient Stone Guardian"][selectedWorld] ?? "";

  return (
    <View style={[styles.container, { backgroundColor: world.bgColor }]}>
      {showIntro && (
        <Animated.View style={[styles.introOverlay, { opacity: introOpacity }]}>
          <Text style={styles.introWorld}>{world.subtitle}</Text>
          <Text style={styles.introName}>{bossName}</Text>
          <Text style={styles.introSubtitle}>{bossSubtitle}</Text>
          <Text style={styles.introPrepare}>PREPARE TO FIGHT</Text>
        </Animated.View>
      )}

      {/* Boss HP top center */}
      <View style={styles.bossHpBar}>
        <Text style={[styles.bossHpLabel, { color: world.accentColor }]}>{bossName.toUpperCase()}</Text>
        <View style={styles.bossHpBg}>
          <View style={[styles.bossHpFill, { width: `${bossHpPct}%` as any, backgroundColor: bossHpColor }]} />
        </View>
        <View style={styles.phaseRow}>
          {Array.from({ length: bossState.phases }).map((_, i) => (
            <View key={i} style={[styles.phaseDot, { backgroundColor: i < bossState.phase ? world.accentColor : "#333", borderColor: world.accentColor }]} />
          ))}
          {bossState.enraged && <Text style={styles.enragedText}>⚠ ENRAGED</Text>}
        </View>
      </View>

      {/* Canvas */}
      <View style={styles.canvasWrap}>
        <View style={{ transform: [{ scale: SCALE }], transformOrigin: "center center" as any }}>
          <BossCanvas
            bossState={bossState}
            worldIndex={selectedWorld}
            playerX={playerState.x}
            playerY={playerState.y}
            score={score}
            kills={incomingGameState.kills}
          />
        </View>
      </View>

      {/* Player HP - bottom left */}
      <View style={styles.playerHpBar}>
        <Text style={styles.playerHpLabel}>HP</Text>
        <View style={styles.playerHpBg}>
          <View style={[styles.playerHpFill, { width: `${hpPct}%` as any, backgroundColor: hpColor }]} />
        </View>
        <Text style={[styles.playerHpNum, { color: hpColor }]}>{Math.max(0, playerState.hp)}</Text>
      </View>

      {/* Flash overlay */}
      {flashEffect && (
        <View style={[styles.flashOverlay, { backgroundColor: "rgba(255,0,0,0.14)" }]} pointerEvents="none" />
      )}

      <Controls
        onControlsChange={(ctrl) => { controlsRef.current = { ...controlsRef.current, ...ctrl }; }}
        onJumpPress={() => {
          controlsRef.current.jump = true;
          controlsRef.current.jumpConsumed = false;
          setTimeout(() => { controlsRef.current.jump = false; }, 80);
        }}
        onWhipPress={() => {
          controlsRef.current.whip = true;
          controlsRef.current.whipConsumed = false;
          setTimeout(() => { controlsRef.current.whip = false; }, 60);
          if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }}
        onShootPress={() => {
          controlsRef.current.shoot = true;
          controlsRef.current.shootConsumed = false;
          setTimeout(() => { controlsRef.current.shoot = false; }, 60);
        }}
        worldAccentColor={world.accentColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  canvasWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
  },
  bossHpBar: {
    position: "absolute",
    top: 8,
    left: 90,
    right: 90,
    zIndex: 20,
    gap: 2,
    alignItems: "center",
  },
  bossHpLabel: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
    textAlign: "center",
  },
  bossHpBg: {
    width: "100%",
    height: 9,
    backgroundColor: "#222",
    borderRadius: 5,
    overflow: "hidden",
  },
  bossHpFill: {
    height: "100%",
    borderRadius: 5,
  },
  phaseRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  phaseDot: {
    width: 7, height: 7, borderRadius: 4,
    borderWidth: 1,
  },
  enragedText: {
    color: "#FF3333",
    fontSize: 8,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
    marginLeft: 4,
  },
  playerHpBar: {
    position: "absolute",
    bottom: 80,
    left: 16,
    right: 220,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    zIndex: 20,
  },
  playerHpLabel: {
    color: "#FFF8E7",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    width: 16,
  },
  playerHpBg: {
    flex: 1,
    height: 7,
    backgroundColor: "#333",
    borderRadius: 4,
    overflow: "hidden",
  },
  playerHpFill: {
    height: "100%",
    borderRadius: 4,
  },
  playerHpNum: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    width: 24,
    textAlign: "right",
  },
  introOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
    gap: 6,
  },
  introWorld: {
    color: "#8B7355",
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 4,
  },
  introName: {
    color: "#F5C842",
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    letterSpacing: 3,
  },
  introSubtitle: {
    color: "#FFF8E7",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    opacity: 0.7,
  },
  introPrepare: {
    color: "#FF3333",
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
    marginTop: 12,
  },
});
