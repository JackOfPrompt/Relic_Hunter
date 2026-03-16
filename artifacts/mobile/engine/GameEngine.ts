import { GRAVITY, PLAYER_SPEED, JUMP_FORCE, DOUBLE_JUMP_FORCE, GAME_WIDTH, GAME_HEIGHT, PLATFORM_CONFIGS, ENEMY_CONFIGS, WHIP_CONFIGS } from "@/constants/GameConfig";

export interface Vec2 { x: number; y: number; }
export interface Rect { x: number; y: number; w: number; h: number; }

export interface Platform extends Rect {}

export interface Player {
  x: number; y: number; w: number; h: number;
  vx: number; vy: number;
  grounded: boolean;
  doubleJumpUsed: boolean;
  facing: 1 | -1;
  hp: number; maxHp: number;
  ammo: number; maxAmmo: number;
  whipLevel: number;
  attacking: boolean;
  attackTimer: number;
  invincible: boolean;
  invTimer: number;
  sliding: boolean;
  slideTimer: number;
  alive: boolean;
}

export interface Enemy {
  id: string;
  type: string;
  x: number; y: number; w: number; h: number;
  vx: number; vy: number;
  hp: number; maxHp: number;
  damage: number;
  speed: number;
  facing: 1 | -1;
  grounded: boolean;
  alive: boolean;
  alertTimer: number;
  attackTimer: number;
  stunTimer: number;
  flashTimer: number;
  color: string;
  reward: number;
}

export interface Bullet {
  id: string;
  x: number; y: number;
  vx: number; vy: number;
  alive: boolean;
}

export interface Particle {
  id: string;
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number;
  color: string;
  size: number;
}

export interface Pickup {
  id: string;
  type: "coin" | "health" | "ammo";
  x: number; y: number; w: number; h: number;
  alive: boolean;
  bobTimer: number;
}

export interface WhipArc {
  active: boolean;
  x: number; y: number;
  angle: number;
  reach: number;
  maxReach: number;
  timer: number;
  spin: boolean;
  color: string;
}

export interface GameState {
  player: Player;
  enemies: Enemy[];
  bullets: Bullet[];
  particles: Particle[];
  pickups: Pickup[];
  platforms: Platform[];
  whip: WhipArc;
  score: number;
  coins: number;
  combo: number;
  comboTimer: number;
  act: number;
  actTimer: number;
  worldTheme: string;
  running: boolean;
  kills: number;
  spawnTimer: number;
  enemyTypes: string[];
  bossMode: boolean;
}

let _idCounter = 0;
function uid() { return (++_idCounter).toString(36) + Math.random().toString(36).substr(2,4); }

export function createInitialState(worldIndex: number, whipLevel: number, theme: string, enemyTypes: string[]): GameState {
  const platforms = (PLATFORM_CONFIGS[theme] ?? PLATFORM_CONFIGS.egypt).map(p => ({ x: p.x, y: p.y, w: p.w, h: 20 }));

  return {
    player: {
      x: 60, y: 500, w: 32, h: 48,
      vx: 0, vy: 0,
      grounded: false,
      doubleJumpUsed: false,
      facing: 1,
      hp: 100, maxHp: 100,
      ammo: 6, maxAmmo: 6,
      whipLevel,
      attacking: false,
      attackTimer: 0,
      invincible: false,
      invTimer: 0,
      sliding: false,
      slideTimer: 0,
      alive: true,
    },
    enemies: [],
    bullets: [],
    particles: [],
    pickups: [],
    platforms,
    whip: { active: false, x: 0, y: 0, angle: 0, reach: 0, maxReach: 120, timer: 0, spin: false, color: "#8B4513" },
    score: 0,
    coins: 0,
    combo: 0,
    comboTimer: 0,
    act: 1,
    actTimer: 0,
    worldTheme: theme,
    running: true,
    kills: 0,
    spawnTimer: 0,
    enemyTypes,
    bossMode: false,
  };
}

function rectOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function spawnEnemy(state: GameState): Enemy | null {
  if (state.enemyTypes.length === 0) return null;
  const type = state.enemyTypes[Math.floor(Math.random() * state.enemyTypes.length)];
  const cfg = ENEMY_CONFIGS[type];
  if (!cfg) return null;
  const side = Math.random() > 0.5 ? 1 : -1;
  const x = side === 1 ? GAME_WIDTH + 20 : -80;
  return {
    id: uid(),
    type, x, y: 540,
    w: cfg.size, h: cfg.size,
    vx: 0, vy: 0,
    hp: cfg.hp, maxHp: cfg.hp,
    damage: cfg.damage,
    speed: cfg.speed,
    facing: side === 1 ? -1 : 1,
    grounded: false,
    alive: true,
    alertTimer: 0,
    attackTimer: 0,
    stunTimer: 0,
    flashTimer: 0,
    color: cfg.color,
    reward: cfg.reward,
  };
}

function spawnParticles(state: GameState, x: number, y: number, color: string, count: number) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 2 + Math.random() * 4;
    state.particles.push({
      id: uid(),
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      life: 30 + Math.random() * 30,
      maxLife: 60,
      color,
      size: 3 + Math.random() * 5,
    });
  }
}

function spawnCoin(state: GameState, x: number, y: number) {
  state.pickups.push({ id: uid(), type: "coin", x, y, w: 16, h: 16, alive: true, bobTimer: Math.random() * Math.PI * 2 });
}

function spawnHealth(state: GameState, x: number, y: number) {
  state.pickups.push({ id: uid(), type: "health", x, y, w: 16, h: 16, alive: true, bobTimer: 0 });
}

export interface Controls {
  left: boolean;
  right: boolean;
  jump: boolean;
  whip: boolean;
  shoot: boolean;
  slide: boolean;
  jumpConsumed: boolean;
  whipConsumed: boolean;
  shootConsumed: boolean;
}

