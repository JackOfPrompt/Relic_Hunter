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
    const now = Date.now();
    const alpha = p.invincible ? (Math.floor(now / 80) % 2 === 0 ? 0.25 : 1) : 1;
    const sliding = p.sliding;
    const h = sliding ? p.h * 0.55 : p.h;
    const yOff = sliding ? p.h * 0.45 : 0;
    const cx = p.x + p.w / 2;
    const facing = p.facing;

    const isWalking = Math.abs(p.vx) > 0.5 && p.grounded && !sliding;
    const wp = isWalking ? now / 90 : 0;
    const legL = Math.sin(wp) * 5;
    const legR = Math.sin(wp + Math.PI) * 5;
    const armSwing = Math.sin(wp + Math.PI) * 4 * facing;

    const headCY  = p.y + yOff + 9;
    const bodyTop = p.y + yOff + 17;
    const bodyBot = p.y + yOff + h - 12;
    const bootBot = p.y + yOff + h;

    return (
      <G opacity={alpha}>
        {/* ── LEGS ── */}
        {sliding ? (
          <Rect x={p.x + 2} y={p.y + yOff + h - 11} width={24} height={8} fill="#7A5C28" rx={3} />
        ) : (
          <>
            <Rect x={cx - 12 + legL} y={bodyBot}     width={9} height={14} fill="#8B6830" rx={3} />
            <Rect x={cx +  2 + legR} y={bodyBot}     width={9} height={14} fill="#7A5C28" rx={3} />
            <Rect x={cx - 14 + legL} y={bootBot - 7} width={13} height={7} fill="#1E1008" rx={2} />
            <Rect x={cx +   0 + legR} y={bootBot - 7} width={13} height={7} fill="#1E1008" rx={2} />
          </>
        )}

        {/* ── JACKET ── */}
        <Rect x={p.x + 4} y={bodyTop} width={20} height={bodyBot - bodyTop} fill="#5C3A14" rx={3} />
        <Path d={`M${cx},${bodyTop+5} L${cx - facing*5},${bodyTop} L${p.x+4},${bodyTop+9}`}  fill="#7A5020" opacity={0.65} />
        <Path d={`M${cx},${bodyTop+5} L${cx + facing*5},${bodyTop} L${p.x+24},${bodyTop+9}`} fill="#7A5020" opacity={0.45} />

        {/* Belt + buckle */}
        <Rect x={p.x + 4} y={bodyBot - 4} width={20} height={4} fill="#2D1A06" rx={1} />
        <Rect x={cx - 3}  y={bodyBot - 5} width={6}  height={5} fill="#C8A020" rx={1} />

        {/* Arm (whip side) */}
        {!sliding && (
          <Rect
            x={facing === 1 ? p.x + 20 + armSwing : p.x + 2 - armSwing}
            y={bodyTop + 2}
            width={6} height={11} fill="#4A2E0A" rx={2}
          />
        )}

        {/* ── HEAD ── */}
        <Circle cx={cx}            cy={headCY}     r={9}   fill="#D4A574" />
        <Circle cx={cx + facing*8} cy={headCY + 1} r={2.8} fill="#C49060" />
        <Circle cx={cx + facing*3} cy={headCY + 1} r={1.9} fill="#1A1000" />
        <Circle cx={cx + facing*2} cy={headCY}     r={0.7} fill="#FFFFFF" opacity={0.5} />
        <Rect   x={cx - 4}         y={headCY + 4}  width={9} height={3} fill="#A07040" rx={2} opacity={0.35} />

        {/* ── FEDORA ── */}
        <Rect x={p.x - 1} y={headCY - 7} width={30} height={4}  fill="#1A1006" rx={2} />
        <Rect x={p.x + 6} y={p.y + yOff} width={16} height={11} fill="#2A1A08" rx={3} />
        <Rect x={p.x + 9} y={p.y + yOff} width={10} height={3}  fill="#1A1006" rx={1} />
        <Rect x={p.x + 6} y={headCY - 7} width={16} height={2}  fill="#0D0804" />
        <Rect x={p.x + 2} y={headCY - 7} width={11} height={1}  fill="#6B4822" opacity={0.45} rx={1} />

        {/* ── WHIP COIL AT HIP (idle) ── */}
        {!gameState.whip.active && (
          <G>
            <Path
              d={`M${facing===1?p.x+22:p.x+6},${bodyBot-2} Q${facing===1?p.x+29:p.x-1},${bodyBot+5} ${facing===1?p.x+25:p.x+3},${bodyBot+10}`}
              stroke="#8B4513" strokeWidth={2} fill="none" strokeLinecap="round"
            />
            <Path
              d={`M${facing===1?p.x+25:p.x+3},${bodyBot+10} Q${facing===1?p.x+20:p.x+8},${bodyBot+15} ${facing===1?p.x+22:p.x+6},${bodyBot+8}`}
              stroke="#6B3510" strokeWidth={1.5} fill="none" strokeLinecap="round"
            />
          </G>
        )}
      </G>
    );
  };

  const renderWhip = () => {
    if (!gameState.whip.active) return null;
    const wh = gameState.whip;
    const now = Date.now();
    const SEGS = 14;

    const whipLv = wh.reach > 220 ? 5 : wh.reach > 185 ? 4 : wh.reach > 150 ? 3 : wh.reach > 115 ? 2 : 1;
    const glowColor = whipLv >= 5 ? "#00FFFF" : whipLv >= 4 ? "#BB44FF" : whipLv >= 3 ? "#FFD700" : wh.color;
    const ropeColor = whipLv >= 5 ? "#003344" : whipLv >= 4 ? "#220044" : "#5C2E0A";

    const pts: [number, number][] = [];
    const perpX = -Math.sin(wh.angle);
    const perpY =  Math.cos(wh.angle);

    for (let i = 0; i <= SEGS; i++) {
      const t = i / SEGS;
      const wave = wh.spin
        ? Math.sin(t * Math.PI * 3 + now * 0.012) * 9 * (1 - t * 0.4)
        : Math.sin(t * Math.PI * 1.9) * 14 * (1 - t * 0.65);
      pts.push([
        wh.x + Math.cos(wh.angle) * wh.reach * t + perpX * wave,
        wh.y + Math.sin(wh.angle) * wh.reach * t + perpY * wave,
      ]);
    }

    let pathD = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      pathD += ` L${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)}`;
    }

    const tipX = pts[SEGS][0];
    const tipY = pts[SEGS][1];
    const pulse = 0.72 + 0.28 * Math.sin(now * 0.025);

    return (
      <G>
        {/* Soft outer glow */}
        <Path d={pathD} stroke={glowColor} strokeWidth={11} fill="none" opacity={0.06} strokeLinecap="round" />
        <Path d={pathD} stroke={glowColor} strokeWidth={6}  fill="none" opacity={0.13} strokeLinecap="round" />
        {/* Rope core */}
        <Path d={pathD} stroke={ropeColor} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d={pathD} stroke={wh.color}  strokeWidth={1.6} fill="none" opacity={0.8} strokeLinecap="round" strokeLinejoin="round" />

        {/* Tip glow rings */}
        <Circle cx={tipX} cy={tipY} r={15} fill={glowColor} opacity={0.07 * pulse} />
        <Circle cx={tipX} cy={tipY} r={9}  fill={glowColor} opacity={0.20 * pulse} />
        <Circle cx={tipX} cy={tipY} r={5}  fill={glowColor} opacity={0.60} />
        <Circle cx={tipX} cy={tipY} r={2}  fill="#FFFFFF"   opacity={0.95} />

        {/* Crackling star-burst at tip */}
        {[0,1,2,3,4,5,6,7].map((i) => {
          const a = (i / 8) * Math.PI * 2 + wh.angle + now * 0.006;
          const len = 6 + (i % 3) * 5;
          return (
            <Line key={i}
              x1={tipX} y1={tipY}
              x2={tipX + Math.cos(a) * len * pulse}
              y2={tipY + Math.sin(a) * len * pulse}
              stroke={glowColor} strokeWidth={1.3}
              opacity={0.55 * pulse}
            />
          );
        })}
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
