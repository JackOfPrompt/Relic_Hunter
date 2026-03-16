import React from "react";
import { View, StyleSheet } from "react-native";
import Svg, { Rect, Circle, G, Path, Polygon, Text as SvgText } from "react-native-svg";
import { GAME_WIDTH, GAME_HEIGHT, WORLDS } from "@/constants/GameConfig";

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

const GROUND = 295; // ground platform y

export function BossCanvas({ bossState, worldIndex, playerX, playerY, score, kills }: Props) {
  const world = WORLDS[worldIndex] ?? WORLDS[0];
  const boss = bossState;
  const hpColor = boss.hp / boss.maxHp > 0.6 ? "#44FF88" : boss.hp / boss.maxHp > 0.3 ? "#FFAA00" : "#FF3333";
  const flash = boss.flashTimer > 0 ? 0.2 : 1;
  const bossName = ["Belloq", "Mola Ram", "The Baron", "Crystal Titan"][worldIndex] ?? "Boss";

  const renderArena = () => {
    if (worldIndex === 0) return ( // Egypt
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#0a0500" />
        {/* Hieroglyph columns */}
        <Rect x={0}  y={0} width={28} height={295} fill="#3D2B0A" />
        <Rect x={672} y={0} width={28} height={295} fill="#3D2B0A" />
        {/* Torches */}
        <Circle cx={38}  cy={60} r={14} fill="#FF6600" opacity={0.55} />
        <Circle cx={662} cy={60} r={14} fill="#FF6600" opacity={0.55} />
        {/* Golden ark glow */}
        <Rect x={310} y={240} width={80} height={50} fill="#F5C842" opacity={0.25} rx={4} />
        <Rect x={316} y={222} width={68} height={24} fill="#FFD700" opacity={0.18} rx={3} />
        <Circle cx={350} cy={214} r={16} fill="#FFD700" opacity={0.15} />
        {/* Ground */}
        <Rect x={0} y={GROUND} width={GAME_WIDTH} height={GAME_HEIGHT - GROUND} fill="#8B6914" />
        <Rect x={0} y={GROUND} width={GAME_WIDTH} height={5} fill="#F5C842" opacity={0.6} />
      </>
    );
    if (worldIndex === 1) return ( // Temple
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#0d0000" />
        {/* Lava gap in floor */}
        <Rect x={240} y={GROUND} width={220} height={50} fill="#FF2200" opacity={0.55} />
        <Rect x={240} y={GROUND} width={220} height={7}  fill="#FF6600" opacity={0.85} />
        {/* Stone blocks left & right */}
        <Rect x={0}   y={GROUND} width={240}  height={GAME_HEIGHT - GROUND} fill="#2a0000" />
        <Rect x={460} y={GROUND} width={240}  height={GAME_HEIGHT - GROUND} fill="#2a0000" />
        {/* Chains from ceiling */}
        {[80,200,360,500,630].map((cx, i) => (
          <Path key={i} d={`M${cx},0 L${cx},${100+i*18}`} stroke="#555" strokeWidth={2.5} opacity={0.45} />
        ))}
        {/* Lit torches */}
        <Circle cx={60}  cy={50} r={12} fill="#FF4400" opacity={0.6} />
        <Circle cx={640} cy={50} r={12} fill="#FF4400" opacity={0.6} />
      </>
    );
    if (worldIndex === 2) return ( // Castle
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#040414" />
        {/* Battlement silhouettes */}
        {[0,50,100,150,200,250,300,350,400,450,500,550,600,650].map((bx, i) => (
          <Rect key={i} x={bx} y={0} width={30} height={38} fill="#0d0d2a" />
        ))}
        {/* Moon */}
        <Circle cx={580} cy={70} r={28} fill="#EEEEF0" opacity={0.7} />
        <Circle cx={596} cy={62} r={22} fill="#040414" />
        {/* Ground */}
        <Rect x={0} y={GROUND} width={GAME_WIDTH} height={GAME_HEIGHT - GROUND} fill="#2a2a4a" />
        <Rect x={0} y={GROUND} width={GAME_WIDTH} height={5} fill="#C0C0D0" opacity={0.5} />
        {/* Armory racks */}
        <Rect x={30}  y={GROUND - 60} width={6} height={55} fill="#888" />
        <Rect x={30}  y={GROUND - 60} width={40} height={4} fill="#AAA" />
        <Rect x={640} y={GROUND - 60} width={6} height={55} fill="#888" />
        <Rect x={624} y={GROUND - 60} width={40} height={4} fill="#AAA" />
      </>
    );
    // Crystal Jungle
    return (
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#001000" />
        {/* Bioluminescent glows */}
        {[60,180,310,450,590].map((bx, i) => (
          <Circle key={i} cx={bx} cy={[40,70,30,55,45][i]} r={28} fill="#00BFFF" opacity={0.07} />
        ))}
        {/* Crystal pillars */}
        <Rect x={10}  y={80} width={22} height={215} fill="#003322" />
        <Rect x={668} y={80} width={22} height={215} fill="#003322" />
        <Circle cx={21}  cy={80} r={16} fill="#00BFFF" opacity={0.55} />
        <Circle cx={679} cy={80} r={16} fill="#00BFFF" opacity={0.55} />
        {/* Ground rune strip */}
        <Rect x={0} y={GROUND} width={GAME_WIDTH} height={GAME_HEIGHT - GROUND} fill="#003300" />
        <Rect x={0} y={GROUND} width={GAME_WIDTH} height={5} fill="#00BFFF" opacity={0.4} />
        {[40,130,240,360,470,580,640].map((rx, i) => (
          <G key={i}>
            <Rect x={rx} y={GROUND} width={28} height={8} fill="#00BFFF" opacity={0.22} rx={2} />
            <Circle cx={rx+14} cy={GROUND} r={4} fill="#00FFCC" opacity={0.45} />
          </G>
        ))}
      </>
    );
  };

  const renderBoss = () => {
    const bx = boss.x;
    const by = boss.y;

    if (worldIndex === 0) return ( // Belloq
      <G opacity={flash}>
        <Rect x={bx} y={by+26} width={80} height={80} fill="#7B6B3A" rx={7} />
        <Circle cx={bx+40} cy={by+20} r={20} fill="#D4A574" />
        <Rect x={bx+(boss.facing===1?66:4)} y={by-2} width={7} height={90} fill="#8B6914" rx={3} />
        <Circle cx={bx+(boss.facing===1?69.5:7.5)} cy={by-2} r={11} fill="#F5C842" />
        <Circle cx={bx+(boss.facing===1?69.5:7.5)} cy={by-2} r={6}  fill="#FFD700" opacity={0.8} />
        <Circle cx={bx+32} cy={by+20} r={4} fill="#FF4400" />
        <Circle cx={bx+48} cy={by+20} r={4} fill="#FF4400" />
        <Rect x={bx+16} y={by+4} width={48} height={5} fill="#3D2B0A" rx={2} />
        <Rect x={bx+22} y={by-8} width={36} height={16} fill="#2D1E0E" rx={3} />
        {boss.enraged && <Circle cx={bx+40} cy={by+50} r={50} fill="#FF4400" opacity={0.1} />}
      </G>
    );
    if (worldIndex === 1) return ( // Mola Ram
      <G opacity={flash}>
        <Path d={`M${bx+6},${by+30} L${bx},${by+108} L${bx+80},${by+108} L${bx+74},${by+30} Z`} fill="#6B0000" />
        <Rect x={bx+12} y={by+28} width={56} height={55} fill="#5a1010" rx={4} />
        <Circle cx={bx+40} cy={by+20} r={20} fill="#8B0000" />
        <Polygon points={`${bx+14},${by+8} ${bx+18},${by-16} ${bx+26},${by+4}`} fill="#333" />
        <Polygon points={`${bx+66},${by+8} ${bx+62},${by-16} ${bx+54},${by+4}`} fill="#333" />
        <Circle cx={bx+32} cy={by+18} r={5} fill="#FF6600" />
        <Circle cx={bx+48} cy={by+18} r={5} fill="#FF6600" />
        {boss.attacking && (
          <G>
            <Circle cx={bx+40} cy={by-16} r={9} fill="#FF0000" opacity={0.85} />
            <Circle cx={bx+32} cy={by-18} r={6} fill="#FF0000" opacity={0.85} />
            <Circle cx={bx+48} cy={by-18} r={6} fill="#FF0000" opacity={0.85} />
          </G>
        )}
        {boss.enraged && <Rect x={bx} y={by} width={80} height={108} fill="#FF2200" opacity={0.1} rx={6} />}
      </G>
    );
    if (worldIndex === 2) return ( // The Baron
      <G opacity={flash}>
        <Path d={`M${bx+10},${by+28} L${bx-8},${by+108} L${bx+88},${by+108} L${bx+70},${by+28} Z`} fill="#1a2280" />
        <Rect x={bx+14} y={by+26} width={52} height={64} fill="#4a5a8a" rx={4} />
        <Rect x={bx+0}  y={by+26} width={18} height={18} fill="#6a7aaa" rx={4} />
        <Rect x={bx+62} y={by+26} width={18} height={18} fill="#6a7aaa" rx={4} />
        <Circle cx={bx+40} cy={by+18} r={18} fill="#D4A574" />
        <Rect x={bx+16} y={by+4}  width={48} height={20} fill="#4169E1" rx={4} />
        <Rect x={bx+18} y={by+12} width={44} height={6}  fill="#2a3aaa" rx={2} />
        <Circle cx={bx+32} cy={by+16} r={3} fill="#00FFFF" />
        <Circle cx={bx+48} cy={by+16} r={3} fill="#00FFFF" />
        <Rect x={bx+(boss.facing===1?68:6)} y={by+18} width={6} height={72} fill="#CCC" rx={2} />
        <Rect x={bx+(boss.facing===1?58:2)} y={by+36} width={24} height={5} fill="#AAA" rx={2} />
        {boss.enraged && <Rect x={bx} y={by} width={80} height={108} fill="#4169E1" opacity={0.12} rx={6} />}
      </G>
    );
    // Crystal Titan (larger)
    return (
      <G opacity={flash}>
        <Rect x={bx}    y={by+18} width={100} height={108} fill="#606060" rx={9} />
        <Rect x={bx+20} y={by+28} width={60}  height={44}  fill="#00BFFF" opacity={0.45} rx={5} />
        <Rect x={bx+10} y={by}    width={80}  height={26}  fill="#707070" rx={7} />
        <Circle cx={bx+34} cy={by+12} r={7} fill="#00FFCC" opacity={0.9} />
        <Circle cx={bx+66} cy={by+12} r={7} fill="#00FFCC" opacity={0.9} />
        <Polygon points={`${bx+4},${by+20} ${bx+14},${by-8} ${bx+24},${by+20}`} fill="#00BFFF" opacity={0.8} />
        <Polygon points={`${bx+76},${by+20} ${bx+86},${by-8} ${bx+96},${by+20}`} fill="#00BFFF" opacity={0.8} />
        {boss.phase >= 2 && <Rect x={bx} y={by} width={100} height={126} fill="#FF00AA" opacity={0.1} rx={9} />}
        {boss.phase >= 3 && <Circle cx={bx+50} cy={by+60} r={60} fill="#FF0000" opacity={0.06} />}
        {boss.enraged && <Rect x={bx} y={by} width={100} height={126} fill="#FF4444" opacity={0.12} rx={9} />}
      </G>
    );
  };

  return (
    <View style={styles.container}>
      <Svg width={GAME_WIDTH} height={GAME_HEIGHT} viewBox={`0 0 ${GAME_WIDTH} ${GAME_HEIGHT}`}>
        {renderArena()}

        {/* Projectiles */}
        {boss.projectiles.map(proj => (
          <G key={proj.id}>
            <Circle cx={proj.x} cy={proj.y} r={7} fill={proj.color} opacity={0.9} />
            <Circle cx={proj.x} cy={proj.y} r={11} fill={proj.color} opacity={0.3} />
          </G>
        ))}

        {renderBoss()}

        {/* Player */}
        <G>
          <Rect x={playerX+5}  y={playerY+12} width={18} height={28} fill="#8B6914" rx={3} />
          <Circle cx={playerX+14} cy={playerY+8} r={11} fill="#D4A574" />
          <Rect x={playerX+2}  y={playerY+3} width={24} height={4} fill="#3D2B0A" rx={2} />
          <Rect x={playerX+7}  y={playerY} width={14} height={7} fill="#2D1E0E" rx={2} />
        </G>

        {/* Score display */}
        <SvgText x={GAME_WIDTH - 12} y={20} textAnchor="end" fontSize={11} fill="#F5C842" fontWeight="bold">
          {Math.floor(score).toLocaleString()}
        </SvgText>

        {/* Enrage warning */}
        {boss.enraged && (
          <SvgText x={GAME_WIDTH/2} y={70} textAnchor="middle" fontSize={14} fontWeight="bold"
            fill="#FF3333" stroke="#000" strokeWidth={2}>⚠ ENRAGED ⚠</SvgText>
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