export function stepGame(state: GameState, controls: Controls, dt: number = 1): GameState {
  if (!state.running) return state;

  const s = deepCloneState(state);
  const p = s.player;

  if (!p.alive) { s.running = false; return s; }

  s.actTimer += dt;

  // Act progression
  if (s.act === 1 && s.actTimer > 60 * 35) { s.act = 2; s.actTimer = 0; }
  if (s.act === 2 && s.actTimer > 60 * 30) { s.act = 3; s.actTimer = 0; }
  if (s.act === 3 && s.actTimer > 60 * 20 && !s.bossMode) { s.bossMode = true; s.running = false; return s; }

  // Spawn enemies
  s.spawnTimer += dt;
  const spawnRate = s.act === 1 ? 180 : s.act === 2 ? 90 : 60;
  const maxEnemies = s.act === 1 ? 3 : s.act === 2 ? 5 : 6;
  if (s.spawnTimer > spawnRate && s.enemies.filter(e => e.alive).length < maxEnemies) {
    s.spawnTimer = 0;
    const e = spawnEnemy(s);
    if (e) s.enemies.push(e);
  }

  // Player movement
  if (!p.sliding) {
    if (controls.left)  { p.vx = -PLAYER_SPEED; p.facing = -1; }
    else if (controls.right) { p.vx = PLAYER_SPEED; p.facing = 1; }
    else { p.vx *= 0.7; }
  } else {
    p.vx = p.facing * PLAYER_SPEED * 1.5;
    p.slideTimer -= dt;
    if (p.slideTimer <= 0) { p.sliding = false; }
  }

  // Slide
  if (controls.slide && !p.sliding && p.grounded) {
    p.sliding = true;
    p.slideTimer = 20;
  }

  // Jump
  if (controls.jump && !controls.jumpConsumed) {
    if (p.grounded) {
      p.vy = JUMP_FORCE;
      p.grounded = false;
    } else if (!p.doubleJumpUsed) {
      p.vy = DOUBLE_JUMP_FORCE;
      p.doubleJumpUsed = true;
    }
  }

  // Gravity
  p.vy += GRAVITY * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;

  // Platform collision
  p.grounded = false;
  for (const plat of s.platforms) {
    if (p.x + p.w > plat.x && p.x < plat.x + plat.w) {
      if (p.y + p.h >= plat.y && p.y + p.h <= plat.y + plat.h + 10 && p.vy >= 0) {
        p.y = plat.y - p.h;
        p.vy = 0;
        p.grounded = true;
        p.doubleJumpUsed = false;
      }
    }
  }

  // World bounds
  if (p.x < 0) p.x = 0;
  if (p.x + p.w > GAME_WIDTH) p.x = GAME_WIDTH - p.w;
  if (p.y > GAME_HEIGHT + 100) { p.hp = 0; p.alive = false; s.running = false; }

  // Timers
  if (p.invincible) { p.invTimer -= dt; if (p.invTimer <= 0) p.invincible = false; }
  if (p.attackTimer > 0) { p.attackTimer -= dt; if (p.attackTimer <= 0) { p.attacking = false; } }

  // Whip
  const whipCfg = WHIP_CONFIGS[Math.min(p.whipLevel - 1, 4)];
  if (s.whip.active) {
    s.whip.timer += dt;
    if (s.whip.spin) {
      s.whip.reach = whipCfg.range;
      s.whip.angle += 0.25 * dt;
    } else {
      const progress = s.whip.timer / 8;
      s.whip.reach = progress < 0.5 ? whipCfg.range * (progress * 2) : whipCfg.range * (1 - (progress - 0.5) * 2);
    }
    if (s.whip.timer > (s.whip.spin ? 20 : 12)) {
      s.whip.active = false;
      p.attacking = false;
    }
  }

  if (controls.whip && !controls.whipConsumed && !s.whip.active) {
    s.whip.active = true;
    s.whip.x = p.x + p.w / 2;
    s.whip.y = p.y + p.h * 0.4;
    s.whip.angle = p.facing === 1 ? 0 : Math.PI;
    s.whip.reach = 0;
    s.whip.maxReach = whipCfg.range;
    s.whip.timer = 0;
    s.whip.spin = false;
    s.whip.color = whipCfg.color;
    p.attacking = true;
    p.attackTimer = 16;
  }

  // Shoot
  if (controls.shoot && !controls.shootConsumed && p.ammo > 0 && p.attackTimer <= 0) {
    p.ammo--;
    p.attackTimer = 10;
    s.bullets.push({
      id: uid(),
      x: p.x + (p.facing === 1 ? p.w : 0),
      y: p.y + p.h * 0.4,
      vx: p.facing * 12,
      vy: 0,
      alive: true,
    });
  }

  // Update bullets
  for (const b of s.bullets) {
    if (!b.alive) continue;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < -20 || b.x > GAME_WIDTH + 20) b.alive = false;
  }

  // Update enemies
  for (const enemy of s.enemies) {
    if (!enemy.alive) continue;

    enemy.vy += GRAVITY * dt;
    if (enemy.stunTimer > 0) { enemy.stunTimer -= dt; }
    if (enemy.flashTimer > 0) { enemy.flashTimer -= dt; }
    if (enemy.attackTimer > 0) { enemy.attackTimer -= dt; }

    if (enemy.stunTimer <= 0) {
      const dx = p.x - enemy.x;
      enemy.facing = dx > 0 ? 1 : -1;
      enemy.alertTimer += dt;
      if (Math.abs(dx) < 300) {
        enemy.vx = enemy.facing * enemy.speed;
      } else {
        enemy.vx *= 0.8;
      }
    } else {
      enemy.vx *= 0.85;
    }

    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;

    // Platform collision for enemies
    enemy.grounded = false;
    for (const plat of s.platforms) {
      if (enemy.x + enemy.w > plat.x && enemy.x < plat.x + plat.w) {
        if (enemy.y + enemy.h >= plat.y && enemy.y + enemy.h <= plat.y + plat.h + 10 && enemy.vy >= 0) {
          enemy.y = plat.y - enemy.h;
          enemy.vy = 0;
          enemy.grounded = true;
        }
      }
    }

    // Enemy out of bounds
    if (enemy.x < -100 || enemy.x > GAME_WIDTH + 100) enemy.alive = false;
    if (enemy.y > GAME_HEIGHT + 100) enemy.alive = false;

    // Enemy attacks player
    if (!p.invincible && enemy.attackTimer <= 0 && rectOverlap(p, enemy)) {
      p.hp -= enemy.damage;
      p.invincible = true;
      p.invTimer = 80;
      p.vy = -6;
      p.vx = (p.x < enemy.x ? -1 : 1) * 4;
      enemy.attackTimer = 60;
      if (p.hp <= 0) { p.hp = 0; p.alive = false; s.running = false; }
    }

    // Whip hits enemy
    if (s.whip.active && !enemy.flashTimer) {
      const tipX = s.whip.x + Math.cos(s.whip.angle) * s.whip.reach;
      const tipY = s.whip.y + Math.sin(s.whip.angle) * s.whip.reach;
      if (tipX > enemy.x && tipX < enemy.x + enemy.w && tipY > enemy.y && tipY < enemy.y + enemy.h) {
        enemy.hp -= whipCfg.damage;
        enemy.flashTimer = 8;
        enemy.stunTimer = 20;
        enemy.vx = (enemy.x > p.x ? 1 : -1) * 3;
        enemy.vy = -4;
        spawnParticles(s, tipX, tipY, whipCfg.color, 6);
        if (enemy.hp <= 0) {
          enemy.alive = false;
          s.score += enemy.reward * (1 + s.combo * 0.1);
          s.combo++;
          s.comboTimer = 180;
          s.kills++;
          spawnParticles(s, enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, enemy.color, 12);
          if (Math.random() < 0.6) spawnCoin(s, enemy.x, enemy.y);
          if (Math.random() < 0.15) spawnHealth(s, enemy.x, enemy.y);
        }
      }
    }

    // Bullets hit enemy
    for (const b of s.bullets) {
      if (!b.alive) continue;
      if (b.x > enemy.x && b.x < enemy.x + enemy.w && b.y > enemy.y && b.y < enemy.y + enemy.h) {
        b.alive = false;
        enemy.hp -= 20;
        enemy.flashTimer = 8;
        enemy.stunTimer = 10;
        spawnParticles(s, b.x, b.y, "#FFCC00", 5);
        if (enemy.hp <= 0) {
          enemy.alive = false;
          s.score += enemy.reward * (1 + s.combo * 0.1);
          s.combo++;
          s.comboTimer = 180;
          s.kills++;
          spawnParticles(s, enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, enemy.color, 10);
          if (Math.random() < 0.6) spawnCoin(s, enemy.x, enemy.y);
        }
      }
    }
  }

  // Update combo timer
  if (s.comboTimer > 0) { s.comboTimer -= dt; if (s.comboTimer <= 0) s.combo = 0; }

  // Update particles
  for (const pt of s.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += GRAVITY * 0.3 * dt;
    pt.life -= dt;
  }
  s.particles = s.particles.filter(pt => pt.life > 0);

  // Update pickups
  for (const pk of s.pickups) {
    if (!pk.alive) continue;
    pk.bobTimer += 0.08 * dt;
    const displayY = pk.y + Math.sin(pk.bobTimer) * 4;
    if (rectOverlap(p, { ...pk, y: displayY })) {
      pk.alive = false;
      if (pk.type === "coin") { s.coins++; spawnParticles(s, pk.x, pk.y, "#F5C842", 4); }
      if (pk.type === "health") { p.hp = Math.min(p.hp + 25, p.maxHp); spawnParticles(s, pk.x, pk.y, "#FF6688", 6); }
      if (pk.type === "ammo") { p.ammo = Math.min(p.ammo + 3, p.maxAmmo); }
    }
  }
  s.pickups = s.pickups.filter(pk => pk.alive);

  // Cleanup dead objects
  s.enemies = s.enemies.filter(e => e.alive || e.flashTimer > 0);
  s.bullets = s.bullets.filter(b => b.alive);

  return s;
}

function deepCloneState(s: GameState): GameState {
  return {
    ...s,
    player: { ...s.player },
    enemies: s.enemies.map(e => ({ ...e })),
    bullets: s.bullets.map(b => ({ ...b })),
    particles: s.particles.map(p => ({ ...p })),
    pickups: s.pickups.map(p => ({ ...p })),
    platforms: s.platforms,
    whip: { ...s.whip },
  };
}
