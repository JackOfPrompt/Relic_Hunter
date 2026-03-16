import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, StyleSheet, Platform, Text } from "react-native";
import Svg, { Rect, Circle, Line, Path, G, Text as SvgText, Polygon } from "react-native-svg";
import { GameState, Enemy, Particle, Pickup, Platform as PlatformType } from "@/engine/GameEngine";
import { GAME_WIDTH, GAME_HEIGHT, WORLDS } from "@/constants/GameConfig";

interface Props {
  gameState: GameState;
  worldIndex: number;
  flashEffect: boolean;
}

export function GameCanvas({ gameState, worldIndex, flashEffect }: Props) {
  const world = WORLDS[worldIndex] ?? WORLDS[0];
  const p = gameState.player;

  const renderParallaxBg = () => {
    const theme = world.theme;
    if (theme === "egypt") {
      return (
        <>
          <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill={world.skyColor} />
          {/* Pyramids */}
          <Polygon points="40,520 130,300 220,520" fill="#3D2B0A" opacity={0.6} />
          <Polygon points="200,520 310,340 420,520" fill="#2D1E06" opacity={0.5} />
          {/* Stars */}
          {[30,90,160,250,320,370,60,200,290].map((sx, i) => (
            <Circle key={i} cx={sx} cy={[30,60,20,80,40,70,100,50,90][i]} r={1.5} fill="#F5C842" opacity={0.7} />
          ))}
          {/* Sand dunes */}
          <Path d={`M0,580 Q97,540 195,570 Q293,600 390,560 L390,620 L0,620 Z`} fill="#8B6914" opacity={0.5} />
          {/* Torches */}
          <Rect x={80} y={510} width={6} height={20} fill="#5C3A1A" />
          <Circle cx={83} cy={508} r={8} fill="#FF6600" opacity={0.8} />
          <Rect x={280} y={490} width={6} height={20} fill="#5C3A1A" />
          <Circle cx={283} cy={488} r={8} fill="#FF6600" opacity={0.8} />
        </>
      );
    }
    if (theme === "temple") {
      return (
        <>
          <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill={world.skyColor} />
          {/* Lava glow at bottom */}
          <Rect x={0} y={560} width={GAME_WIDTH} height={40} fill="#FF2200" opacity={0.4} />
          <Rect x={0} y={570} width={GAME_WIDTH} height={30} fill="#FF4400" opacity={0.3} />
          {/* Temple pillars */}
          <Rect x={30}  y={200} width={30} height={400} fill="#4a0000" opacity={0.6} />
          <Rect x={320} y={220} width={30} height={380} fill="#3a0000" opacity={0.5} />
          <Rect x={160} y={240} width={25} height={360} fill="#4a0000" opacity={0.4} />
          {/* Hanging chains */}
          {[80,160,250,330].map((cx, i) => (
            <Line key={i} x1={cx} y1={0} x2={cx} y2={200 + i*20} stroke="#666" strokeWidth={2} opacity={0.5} />
          ))}
        </>
      );
    }
    if (theme === "castle") {
      return (
        <>
          <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill={world.skyColor} />
          {/* Stars */}
          {[20,70,130,200,270,340,380,50,170,310].map((sx, i) => (
            <Circle key={i} cx={sx} cy={[40,20,60,30,50,25,70,90,15,45][i]} r={1} fill="white" opacity={0.6} />
          ))}
          {/* Moon */}
          <Circle cx={330} cy={60} r={30} fill="#EEEEF0" opacity={0.8} />
          <Circle cx={344} cy={54} r={25} fill={world.skyColor} />
          {/* Castle silhouette */}
          <Rect x={0}   y={480} width={80}  height={140} fill="#1a1a3a" />
          <Rect x={10}  y={460} width={20}  height={30}  fill="#1a1a3a" />
          <Rect x={50}  y={460} width={20}  height={30}  fill="#1a1a3a" />
          <Rect x={300} y={500} width={90}  height={120} fill="#0d0d2a" />
          <Rect x={310} y={480} width={20}  height={30}  fill="#0d0d2a" />
          <Rect x={360} y={480} width={20}  height={30}  fill="#0d0d2a" />
        </>
      );
    }
    // jungle
    return (
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill={world.skyColor} />
        {/* Crystal pillars */}
        {[40,150,280,360].map((cx, i) => (
          <G key={i}>
            <Rect x={cx} y={300 - i*20} width={20} height={300} fill="#003322" opacity={0.5} />
            <Circle cx={cx+10} cy={300 - i*20} r={12} fill="#00BFFF" opacity={0.4} />
          </G>
        ))}
        {/* Glowing plants */}
        {[60,120,200,290,350].map((px, i) => (
          <Circle key={i} cx={px} cy={580} r={15} fill="#00FF88" opacity={0.2} />
        ))}
        {/* Bio-luminescent dots */}
        {[30,90,170,240,310,370].map((bx, i) => (
          <Circle key={i} cx={bx} cy={[100,200,150,250,180,120][i]} r={3} fill="#00FFCC" opacity={0.5} />
        ))}
      </>
    );
  };

  const renderPlatforms = () => {
    return gameState.platforms.map((plat, i) => (
      <G key={i}>
        <Rect x={plat.x} y={plat.y} width={plat.w} height={plat.h} fill={world.platformColor} rx={3} />
        <Rect x={plat.x} y={plat.y} width={plat.w} height={4} fill={world.accentColor} opacity={0.6} rx={2} />
      </G>
    ));
  };

  const renderPlayer = () => {
    const playerAlpha = p.invincible ? (Math.floor(Date.now() / 80) % 2 === 0 ? 0.3 : 1) : 1;
    const h = p.sliding ? p.h * 0.55 : p.h;
    const yOff = p.sliding ? p.h * 0.45 : 0;

    return (
      <G opacity={playerAlpha}>
        {/* Body */}
        <Rect x={p.x + 6} y={p.y + yOff + 14} width={20} height={h - 24} fill="#8B6914" rx={3} />
        {/* Legs */}
        <Rect x={p.x + 6}  y={p.y + yOff + h - 16} width={8}  height={12} fill="#5C3A1A" rx={2} />
        <Rect x={p.x + 18} y={p.y + yOff + h - 16} width={8}  height={12} fill="#5C3A1A" rx={2} />
        {/* Boots */}
        <Rect x={p.x + 4}  y={p.y + yOff + h - 8} width={10} height={6} fill="#3D2B1F" rx={2} />
        <Rect x={p.x + 16} y={p.y + yOff + h - 8} width={10} height={6} fill="#3D2B1F" rx={2} />
        {/* Head */}
        <Circle cx={p.x + p.w/2} cy={p.y + yOff + 10} r={12} fill="#D4A574" />
        {/* Fedora brim */}
        <Rect x={p.x + 2} y={p.y + yOff + 4} width={28} height={4} fill="#3D2B1F" rx={2} />
        {/* Fedora top */}
        <Rect x={p.x + 8} y={p.y + yOff} width={16} height={8} fill="#2D1E0E" rx={2} />
        {/* Eyes */}
        <Circle cx={p.x + p.w/2 + (p.facing === 1 ? 3 : -3)} cy={p.y + yOff + 11} r={2} fill="#000" />
        {/* Whip at belt */}
        {!gameState.whip.active && (
          <Path d={`M${p.x + (p.facing === 1 ? p.w - 4 : 4)},${p.y + yOff + 22} Q${p.x + (p.facing === 1 ? p.w + 8 : -8)},${p.y + yOff + 28} ${p.x + (p.facing === 1 ? p.w - 2 : 2)},${p.y + yOff + 35}`}
            stroke="#8B4513" strokeWidth={2} fill="none" />
        )}
      </G>
    );
  };

  const renderWhip = () => {
    if (!gameState.whip.active) return null;
    const wh = gameState.whip;
    const segments = 8;
    let pathD = `M${wh.x},${wh.y}`;
    for (let i = 1; i <= segments; i++) {
      const t = i / segments;
      const angle = wh.spin ? wh.angle + t * Math.PI * 2 : wh.angle;
      const sineOff = wh.spin ? 0 : Math.sin(t * Math.PI) * 15;
      const wx = wh.x + Math.cos(angle) * wh.reach * t - Math.sin(angle) * sineOff;
      const wy = wh.y + Math.sin(angle) * wh.reach * t + Math.cos(angle) * sineOff * 0.5;
      pathD += ` L${wx},${wy}`;
    }
    const tipAngle = wh.spin ? wh.angle : wh.angle;
    const tipX = wh.x + Math.cos(tipAngle) * wh.reach;
    const tipY = wh.y + Math.sin(tipAngle) * wh.reach;
    return (
      <G>
        <Path d={pathD} stroke={wh.color} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Circle cx={tipX} cy={tipY} r={5} fill={wh.color} opacity={0.9} />
        <Circle cx={tipX} cy={tipY} r={8} fill={wh.color} opacity={0.3} />
      </G>
    );
  };

  const renderEnemy = (enemy: Enemy) => {
    const alpha = enemy.flashTimer > 0 ? 0.3 : 1;
    const cx = enemy.x + enemy.w / 2;
    const cy = enemy.y + enemy.h / 2;
    const type = enemy.type;

    const hpBarW = enemy.w;
    const hpFill = (enemy.hp / enemy.maxHp) * hpBarW;
    const hpColor = enemy.hp > enemy.maxHp * 0.6 ? "#44FF44" : enemy.hp > enemy.maxHp * 0.3 ? "#FFAA00" : "#FF3333";

    return (
      <G key={enemy.id} opacity={alpha}>
        {/* Enemy body */}
        {type === "mummy" && (
          <>
            <Rect x={enemy.x+4} y={enemy.y+12} width={enemy.w-8} height={enemy.h-16} fill={enemy.color} rx={4} />
            <Circle cx={cx} cy={enemy.y+10} r={10} fill={enemy.color} />
            {/* Bandage lines */}
            <Line x1={enemy.x+4} y1={enemy.y+18} x2={enemy.x+enemy.w-4} y2={enemy.y+22} stroke="#FFF8E7" strokeWidth={1.5} />
            <Line x1={enemy.x+4} y1={enemy.y+28} x2={enemy.x+enemy.w-4} y2={enemy.y+32} stroke="#FFF8E7" strokeWidth={1.5} />
            <Circle cx={cx-3} cy={enemy.y+10} r={2} fill="#00FF88" />
            <Circle cx={cx+3} cy={enemy.y+10} r={2} fill="#00FF88" />
          </>
        )}
        {type === "skeleton" && (
          <>
            <Rect x={enemy.x+6} y={enemy.y+12} width={enemy.w-12} height={enemy.h-20} fill={enemy.color} rx={2} />
            {/* Ribs */}
            {[0,6,12].map(ry => <Line key={ry} x1={enemy.x+6} y1={enemy.y+20+ry} x2={enemy.x+enemy.w-6} y2={enemy.y+20+ry} stroke="#CCC" strokeWidth={1} />)}
            <Circle cx={cx} cy={enemy.y+10} r={10} fill={enemy.color} />
            <Circle cx={cx-3} cy={enemy.y+9} r={3} fill="#222" />
            <Circle cx={cx+3} cy={enemy.y+9} r={3} fill="#222" />
          </>
        )}
        {(type === "guard" || type === "soldier" || type === "knight") && (
          <>
            <Rect x={enemy.x+4} y={enemy.y+12} width={enemy.w-8} height={enemy.h-16} fill={enemy.color} rx={3} />
            <Circle cx={cx} cy={enemy.y+10} r={10} fill="#D4A574" />
            {/* Helmet */}
            <Rect x={enemy.x+2} y={enemy.y+2} width={enemy.w-4} height={10} fill={type === "knight" ? "#708090" : type === "soldier" ? "#4A5D23" : "#993322"} rx={3} />
            {/* Sword */}
            <Rect x={enemy.x + (enemy.facing === 1 ? enemy.w-2 : -8)} y={enemy.y+18} width={6} height={24} fill="#CCC" rx={1} />
          </>
        )}
        {(type === "cultist") && (
          <>
            <Rect x={enemy.x+4} y={enemy.y+10} width={enemy.w-8} height={enemy.h-14} fill={enemy.color} rx={4} />
            <Circle cx={cx} cy={enemy.y+10} r={10} fill="#6B0000" />
            <Circle cx={cx-3} cy={enemy.y+9} r={3} fill="#FF3300" opacity={0.9} />
            <Circle cx={cx+3} cy={enemy.y+9} r={3} fill="#FF3300" opacity={0.9} />
            {/* Hood */}
            <Path d={`M${enemy.x},${enemy.y+12} Q${cx},${enemy.y-4} ${enemy.x+enemy.w},${enemy.y+12}`} fill="#6B0000" />
          </>
        )}
        {(type === "thug") && (
          <>
            <Rect x={enemy.x+2} y={enemy.y+14} width={enemy.w-4} height={enemy.h-20} fill={enemy.color} rx={3} />
            <Circle cx={cx} cy={enemy.y+12} r={13} fill="#5C3A2A" />
            <Circle cx={cx-4} cy={enemy.y+11} r={2} fill="#333" />
            <Circle cx={cx+4} cy={enemy.y+11} r={2} fill="#333" />
          </>
        )}
        {(type === "tribal") && (
          <>
            <Rect x={enemy.x+5} y={enemy.y+14} width={enemy.w-10} height={enemy.h-20} fill={enemy.color} rx={3} />
            <Circle cx={cx} cy={enemy.y+12} r={10} fill="#A0522D" />
            {/* Feathers */}
            {[-1,0,1].map(fi => <Line key={fi} x1={cx+fi*5} y1={enemy.y+2} x2={cx+fi*5} y2={enemy.y+12} stroke="#FF6600" strokeWidth={3} />)}
            <Circle cx={cx-3} cy={enemy.y+11} r={2} fill="#333" />
            <Circle cx={cx+3} cy={enemy.y+11} r={2} fill="#333" />
          </>
        )}
        {(type === "golem") && (
          <>
            <Rect x={enemy.x+2} y={enemy.y+10} width={enemy.w-4} height={enemy.h-14} fill={enemy.color} rx={6} />
            <Rect x={enemy.x+4} y={enemy.y+4} width={enemy.w-8} height={14} fill="#808080" rx={4} />
            <Circle cx={cx-6} cy={enemy.y+10} r={5} fill="#00BFFF" opacity={0.8} />
            <Circle cx={cx+6} cy={enemy.y+10} r={5} fill="#00BFFF" opacity={0.8} />
            {/* Stone cracks */}
            <Line x1={cx-8} y1={enemy.y+22} x2={cx+2} y2={enemy.y+36} stroke="#555" strokeWidth={1.5} />
            <Line x1={cx+6} y1={enemy.y+26} x2={cx-2} y2={enemy.y+40} stroke="#555" strokeWidth={1.5} />
          </>
        )}

        {/* HP Bar (only when damaged) */}
        {enemy.hp < enemy.maxHp && (
          <>
            <Rect x={enemy.x} y={enemy.y - 8} width={hpBarW} height={4} fill="#333" rx={2} />
            <Rect x={enemy.x} y={enemy.y - 8} width={hpFill} height={4} fill={hpColor} rx={2} />
          </>
        )}
      </G>
    );
  };

  const renderBullet = (b: { id: string; x: number; y: number; vx: number }) => (
    <G key={b.id}>
      <Circle cx={b.x} cy={b.y} r={4} fill="#FFD700" />
      <Circle cx={b.x - b.vx * 0.3} cy={b.y} r={2} fill="#FF8800" opacity={0.5} />
    </G>
  );

  const renderParticle = (pt: Particle) => {
    const alpha = pt.life / pt.maxLife;
    return (
      <Circle key={pt.id} cx={pt.x} cy={pt.y} r={pt.size * alpha} fill={pt.color} opacity={alpha} />
    );
  };

  const renderPickup = (pk: Pickup) => {
    const bob = Math.sin(pk.bobTimer) * 4;
    if (pk.type === "coin") return (
      <G key={pk.id}>
        <Circle cx={pk.x + 8} cy={pk.y + bob} r={8} fill="#F5C842" />
        <Circle cx={pk.x + 8} cy={pk.y + bob} r={5} fill="#FFD700" />
        <Circle cx={pk.x + 6} cy={pk.y + bob - 2} r={2} fill="#FFFAE0" opacity={0.6} />
      </G>
    );
    if (pk.type === "health") return (
      <G key={pk.id}>
        <Rect x={pk.x+4} y={pk.y+bob} width={8} height={16} fill="#FF3355" rx={2} />
        <Rect x={pk.x} y={pk.y+4+bob} width={16} height={8} fill="#FF3355" rx={2} />
        <Rect x={pk.x+5} y={pk.y+1+bob} width={6} height={14} fill="#FF6688" rx={1} opacity={0.6} />
      </G>
    );
    return null;
  };

  const pHpColor = p.hp > 60 ? "#44FF88" : p.hp > 25 ? "#FFAA00" : "#FF3333";

  return (
    <View style={styles.container}>
      <Svg width={GAME_WIDTH} height={GAME_HEIGHT} viewBox={`0 0 ${GAME_WIDTH} ${GAME_HEIGHT}`}>
        {/* Background */}
        {renderParallaxBg()}

        {/* Platforms */}
        {renderPlatforms()}

        {/* Pickups */}
        {gameState.pickups.map(renderPickup)}

        {/* Particles (behind enemies) */}
        {gameState.particles.filter(pt => pt.size > 4).map(renderParticle)}

        {/* Enemies */}
        {gameState.enemies.filter(e => e.alive || e.flashTimer > 0).map(renderEnemy)}

        {/* Bullets */}
        {gameState.bullets.map(renderBullet)}

        {/* Whip */}
        {renderWhip()}

        {/* Player */}
        {renderPlayer()}

        {/* Particles (foreground) */}
        {gameState.particles.filter(pt => pt.size <= 4).map(renderParticle)}

        {/* Flash effect on damage */}
        {flashEffect && <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#FF0000" opacity={0.18} />}

        {/* Combo display */}
        {gameState.combo >= 3 && gameState.comboTimer > 0 && (
          <G>
            <SvgText x={GAME_WIDTH/2} y={180} textAnchor="middle" fontSize={22} fontWeight="bold"
              fill="#FFD700" stroke="#000" strokeWidth={2}>
              {`${gameState.combo}x COMBO!`}
            </SvgText>
          </G>
        )}

        {/* Act label */}
        {gameState.actTimer < 120 && (
          <SvgText x={GAME_WIDTH/2} y={GAME_HEIGHT/2 - 40} textAnchor="middle"
            fontSize={28} fontWeight="bold" fill={world.accentColor} stroke="#000" strokeWidth={2}>
            {`ACT ${gameState.act}`}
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
