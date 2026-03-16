import React, { useRef, useEffect, useCallback, useState } from "react";
import { View, StyleSheet, Dimensions, Animated, Pressable, Text, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { GameCanvas } from "@/components/game/GameCanvas";
import { HUD } from "@/components/game/HUD";
import { Controls } from "@/components/game/Controls";
import { createInitialState, stepGame, GameState, Controls as ControlsType } from "@/engine/GameEngine";
import { useGame } from "@/context/GameContext";
import { WORLDS, GAME_WIDTH, GAME_HEIGHT } from "@/constants/GameConfig";

const { width: SW, height: SH } = Dimensions.get("window");
const SCALE = Math.min(SW / GAME_WIDTH, (SH * 0.62) / GAME_HEIGHT);

interface Props {
  onBossMode: (gameState: GameState) => void;
  onGameOver: (score: number, coins: number, kills: number) => void;
  onPause: () => void;
}

export function GameScreen({ onBossMode, onGameOver, onPause }: Props) {
  const { selectedWorld, saveData } = useGame();
  const world = WORLDS[selectedWorld] ?? WORLDS[0];
  const insets = useSafeAreaInsets();

  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialState(selectedWorld, saveData.whipLevel, world.theme, world.enemyTypes)
  );
  const [flashEffect, setFlashEffect] = useState(false);

  const controlsRef = useRef<ControlsType>({
    left: false, right: false, jump: false, whip: false, shoot: false, slide: false,
    jumpConsumed: false, whipConsumed: false, shootConsumed: false,
  });

  const gameStateRef = useRef(gameState);
  const animRef = useRef<number | null>(null);
  const lastHpRef = useRef(100);
  const prevHpRef = useRef(100);

  gameStateRef.current = gameState;

  const gameLoop = useCallback(() => {
    const ctrl = { ...controlsRef.current };
    const next = stepGame(gameStateRef.current, ctrl);

    // Consume one-shot inputs
    controlsRef.current.jumpConsumed = ctrl.jump;
    controlsRef.current.whipConsumed = ctrl.whip;
    controlsRef.current.shootConsumed = ctrl.shoot;

    // Flash effect on damage
    if (next.player.hp < prevHpRef.current) {
      setFlashEffect(true);
      setTimeout(() => setFlashEffect(false), 120);
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    prevHpRef.current = next.player.hp;

    setGameState(next);

    if (!next.player.alive || !next.running) {
      if (next.bossMode) {
        onBossMode(next);
      } else {
        onGameOver(next.score, next.coins, next.kills);
      }
      return;
    }

    animRef.current = requestAnimationFrame(gameLoop);
  }, [onBossMode, onGameOver]);

  useEffect(() => {
    animRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [gameLoop]);

  const handleControlsChange = useCallback((ctrl: Omit<ControlsType, "jumpConsumed" | "whipConsumed" | "shootConsumed">) => {
    controlsRef.current = { ...controlsRef.current, ...ctrl };
  }, []);

  const handleJump = useCallback(() => {
    controlsRef.current.jump = true;
    controlsRef.current.jumpConsumed = false;
    setTimeout(() => { controlsRef.current.jump = false; }, 80);
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
  }, []);

  const handleWhip = useCallback(() => {
    controlsRef.current.whip = true;
    controlsRef.current.whipConsumed = false;
    setTimeout(() => { controlsRef.current.whip = false; }, 60);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const handleShoot = useCallback(() => {
    controlsRef.current.shoot = true;
    controlsRef.current.shootConsumed = false;
    setTimeout(() => { controlsRef.current.shoot = false; }, 60);
  }, []);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: world.bgColor }]}>
      {/* Pause button */}
      <View style={[styles.pauseArea, { top: topPad + 48 }]}>
        <Pressable onPress={onPause} style={styles.pauseBtn}>
          <Feather name="pause" size={18} color="#FFF8E7" />
        </Pressable>
      </View>

      {/* Game canvas - centered and scaled */}
      <View style={styles.canvasWrap}>
        <View style={{ transform: [{ scale: SCALE }], transformOrigin: "top center" as any }}>
          <GameCanvas gameState={gameState} worldIndex={selectedWorld} flashEffect={flashEffect} />
        </View>
      </View>

      {/* HUD */}
      <HUD gameState={gameState} worldIndex={selectedWorld} />

      {/* Controls */}
      <Controls
        onControlsChange={handleControlsChange}
        onJumpPress={handleJump}
        onWhipPress={handleWhip}
        onShootPress={handleShoot}
        worldAccentColor={world.accentColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  canvasWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 60,
  },
  pauseArea: {
    position: "absolute",
    right: 16,
    zIndex: 30,
  },
  pauseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,248,231,0.2)",
  },
});
