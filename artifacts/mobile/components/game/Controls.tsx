import React, { useRef, useCallback } from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";

interface ControlState {
  left: boolean;
  right: boolean;
  jump: boolean;
  whip: boolean;
  shoot: boolean;
  slide: boolean;
}

interface Props {
  onControlsChange: (controls: ControlState) => void;
  onJumpPress: () => void;
  onWhipPress: () => void;
  onShootPress: () => void;
  worldAccentColor: string;
}

export function Controls({ onControlsChange, onJumpPress, onWhipPress, onShootPress, worldAccentColor }: Props) {
  const stateRef = useRef<ControlState>({ left: false, right: false, jump: false, whip: false, shoot: false, slide: false });

  const update = useCallback((partial: Partial<ControlState>) => {
    stateRef.current = { ...stateRef.current, ...partial };
    onControlsChange({ ...stateRef.current });
  }, [onControlsChange]);

  return (
    <View style={styles.overlay}>
      {/* D-pad — bottom left */}
      <View style={styles.dpadContainer}>
        <View style={styles.dpadRow}>
          <Pressable
            style={({ pressed }) => [styles.dpadBtn, pressed && styles.dpadBtnPressed]}
            onPressIn={() => update({ left: true })}
            onPressOut={() => update({ left: false })}
          >
            <Feather name="chevron-left" size={20} color="#FFF8E7" />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.dpadBtn, styles.slideBtn, pressed && styles.dpadBtnPressed]}
            onPressIn={() => update({ slide: true })}
            onPressOut={() => update({ slide: false })}
          >
            <Feather name="arrow-down" size={14} color="#FFF8E7" />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.dpadBtn, pressed && styles.dpadBtnPressed]}
            onPressIn={() => update({ right: true })}
            onPressOut={() => update({ right: false })}
          >
            <Feather name="chevron-right" size={20} color="#FFF8E7" />
          </Pressable>
        </View>
      </View>

      {/* Action buttons — bottom right */}
      <View style={styles.actionContainer}>
        <Pressable
          style={({ pressed }) => [styles.actionBtn, { borderColor: worldAccentColor }, pressed && { backgroundColor: worldAccentColor + "44" }]}
          onPress={onWhipPress}
        >
          <Text style={[styles.actionLabel, { color: worldAccentColor }]}>WHIP</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.actionBtn, { borderColor: "#FFD700" }, pressed && { backgroundColor: "#FFD70044" }]}
          onPress={onShootPress}
        >
          <Text style={[styles.actionLabel, { color: "#FFD700" }]}>GUN</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.actionBtn, { borderColor: "#44FF88" }, pressed && { backgroundColor: "#44FF8844" }]}
          onPress={onJumpPress}
        >
          <Text style={[styles.actionLabel, { color: "#44FF88" }]}>JUMP</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingBottom: 14,
    zIndex: 20,
  },
  dpadContainer: {
    gap: 4,
  },
  dpadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dpadBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderWidth: 1.5,
    borderColor: "rgba(255,248,231,0.28)",
    justifyContent: "center",
    alignItems: "center",
  },
  dpadBtnPressed: {
    backgroundColor: "rgba(245,200,66,0.22)",
    borderColor: "#F5C842",
  },
  slideBtn: {
    width: 40,
    height: 38,
    borderRadius: 12,
  },
  actionContainer: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-end",
  },
  actionBtn: {
    width: 60,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  actionLabel: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
});
