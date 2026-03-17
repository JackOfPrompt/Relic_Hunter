import React, { useRef, useEffect, useCallback, useState } from "react";
import { View, StyleSheet, Dimensions, Pressable, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { GameCanvas } from "@/components/game/GameCanvas";
import { HUD } from "@/components/game/HUD";
import { Controls } from "@/components/game/Controls";
import { createInitialState, stepGame, GameState, Controls as ControlsType } from "@/engine/GameEngine";
import { useGame } from "@/context/GameContext";
import { WORLDS, GAME_WIDTH, GAME_HEIGHT } from "@/constants/GameConfig";
import { soundEngine } from "@/utils/SoundEngine";

const { width: DW, height: DH } = Dimensions.get("window");
const SW = Math.max(DW, DH);
const SH = Math.min(DW, DH);
const SCALE = Math.min(SW / GAME_WIDTH, SH / GAME_HEIGHT);

interface Props {
  onBossMode: (gameState: GameState) => void;
  onGameOver: (score: number, coins: number, kills: number) => void;
  onPause: () => void;
}

export function GameScreen({ onBossMode, onGameOver, onPause }: Props) {
  const { selectedWorld, saveData, updateSave } = useGame();
  const world = WORLDS[selectedWorld] ?? WORLDS[0];

  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialState(selectedWorld, saveData.whipLevel, world.theme, world.enemyTypes)
  );
  const [flashEffect, setFlashEffect] = useState(false);

  const controlsRef = useRef<ControlsType>({
    left: false, right: false, jump: false, whip: false, shoot: false, slide: false,
    jumpConsumed: false, whipConsumed: false, shootConsumed: false,
  });

  const gameStateRef   = useRef(gameState);
  const animRef        = useRef<number | null>(null);
  const prevHpRef      = useRef(100);
  const prevCoinsRef   = useRef(0);
  const prevAliveRef   = useRef<number>(0);

  gameStateRef.current = gameState;

  const musicStartedRef = useRef(false);

  useEffect(() => {
    if (saveData.audioOn) {
      soundEngine.resume();
      soundEngine.startMusic();
      musicStartedRef.current = true;
    }
    return () => { soundEngine.stopMusic(); musicStartedRef.current = false; };
  }, [saveData.audioOn]);

  const gameLoop = useCallback(() => {
    const ctrl = { ...controlsRef.current };
    const next = stepGame(gameStateRef.current, ctrl);

    controlsRef.current.jumpConsumed  = ctrl.jump;
    controlsRef.current.whipConsumed  = ctrl.whip;
    controlsRef.current.shootConsumed = ctrl.shoot;

    if (next.player.hp < prevHpRef.current) {
      setFlashEffect(true);
      setTimeout(() => setFlashEffect(false), 120);
      if (saveData.audioOn) soundEngine.playHit();
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    prevHpRef.current = next.player.hp;

    if (next.coins > prevCoinsRef.current) {
      if (saveData.audioOn) soundEngine.playCoin();
      prevCoinsRef.current = next.coins;
    }

    const aliveCount = next.enemies.filter((e: any) => e.alive).length;
    if (aliveCount < prevAliveRef.current && saveData.audioOn) soundEngine.playEnemyDeath();
    prevAliveRef.current = aliveCount;

    setGameState(next);

    if (!next.player.alive || !next.running) {
      soundEngine.stopMusic();
      if (next.bossMode) {
        onBossMode(next);
      } else {
        onGameOver(next.score, next.coins, next.kills);
      }
      return;
    }

    animRef.current = requestAnimationFrame(gameLoop);
  }, [onBossMode, onGameOver, saveData.audioOn]);

  useEffect(() => {
    animRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [gameLoop]);

  const handleControlsChange = useCallback((ctrl: any) => {
    controlsRef.current = { ...controlsRef.current, ...ctrl };
  }, []);

  const ensureMusicPlaying = useCallback(() => {
    if (saveData.audioOn && !musicStartedRef.current) {
      soundEngine.resume();
      soundEngine.startMusic();
      musicStartedRef.current = true;
    } else if (saveData.audioOn) {
      soundEngine.resume();
    }
  }, [saveData.audioOn]);

  const handleJump = useCallback(() => {
    ensureMusicPlaying();
    if (saveData.audioOn) soundEngine.playJump();
    controlsRef.current.jump = true;
    controlsRef.current.jumpConsumed = false;
    setTimeout(() => { controlsRef.current.jump = false; }, 80);
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
  }, [saveData.audioOn, ensureMusicPlaying]);

  const handleWhip = useCallback(() => {
    ensureMusicPlaying();
    if (saveData.audioOn) soundEngine.playWhipCrack();
    controlsRef.current.whip = true;
    controlsRef.current.whipConsumed = false;
    setTimeout(() => { controlsRef.current.whip = false; }, 60);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [saveData.audioOn, ensureMusicPlaying]);

  const handleShoot = useCallback(() => {
    ensureMusicPlaying();
    if (saveData.audioOn) soundEngine.playShoot();
    controlsRef.current.shoot = true;
    controlsRef.current.shootConsumed = false;
    setTimeout(() => { controlsRef.current.shoot = false; }, 60);
  }, [saveData.audioOn, ensureMusicPlaying]);

  return (
    <View style={[styles.container, { backgroundColor: world.bgColor }]}>
      {/* Pause button */}
      <View style={styles.pauseArea}>
        <Pressable onPress={onPause} style={styles.pauseBtn}>
          <Feather name="pause" size={16} color="#FFF8E7" />
        </Pressable>
      </View>

      {/* Centered + scaled game canvas */}
      <View style={styles.canvasWrap}>
        <View style={{ transform: [{ scale: SCALE }], transformOrigin: "center center" as any }}>
          <GameCanvas gameState={gameState} worldIndex={selectedWorld} flashEffect={flashEffect} />
        </View>
      </View>

      {/* HUD overlaid top */}
      <HUD gameState={gameState} worldIndex={selectedWorld} />

      {/* Controls overlaid bottom corners */}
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
    justifyContent: "center",
  },
  pauseArea: {
    position: "absolute",
    top: 8,
    right: 14,
    zIndex: 30,
  },
  pauseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,248,231,0.2)",
  },
});
