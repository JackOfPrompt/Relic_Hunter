import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Screen = "menu" | "worldSelect" | "game" | "boss" | "gameover" | "victory";

export interface SaveData {
  coins: number;
  whipLevel: number;
  worldsUnlocked: boolean[];
  highScores: number[];
  bossesDefeated: boolean[];
  totalKills: number;
  artifacts: number;
  audioOn: boolean;
}

const DEFAULT_SAVE: SaveData = {
  coins: 0,
  whipLevel: 1,
  worldsUnlocked: [true, false, false, false],
  highScores: [0, 0, 0, 0],
  bossesDefeated: [false, false, false, false],
  totalKills: 0,
  artifacts: 0,
  audioOn: true,
};

interface GameContextType {
  screen: Screen;
  setScreen: (s: Screen) => void;
  selectedWorld: number;
  setSelectedWorld: (w: number) => void;
  saveData: SaveData;
  updateSave: (partial: Partial<SaveData>) => void;
  currentScore: number;
  setCurrentScore: (s: number) => void;
  addCoins: (n: number) => void;
  unlockWorld: (idx: number) => void;
  defeatBoss: (idx: number) => void;
  loadSave: () => Promise<void>;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<Screen>("menu");
  const [selectedWorld, setSelectedWorld] = useState(0);
  const [saveData, setSaveData] = useState<SaveData>(DEFAULT_SAVE);
  const [currentScore, setCurrentScore] = useState(0);

  const updateSave = useCallback(async (partial: Partial<SaveData>) => {
    setSaveData(prev => {
      const next = { ...prev, ...partial };
      AsyncStorage.setItem("relic_hunter_save", JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const loadSave = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem("relic_hunter_save");
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SaveData>;
        setSaveData({ ...DEFAULT_SAVE, ...parsed });
      }
    } catch {}
  }, []);

  const addCoins = useCallback((n: number) => {
    setSaveData(prev => {
      const next = { ...prev, coins: prev.coins + n };
      AsyncStorage.setItem("relic_hunter_save", JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const unlockWorld = useCallback((idx: number) => {
    setSaveData(prev => {
      const worlds = [...prev.worldsUnlocked];
      worlds[idx] = true;
      const next = { ...prev, worldsUnlocked: worlds };
      AsyncStorage.setItem("relic_hunter_save", JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const defeatBoss = useCallback((idx: number) => {
    setSaveData(prev => {
      const bosses = [...prev.bossesDefeated];
      bosses[idx] = true;
      const worlds = [...prev.worldsUnlocked];
      if (idx + 1 < worlds.length) worlds[idx + 1] = true;
      const next = { ...prev, bossesDefeated: bosses, worldsUnlocked: worlds };
      AsyncStorage.setItem("relic_hunter_save", JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return (
    <GameContext.Provider value={{
      screen, setScreen,
      selectedWorld, setSelectedWorld,
      saveData, updateSave,
      currentScore, setCurrentScore,
      addCoins, unlockWorld, defeatBoss,
      loadSave,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
