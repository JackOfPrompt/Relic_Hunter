import React, { useRef, useCallback } from "react";
import { View, StyleSheet, Platform, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
  const insets = useSafeAreaInsets();
  const stateRef = useRef<ControlState>({ left: false, right: false, jump: false, whip: false, shoot: false, slide: false });

  const update = useCallback((partial: Partial<ControlState>) => {
    stateRef.current = { ...stateRef.current, ...partial };
    onControlsChange({ ...stateRef.current });
  }, [onControlsChange]);

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const DpadBtn = ({ dir, icon }: { dir: "left" | "right" | "slide"; icon: any }) => (
    <Pressable
      style={({ pressed }) => [styles.dpadBtn, pressed && styles.dpadBtnPressed, dir === "slide" && styles.slideBtn]}
      onPressIn={() => { if (dir === "slide") { update({ slide: true }); } else { update({ [dir]: true }); } }}
      onPressOut={() => { if (dir === "slide") { update({ slide: false }); } else { update({ [dir]: false }); } }}
    >
      <Feather name={icon} size={22} color="#FFF8E7" />
    </Pressable>
  );

  const ActionBtn = ({ label, color, onPress }: { label: string; color: string; onPress: () => void }) => (
    <Pressable
      style={({ pressed }) => [styles.actionBtn, { borderColor: color, backgroundColor: pressed ? color + "44" : "rgba(0,0,0,0.6)" }]}
      onPress={onPress}
    >
      <Text style={[styles.actionBtnText, { color }]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={[styles.overlay, { paddingBottom: bottomPad + 8 }]}>
      {/* D-pad left side */}
      <View style={styles.dpadContainer}>
        <View style={styles.dpadRow}>
          <DpadBtn dir="left" icon="chevron-left" />
          <View style={styles.dpadGap} />
          <DpadBtn dir="right" icon="chevron-right" />
        </View>
        <DpadBtn dir="slide" icon="arrow-down" />
      </View>

      {/* Action buttons right side */}
      <View style={styles.actionContainer}>
        <View style={styles.actionTopRow}>
          <ActionBtn label="WHIP" color={worldAccentColor} onPress={onWhipPress} />
        </View>
        <View style={styles.actionBottomRow}>
          <ActionBtn label="SHOOT" color="#FFD700" onPress={onShootPress} />
          <ActionBtn label="JUMP" color="#44FF88" onPress={onJumpPress} />
        </View>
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
    paddingHorizontal: 12,
    paddingTop: 8,
    zIndex: 20,
  },
  dpadContainer: {
    gap: 6,
    alignItems: "center",
  },
  dpadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dpadGap: {
    width: 14,
  },
  dpadBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(0,0,0,0.65)",
    borderWidth: 2,
    borderColor: "rgba(255,248,231,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  dpadBtnPressed: {
    backgroundColor: "rgba(245,200,66,0.2)",
    borderColor: "#F5C842",
  },
  slideBtn: {
    width: 48,
    height: 40,
    borderRadius: 20,
  },
  actionContainer: {
    gap: 8,
    alignItems: "flex-end",
  },
  actionTopRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  actionBottomRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    width: 72,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  actionBtnText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
});
