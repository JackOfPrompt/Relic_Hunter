import React, { useState, useCallback } from "react";
import { View, StyleSheet, StatusBar, Modal, Text, Pressable } from "react-native";
import { GameProvider, useGame } from "@/context/GameContext";
import { MenuScreen } from "@/screens/MenuScreen";
import { WorldSelectScreen } from "@/screens/WorldSelectScreen";
import { GameScreen } from "@/screens/GameScreen";
import { BossScreen } from "@/screens/BossScreen";
import { GameOverScreen } from "@/screens/GameOverScreen";
import { GameState } from "@/engine/GameEngine";
import { Feather } from "@expo/vector-icons";

function GameRoot() {
  const { screen, setScreen } = useGame();

  const [bossIncomingState, setBossIncomingState] = useState<GameState | null>(null);
  const [finalScore, setFinalScore] = useState(0);
  const [finalCoins, setFinalCoins] = useState(0);
  const [finalKills, setFinalKills] = useState(0);
  const [isVictory, setIsVictory] = useState(false);
  const [paused, setPaused] = useState(false);

  const handleBossMode = useCallback((gameState: GameState) => {
    setBossIncomingState(gameState);
    setScreen("boss");
  }, [setScreen]);

  const handleGameOver = useCallback((score: number, coins: number, kills: number) => {
    setFinalScore(score);
    setFinalCoins(coins);
    setFinalKills(kills);
    setIsVictory(false);
    setScreen("gameover");
  }, [setScreen]);

  const handleVictory = useCallback((score: number, coins: number) => {
    setFinalScore(score);
    setFinalCoins(coins);
    setFinalKills(bossIncomingState?.kills ?? 0);
    setIsVictory(true);
    setScreen("gameover");
  }, [setScreen, bossIncomingState]);

  const handleDefeat = useCallback((score: number, coins: number) => {
    setFinalScore(score);
    setFinalCoins(coins);
    setFinalKills(bossIncomingState?.kills ?? 0);
    setIsVictory(false);
    setScreen("gameover");
  }, [setScreen, bossIncomingState]);

  return (
    <View style={styles.root}>
      <StatusBar hidden />

      {screen === "menu" && <MenuScreen />}
      {screen === "worldSelect" && <WorldSelectScreen />}
      {screen === "game" && (
        <GameScreen
          onBossMode={handleBossMode}
          onGameOver={handleGameOver}
          onPause={() => setPaused(true)}
        />
      )}
      {screen === "boss" && bossIncomingState && (
        <BossScreen
          incomingGameState={bossIncomingState}
          onVictory={handleVictory}
          onDefeat={handleDefeat}
        />
      )}
      {screen === "gameover" && (
        <GameOverScreen
          score={finalScore}
          coins={finalCoins}
          kills={finalKills}
          isVictory={isVictory}
        />
      )}

      {/* Pause modal */}
      <Modal visible={paused} transparent animationType="fade">
        <View style={styles.pauseOverlay}>
          <View style={styles.pauseCard}>
            <Text style={styles.pauseTitle}>PAUSED</Text>
            <Pressable style={styles.pauseBtn} onPress={() => setPaused(false)}>
              <Feather name="play" size={18} color="#1a0a00" />
              <Text style={styles.pauseBtnText}>RESUME</Text>
            </Pressable>
            <Pressable style={styles.pauseSecondary} onPress={() => { setPaused(false); setScreen("menu"); }}>
              <Feather name="home" size={16} color="#8B7355" />
              <Text style={styles.pauseSecondaryText}>Main Menu</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function TabOneScreen() {
  return (
    <GameProvider>
      <GameRoot />
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#080300",
  },
  pauseOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.78)",
    justifyContent: "center",
    alignItems: "center",
  },
  pauseCard: {
    width: 220,
    backgroundColor: "#1a0a00",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(245,200,66,0.3)",
    padding: 24,
    alignItems: "center",
    gap: 14,
  },
  pauseTitle: {
    color: "#F5C842",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  pauseBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F5C842",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    width: "100%",
    justifyContent: "center",
  },
  pauseBtnText: {
    color: "#1a0a00",
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  pauseSecondary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pauseSecondaryText: {
    color: "#8B7355",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
