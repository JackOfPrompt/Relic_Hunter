import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Animated, Text } from "react-native";
import Svg, { Rect, Circle, G, Line, Path, Polygon, Text as SvgText } from "react-native-svg";
import { GAME_WIDTH, GAME_HEIGHT, BOSS_CONFIGS, WORLDS } from "@/constants/GameConfig";

export interface BossState {
  hp: number;
  maxHp: number;
  phase: number;
  phases: number;
  x: number;
  y: number;
  facing: 1 | -1;
  attacking: boolean;
  stunTimer: number;
  flashTimer: number;
  attackPattern: string;
  attackTimer: number;
  projectiles: Array<{ id: string; x: number; y: number; vx: number; vy: number; color: string }>;
  enraged: boolean;
}

interface Props {
  bossState: BossState;
  worldIndex: number;
  playerX: number;
  playerY: number;
  score: number;
  kills: number;
}

export function BossCanvas({ bossState, worldIndex, playerX, playerY, score, kills }: Props) {
  const world = WORLDS[worldIndex] ?? WORLDS[0];
  const boss = bossState;
  const bossId = ["belloq", "mola_ram", "the_baron", "crystal_titan"][worldIndex] ?? "belloq";

  const hpPct = (boss.hp / boss.maxHp) * 100;
  const hpColor = hpPct > 60 ? "#44FF88" : hpPct > 30 ? "#FFAA00" : "#FF3333";

  const renderArena = () => {
    if (worldIndex === 0) {
      return (
        <>
          <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#0a0500" />
          {/* Golden ark glow */}
          <Rect x={150} y={400} width={90} height={60} fill="#F5C842" opacity={0.3} rx={4} />
          <Rect x={155} y={380} width={80} height={30} fill="#FFD700" opacity={0.25} rx={4} />
          <Circle cx={195} cy={370} r={20} fill="#FFD700" opacity={0.2} />
          {/* Pillars */}
          <Rect x={0}   y={100} width={30} height={500} fill="#3D2B0A" />
          <Rect x={360} y={100} width={30} height={500} fill="#3D2B0A" />
          {/* Ground */}
          <Rect x={0} y={600} width={GAME_WIDTH} height={100} fill="#8B6914" />
          <Rect x={0} y={600} width={GAME_WIDTH} height={6} fill="#F5C842" opacity={0.6} />
        </>
      );
    }
    if (worldIndex === 1) {
      return (
        <>
          <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#0d0000" />
          <Rect x={60} y={560} width={270} height={60} fill="#FF2200" opacity={0.5} rx={2} />
          <Rect x={0}  y={580} width={60}  height={40} fill="#333" />
          <Rect x={330} y={580} width={60} height={40} fill="#333" />
          <Rect x={0}  y={600} width={GAME_WIDTH} height={100} fill="#333" />
          {/* Lava glow */}
          <Rect x={60} y={556} width={270} height={8} fill="#FF6600" opacity={0.8} rx={2} />
        </>
      );
    }
    if (worldIndex === 2) {
      return (
        <>
          <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#040414" />
          <Rect x={0} y={600} width={GAME_WIDTH} height={100} fill="#2a2a4a" />
          <Rect x={0} y={600} width={GAME_WIDTH} height={5} fill="#C0C0D0" opacity={0.5} />
          {/* Battlements */}
          {[0,50,100,150,200,250,300,350].map((bx, i) => (
            <Rect key={i} x={bx} y={0} width={30} height={40} fill="#1a1a3a" />
          ))}
          <Circle cx={330} cy={60} r={25} fill="#EEEEF0" opacity={0.7} />
        </>
      );
    }
    // Crystal Jungle
    return (
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#001000" />
        <Rect x={0} y={600} width={GAME_WIDTH} height={100} fill="#003300" />
        {/* Crystal rune floor */}
        {[40,120,200,280,360].map((rx, i) => (
          <G key={i}>
            <Rect x={rx} y={600} width={30} height={10} fill="#00BFFF" opacity={0.3} rx={2} />
            <Circle cx={rx+15} cy={600} r={5} fill="#00FFCC" opacity={0.5} />
          </G>
        ))}
        {/* Crystal pillars */}
        <Rect x={10}  y={200} width={20} height={420} fill="#003322" />
        <Rect x={360} y={200} width={20} height={420} fill="#003322" />
        <Circle cx={20}  cy={200} r={14} fill="#00BFFF" opacity={0.6} />
        <Circle cx={370} cy={200} r={14} fill="#00BFFF" opacity={0.6} />
      </>
    );
  };

  const renderBoss = () => {
    const bx = boss.x;
    const by = boss.y;
    const flash = boss.flashTimer > 0 ? 0.2 : 1;
    const enrageMult = boss.enraged ? 1.1 : 1;

    if (worldIndex === 0) { // Belloq
      return (
        <G opacity={flash}>
          {/* Robe */}
          <Rect x={bx} y={by+30} width={80} height={90} fill="#7B6B3A" rx={8} />
          {/* Head */}
          <Circle cx={bx+40} cy={by+22} r={22} fill="#D4A574" />
          {/* Staff */}
          <Rect x={bx+(boss.facing===1?70:0)} y={by} width={8} height={100} fill="#8B6914" rx={3} />
          <Circle cx={bx+(boss.facing===1?74:4)} cy={by} r={12} fill="#F5C842" />
          <Circle cx={bx+(boss.facing===1?74:4)} cy={by} r={7} fill="#FFD700" opacity={0.8} />
          {/* Eyes */}
          <Circle cx={bx+34} cy={by+22} r={4} fill="#FF4400" />
          <Circle cx={bx+46} cy={by+22} r={4} fill="#FF4400" />
          {/* Hat */}
          <Rect x={bx+18} y={by+4} width={44} height={6} fill="#3D2B0A" rx={2} />
          <Rect x={bx+24} y={by-8} width={32} height={16} fill="#2D1E0E" rx={3} />
          {boss.enraged && <Circle cx={bx+40} cy={by+22} r={28} fill="#FF4400" opacity={0.15} />}
        </G>
      );
    }
    if (worldIndex === 1) { // Mola Ram
      return (
        <G opacity={flash}>
          {/* Robe */}
          <Path d={`M${bx+6},${by+34} L${bx},${by+120} L${bx+80},${by+120} L${bx+74},${by+34} Z`} fill="#6B0000" />
          {/* Body */}
          <Rect x={bx+12} y={by+32} width={56} height={60} fill="#5a1010" rx={4} />
          {/* Head */}
          <Circle cx={bx+40} cy={by+22} r={22} fill="#8B0000" />
          {/* Horned helmet */}
          <Polygon points={`${bx+14},${by+8} ${bx+18},${by-18} ${bx+26},${by+4}`} fill="#333" />
          <Polygon points={`${bx+66},${by+8} ${bx+62},${by-18} ${bx+54},${by+4}`} fill="#333" />
          {/* Glowing eyes */}
          <Circle cx={bx+32} cy={by+20} r={5} fill="#FF6600" />
          <Circle cx={bx+48} cy={by+20} r={5} fill="#FF6600" />
          {/* Raised heart (attack) */}
          {boss.attacking && (
            <G>
              <Circle cx={bx+40} cy={by-20} r={10} fill="#FF0000" opacity={0.8} />
              <Circle cx={bx+32} cy={by-22} r={7} fill="#FF0000" opacity={0.8} />
              <Circle cx={bx+48} cy={by-22} r={7} fill="#FF0000" opacity={0.8} />
            </G>
          )}
          {boss.enraged && <Rect x={bx} y={by} width={80} height={120} fill="#FF2200" opacity={0.1} rx={6} />}
        </G>
      );
    }
    if (worldIndex === 2) { // The Baron
      return (
        <G opacity={flash}>
          {/* Cape */}
          <Path d={`M${bx+10},${by+30} L${bx-10},${by+120} L${bx+90},${by+120} L${bx+70},${by+30} Z`} fill="#1a2280" />
          {/* Armor */}
          <Rect x={bx+14} y={by+28} width={52} height={70} fill="#4a5a8a" rx={4} />
          {/* Shoulder pads */}
          <Rect x={bx} y={by+28} width={20} height={20} fill="#6a7aaa" rx={4} />
          <Rect x={bx+60} y={by+28} width={20} height={20} fill="#6a7aaa" rx={4} />
          {/* Head */}
          <Circle cx={bx+40} cy={by+22} r={20} fill="#D4A574" />
          {/* Helmet */}
          <Rect x={bx+16} y={by+6} width={48} height={22} fill="#4169E1" rx={4} />
          <Rect x={bx+18} y={by+14} width={44} height={6} fill="#2a3aaa" rx={2} />
          {/* Eyes */}
          <Circle cx={bx+32} cy={by+18} r={3} fill="#00FFFF" />
          <Circle cx={bx+48} cy={by+18} r={3} fill="#00FFFF" />
          {/* Sword */}
          <Rect x={bx+(boss.facing===1?68:4)} y={by+20} width={6} height={80} fill="#CCC" rx={2} />
          <Rect x={bx+(boss.facing===1?58:0)} y={by+40} width={26} height={6} fill="#AAA" rx={2} />
          {boss.enraged && <Rect x={bx} y={by} width={80} height={120} fill="#4169E1" opacity={0.12} rx={6} />}
        </G>
      );
    }
    // Crystal Titan
    return (
      <G opacity={flash}>
        {/* Stone body */}
        <Rect x={bx} y={by+20} width={100} height={120} fill="#606060" rx={10} />
        {/* Crystal chest */}
        <Rect x={bx+20} y={by+30} width={60} height={50} fill="#00BFFF" opacity={0.5} rx={6} />
        {/* Head */}
        <Rect x={bx+10} y={by} width={80} height={30} fill="#707070" rx={8} />
        {/* Crystal eyes */}
        <Circle cx={bx+34} cy={by+14} r={8} fill="#00FFCC" opacity={0.9} />
        <Circle cx={bx+66} cy={by+14} r={8} fill="#00FFCC" opacity={0.9} />
        {/* Crystal shards on shoulders */}
        <Polygon points={`${bx+4},${by+22} ${bx+14},${by-10} ${bx+24},${by+22}`} fill="#00BFFF" opacity={0.8} />
        <Polygon points={`${bx+76},${by+22} ${bx+86},${by-10} ${bx+96},${by+22}`} fill="#00BFFF" opacity={0.8} />
        {/* Phase color shift */}
        {boss.phase >= 2 && <Rect x={bx} y={by} width={100} height={140} fill="#FF00AA" opacity={0.1} rx={10} />}
        {boss.phase >= 3 && <Circle cx={bx+50} cy={by+70} r={60} fill="#FF0000" opacity={0.06} />}
        {boss.enraged && <Rect x={bx} y={by} width={100} height={140} fill="#FF4444" opacity={0.12} rx={10} />}
      </G>
    );
  };

  const renderProjectiles = () => {
    return boss.projectiles.map(proj => (
      <G key={proj.id}>
        <Circle cx={proj.x} cy={proj.y} r={8} fill={proj.color} opacity={0.9} />
        <Circle cx={proj.x} cy={proj.y} r={12} fill={proj.color} opacity={0.3} />
      </G>
    ));
  };

  const renderPlayer = () => {
    return (
      <G>
        <Rect x={playerX+6} y={playerY+14} width={20} height={30} fill="#8B6914" rx={3} />
        <Circle cx={playerX+16} cy={playerY+10} r={12} fill="#D4A574" />
        <Rect x={playerX+2} y={playerY+4} width={28} height={4} fill="#3D2B0A" rx={2} />
        <Rect x={playerX+8} y={playerY} width={16} height={8} fill="#2D1E0E" rx={2} />
      </G>
    );
  };

  const bossName = ["Belloq", "Mola Ram", "The Baron", "Crystal Titan"][worldIndex] ?? "Boss";

  return (
    <View style={styles.container}>
      <Svg width={GAME_WIDTH} height={GAME_HEIGHT} viewBox={`0 0 ${GAME_WIDTH} ${GAME_HEIGHT}`}>
        {renderArena()}
        {renderProjectiles()}
        {renderBoss()}
        {renderPlayer()}

        {/* Boss HP Bar - at top */}
        <G>
          <Rect x={20} y={16} width={350} height={10} fill="#222" rx={5} />
          <Rect x={20} y={16} width={350 * (boss.hp / boss.maxHp)} height={10} fill={hpColor} rx={5} />
          <SvgText x={195} y={25} textAnchor="middle" fontSize={8} fill="white" fontWeight="bold">
            {bossName.toUpperCase()}
          </SvgText>
        </G>

        {/* Phase indicator */}
        <G>
          {Array.from({ length: boss.phases }).map((_, i) => (
            <Circle key={i} cx={180 + i * 14} cy={36} r={4}
              fill={i < boss.phase ? world.accentColor : "#333"}
              stroke={world.accentColor} strokeWidth={1} />
          ))}
        </G>

        {/* Enrage warning */}
        {boss.enraged && (
          <SvgText x={GAME_WIDTH / 2} y={80} textAnchor="middle" fontSize={16} fontWeight="bold"
            fill="#FF3333" stroke="#000" strokeWidth={2}>
            ⚠ ENRAGED ⚠
          </SvgText>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    overflow: "hidden",
  },
});
