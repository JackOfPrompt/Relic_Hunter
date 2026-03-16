import React from "react";
import { View, StyleSheet } from "react-native";
import Svg, { Rect, Circle, Line, Path, G, Text as SvgText, Polygon } from "react-native-svg";
import { GameState, Enemy, Particle, Pickup } from "@/engine/GameEngine";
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
    if (theme === "egypt") return (
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill={world.skyColor} />
        {/* Stars */}
        {[30,90,160,250,320,420,510,580,650,70,200,370,480,620].map((sx, i) => (
          <Circle key={i} cx={sx} cy={[20,40,15,50,28,18,42,12,35,60,32,22,48,26][i]} r={1.5} fill="#F5C842" opacity={0.6} />
        ))}
        {/* Pyramids - wide landscape */}
        <Polygon points="50,295 180,120 310,295" fill="#1a0e00" />
        <Polygon points="250,295 400,100 550,295" fill="#120900" />
        <Polygon points="490,295 640,130 790,295" fill="#0d0600" />
        {/* Torches */}
        <Rect x={120} y={260} width={6} height={20} fill="#5C3A1A" />
        <Circle cx={123} cy={258} r={8} fill="#FF6600" opacity={0.75} />
        <Rect x={380} y={255} width={6} height={20} fill="#5C3A1A" />
        <Circle cx={383} cy={253} r={8} fill="#FF6600" opacity={0.7} />
        <Rect x={580} y={262} width={6} height={20} fill="#5C3A1A" />
        <Circle cx={583} cy={260} r={8} fill="#FF6600" opacity={0.8} />
      </>
    );
    if (theme === "temple") return (
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill={world.skyColor} />
        {/* Lava at bottom (gap area) */}
        <Rect x={260} y={270} width={180} height={30} fill="#FF2200" opacity={0.45} />
        <Rect x={260} y={278} width={180} height={8} fill="#FF5500" opacity={0.6} />
        {/* Pillars */}
        <Rect x={30}  y={50} width={24} height={260} fill="#3a0000" opacity={0.6} />
        <Rect x={200} y={70} width={20} height={240} fill="#4a0000" opacity={0.5} />
        <Rect x={450} y={60} width={22} height={250} fill="#3a0000" opacity={0.55} />
        <Rect x={630} y={55} width={24} height={255} fill="#4a0000" opacity={0.5} />
        {/* Chains */}
        {[100,200,350,480,600].map((cx, i) => (
          <Line key={i} x1={cx} y1={0} x2={cx} y2={130 + i*15} stroke="#555" strokeWidth={2} opacity={0.45} />
        ))}
      </>
    );
    if (theme === "castle") return (
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill={world.skyColor} />
        {/* Stars */}
        {[40,100,180,270,370,460,550,640,690,20,130,320,510].map((sx, i) => (
          <Circle key={i} cx={sx} cy={[25,15,40,22,35,18,44,12,30,50,28,38,20][i]} r={1} fill="white" opacity={0.55} />
        ))}
        {/* Moon */}
        <Circle cx={620} cy={55} r={30} fill="#EEEEF0" opacity={0.8} />
        <Circle cx={636} cy={48} r={24} fill={world.skyColor} />
        {/* Castle silhouette left */}
        <Rect x={0}  y={200} width={60} height={100} fill="#0d0d2a" />
        <Rect x={8}  y={183} width={18} height={22} fill="#0d0d2a" />
        <Rect x={36} y={183} width={18} height={22} fill="#0d0d2a" />
        {/* Castle silhouette right */}
        <Rect x={640} y={210} width={60} height={90} fill="#0d0d1a" />
        <Rect x={648} y={194} width={18} height={22} fill="#0d0d1a" />
        <Rect x={674} y={194} width={18} height={22} fill="#0d0d1a" />
      </>
    );
    // Jungle
    return (
      <>
        <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill={world.skyColor} />
        {/* Crystal pillars */}
        {[30,160,310,470,610].map((cx, i) => (
          <G key={i}>
            <Rect x={cx} y={80 - i*10} width={18} height={220} fill="#002211" opacity={0.5} />
            <Circle cx={cx+9} cy={80 - i*10} r={12} fill="#00BFFF" opacity={0.35} />
          </G>
        ))}
        {/* Bio-dots */}
        {[50,130,240,400,530,660,90,350,480].map((bx, i) => (
          <Circle key={i} cx={bx} cy={[60,90,40,75,55,80,120,50,100][i]} r={3} fill="#00FFCC" opacity={0.45} />
        ))}
      </>
    );
  };

  const renderPlatforms = () => gameState.platforms.map((plat, i) => (
    <G key={i}>
      <Rect x={plat.x} y={plat.y} width={plat.w} height={plat.h} fill={world.platformColor} rx={3} />
      <Rect x={plat.x} y={plat.y} width={plat.w} height={4} fill={world.accentColor} opacity={0.5} rx={2} />
    </G>
  ));

  const renderPlayer = () => {
    const alpha = p.invincible ? (Math.floor(Date.now() / 80) % 2 === 0 ? 0.25 : 1) : 1;
    const h = p.sliding ? p.h * 0.55 : p.h;
    const yOff = p.sliding ? p.h * 0.45 : 0;

    return (
      <G opacity={alpha}>
        {/* Body */}
        <Rect x={p.x + 5} y={p.y + yOff + 12} width={18} height={h - 20} fill="#8B6914" rx={3} />
        {/* Legs */}
        <Rect x={p.x + 5}  y={p.y + yOff + h - 14} width={7} height={10} fill="#5C3A1A" rx={2} />
        <Rect x={p.x + 16} y={p.y + yOff + h - 14} width={7} height={10} fill="#5C3A1A" rx={2} />
        {/* Boots */}
        <Rect x={p.x + 3}  y={p.y + yOff + h - 7} width={9} height={5} fill="#3D2B1F" rx={2} />
        <Rect x={p.x + 14} y={p.y + yOff + h - 7} width={9} height={5} fill="#3D2B1F" rx={2} />
        {/* Head */}
        <Circle cx={p.x + p.w/2} cy={p.y + yOff + 9} r={10} fill="#D4A574" />
        {/* Fedora */}
        <Rect x={p.x + 2} y={p.y + yOff + 3} width={24} height={4} fill="#3D2B0A" rx={2} />
        <Rect x={p.x + 7} y={p.y + yOff - 1} width={14} height={7} fill="#2D1E0E" rx={2} />
        {/* Eyes */}
        <Circle cx={p.x + p.w/2 + (p.facing === 1 ? 2 : -2)} cy={p.y + yOff + 10} r={1.8} fill="#000" />
        {/* Whip at belt */}
        {!gameState.whip.active && (
          <Path d={`M${p.x + (p.facing === 1 ? p.w - 3 : 3)},${p.y + yOff + 20} Q${p.x + (p.facing === 1 ? p.w + 6 : -6)},${p.y + yOff + 24} ${p.x + (p.facing === 1 ? p.w - 1 : 1)},${p.y + yOff + 30}`}
            stroke="#8B4513" strokeWidth={1.8} fill="none" />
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
      const sineOff = wh.spin ? 0 : Math.sin(t * Math.PI) * 12;
      const wx = wh.x + Math.cos(angle) * wh.reach * t - Math.sin(angle) * sineOff;
      const wy = wh.y + Math.sin(angle) * wh.reach * t + Math.cos(angle) * sineOff * 0.5;
      pathD += ` L${wx},${wy}`;
    }
    const tipX = wh.x + Math.cos(wh.angle) * wh.reach;
    const tipY = wh.y + Math.sin(wh.angle) * wh.reach;
    return (
      <G>
        <Path d={pathD} stroke={wh.color} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        <Circle cx={tipX} cy={tipY} r={4} fill={wh.color} opacity={0.9} />
        <Circle cx={tipX} cy={tipY} r={7} fill={wh.color} opacity={0.3} />
      </G>
    );
  };

  const renderEnemy = (enemy: Enemy) => {
    const alpha = enemy.flashTimer > 0 ? 0.25 : 1;
    const cx = enemy.x + enemy.w / 2;
    const type = enemy.type;
    const hpFill = (enemy.hp / enemy.maxHp) * enemy.w;
    const hpColor = enemy.hp > enemy.maxHp * 0.6 ? "#44FF44" : enemy.hp > enemy.maxHp * 0.3 ? "#FFAA00" : "#FF3333";

    return (
      <G key={enemy.id} opacity={alpha}>
        {type === "mummy" && (
          <>
            <Rect x={enemy.x+3} y={enemy.y+10} width={enemy.w-6} height={enemy.h-14} fill={enemy.color} rx={3} />
            <Circle cx={cx} cy={enemy.y+9} r={9} fill={enemy.color} />
            <Line x1={enemy.x+4} y1={enemy.y+16} x2={enemy.x+enemy.w-4} y2={enemy.y+19} stroke="#FFF8E7" strokeWidth={1.2} />
            <Line x1={enemy.x+4} y1={enemy.y+24} x2={enemy.x+enemy.w-4} y2={enemy.y+27} stroke="#FFF8E7" strokeWidth={1.2} />
            <Circle cx={cx-2} cy={enemy.y+8} r={2} fill="#00FF88" />
            <Circle cx={cx+2} cy={enemy.y+8} r={2} fill="#00FF88" />
          </>
        )}
        {type === "skeleton" && (
          <>
            <Rect x={enemy.x+5} y={enemy.y+10} width={enemy.w-10} height={enemy.h-17} fill={enemy.color} rx={2} />
            {[0,5,10].map(ry => <Line key={ry} x1={enemy.x+5} y1={enemy.y+18+ry} x2={enemy.x+enemy.w-5} y2={enemy.y+18+ry} stroke="#CCC" strokeWidth={1} />)}
            <Circle cx={cx} cy={enemy.y+8} r={9} fill={enemy.color} />
            <Circle cx={cx-3} cy={enemy.y+8} r={2.5} fill="#222" />
            <Circle cx={cx+3} cy={enemy.y+8} r={2.5} fill="#222" />
          </>
        )}
        {(type === "guard" || type === "soldier" || type === "knight") && (
          <>
            <Rect x={enemy.x+3} y={enemy.y+10} width={enemy.w-6} height={enemy.h-14} fill={enemy.color} rx={3} />
            <Circle cx={cx} cy={enemy.y+8} r={9} fill="#D4A574" />
            <Rect x={enemy.x+1} y={enemy.y+2} width={enemy.w-2} height={8} fill={type === "knight" ? "#708090" : type === "soldier" ? "#4A5D23" : "#993322"} rx={3} />
            <Rect x={enemy.x + (enemy.facing === 1 ? enemy.w-2 : -6)} y={enemy.y+16} width={5} height={20} fill="#CCC" rx={1} />
          </>
        )}
        {type === "cultist" && (
          <>
            <Rect x={enemy.x+3} y={enemy.y+8} width={enemy.w-6} height={enemy.h-12} fill={enemy.color} rx={3} />
            <Circle cx={cx} cy={enemy.y+8} r={9} fill="#6B0000" />
            <Circle cx={cx-3} cy={enemy.y+7} r={2.5} fill="#FF3300" opacity={0.9} />
            <Circle cx={cx+3} cy={enemy.y+7} r={2.5} fill="#FF3300" opacity={0.9} />
            <Path d={`M${enemy.x},${enemy.y+10} Q${cx},${enemy.y-3} ${enemy.x+enemy.w},${enemy.y+10}`} fill="#6B0000" />
          </>
        )}
        {type === "thug" && (
          <>
            <Rect x={enemy.x+1} y={enemy.y+12} width={enemy.w-2} height={enemy.h-18} fill={enemy.color} rx={3} />
            <Circle cx={cx} cy={enemy.y+10} r={11} fill="#5C3A2A" />
            <Circle cx={cx-3} cy={enemy.y+9} r={2} fill="#333" />
            <Circle cx={cx+3} cy={enemy.y+9} r={2} fill="#333" />
          </>
        )}
        {type === "tribal" && (
          <>
            <Rect x={enemy.x+4} y={enemy.y+12} width={enemy.w-8} height={enemy.h-18} fill={enemy.color} rx={3} />
            <Circle cx={cx} cy={enemy.y+10} r={9} fill="#A0522D" />
            {[-1,0,1].map(fi => <Line key={fi} x1={cx+fi*4} y1={enemy.y+2} x2={cx+fi*4} y2={enemy.y+10} stroke="#FF6600" strokeWidth={2.5} />)}
            <Circle cx={cx-3} cy={enemy.y+9} r={1.8} fill="#333" />
            <Circle cx={cx+3} cy={enemy.y+9} r={1.8} fill="#333" />
          </>
        )}
        {type === "golem" && (
          <>
            <Rect x={enemy.x+1} y={enemy.y+8} width={enemy.w-2} height={enemy.h-12} fill={enemy.color} rx={5} />
            <Rect x={enemy.x+3} y={enemy.y+3} width={enemy.w-6} height={12} fill="#808080" rx={4} />
            <Circle cx={cx-5} cy={enemy.y+8} r={5} fill="#00BFFF" opacity={0.8} />
            <Circle cx={cx+5} cy={enemy.y+8} r={5} fill="#00BFFF" opacity={0.8} />
            <Line x1={cx-7} y1={enemy.y+20} x2={cx+2} y2={enemy.y+32} stroke="#555" strokeWidth={1.5} />
          </>
        )}
        {enemy.hp < enemy.maxHp && (
          <>
            <Rect x={enemy.x} y={enemy.y - 7} width={enemy.w} height={4} fill="#222" rx={2} />
            <Rect x={enemy.x} y={enemy.y - 7} width={hpFill} height={4} fill={hpColor} rx={2} />
          </>
        )}
      </G>
    );
  };

  const renderParticle = (pt: Particle) => {
    const alpha = pt.life / pt.maxLife;
    return <Circle key={pt.id} cx={pt.x} cy={pt.y} r={pt.size * alpha} fill={pt.color} opacity={alpha} />;
  };

  const renderPickup = (pk: Pickup) => {
    const bob = Math.sin(pk.bobTimer) * 3;
    if (pk.type === "coin") return (
      <G key={pk.id}>
        <Circle cx={pk.x + 7} cy={pk.y + bob} r={7} fill="#F5C842" />
        <Circle cx={pk.x + 7} cy={pk.y + bob} r={4} fill="#FFD700" />
        <Circle cx={pk.x + 5} cy={pk.y + bob - 2} r={1.5} fill="#FFFAE0" opacity={0.6} />
      </G>
    );
    if (pk.type === "health") return (
      <G key={pk.id}>
        <Rect x={pk.x+4} y={pk.y+bob} width={7} height={14} fill="#FF3355" rx={2} />
        <Rect x={pk.x} y={pk.y+4+bob} width={14} height={7} fill="#FF3355" rx={2} />
      </G>
    );
    return null;
  };

  return (
    <View style={styles.container}>
      <Svg width={GAME_WIDTH} height={GAME_HEIGHT} viewBox={`0 0 ${GAME_WIDTH} ${GAME_HEIGHT}`}>
        {renderParallaxBg()}
        {renderPlatforms()}
        {gameState.pickups.map(renderPickup)}
        {gameState.particles.filter(pt => pt.size > 3).map(renderParticle)}
        {gameState.enemies.filter(e => e.alive || e.flashTimer > 0).map(renderEnemy)}
        {gameState.bullets.map(b => (
          <G key={b.id}>
            <Circle cx={b.x} cy={b.y} r={3.5} fill="#FFD700" />
            <Circle cx={b.x - b.vx * 0.25} cy={b.y} r={2} fill="#FF8800" opacity={0.5} />
          </G>
        ))}
        {renderWhip()}
        {renderPlayer()}
        {gameState.particles.filter(pt => pt.size <= 3).map(renderParticle)}
        {flashEffect && <Rect x={0} y={0} width={GAME_WIDTH} height={GAME_HEIGHT} fill="#FF0000" opacity={0.16} />}
        {/* Combo */}
        {gameState.combo >= 3 && gameState.comboTimer > 0 && (
          <SvgText x={GAME_WIDTH/2} y={90} textAnchor="middle" fontSize={20} fontWeight="bold"
            fill="#FFD700" stroke="#000" strokeWidth={2}>{`${gameState.combo}x COMBO!`}</SvgText>
        )}
        {/* Act label */}
        {gameState.actTimer < 120 && (
          <SvgText x={GAME_WIDTH/2} y={GAME_HEIGHT/2 - 20} textAnchor="middle"
            fontSize={26} fontWeight="bold" fill={world.accentColor} stroke="#000" strokeWidth={2}>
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
