export const GAME_WIDTH = 390;
export const GAME_HEIGHT = 700;

export const GRAVITY = 0.5;
export const PLAYER_SPEED = 5;
export const JUMP_FORCE = -13;
export const DOUBLE_JUMP_FORCE = -11;

export const WORLDS = [
  {
    id: 1,
    name: "Egyptian Tomb",
    subtitle: "World I",
    theme: "egypt",
    bgColor: "#1a0a00",
    groundColor: "#8B6914",
    platformColor: "#D4A017",
    accentColor: "#F5C842",
    skyColor: "#0d0500",
    enemyTypes: ["mummy", "skeleton", "guard"],
    bossName: "Belloq",
    bossSubtitle: "Guardian of the Ark",
    acts: 3,
    unlocked: true,
  },
  {
    id: 2,
    name: "Temple of Doom",
    subtitle: "World II",
    theme: "temple",
    bgColor: "#1a0000",
    groundColor: "#4a0000",
    platformColor: "#8B0000",
    accentColor: "#FF4500",
    skyColor: "#0d0000",
    enemyTypes: ["cultist", "thug"],
    bossName: "Mola Ram",
    bossSubtitle: "High Priest of Doom",
    acts: 3,
    unlocked: false,
  },
  {
    id: 3,
    name: "Castle Brunwald",
    subtitle: "World III",
    theme: "castle",
    bgColor: "#0a0a1a",
    groundColor: "#2a2a4a",
    platformColor: "#4a4a7a",
    accentColor: "#C0C0D0",
    skyColor: "#050510",
    enemyTypes: ["soldier", "knight"],
    bossName: "The Baron",
    bossSubtitle: "Commander of Brunwald",
    acts: 3,
    unlocked: false,
  },
  {
    id: 4,
    name: "Crystal Jungle",
    subtitle: "World IV",
    theme: "jungle",
    bgColor: "#001a00",
    groundColor: "#004400",
    platformColor: "#006600",
    accentColor: "#00BFFF",
    skyColor: "#000d00",
    enemyTypes: ["tribal", "golem"],
    bossName: "Crystal Titan",
    bossSubtitle: "Ancient Stone Guardian",
    acts: 3,
    unlocked: false,
  },
];

export const ENEMY_CONFIGS: Record<string, { hp: number; speed: number; damage: number; color: string; size: number; reward: number }> = {
  mummy:    { hp: 40,  speed: 1.5, damage: 10, color: "#C8A96E", size: 40, reward: 100 },
  skeleton: { hp: 30,  speed: 2.0, damage: 8,  color: "#E8E8E8", size: 38, reward: 80  },
  guard:    { hp: 60,  speed: 1.8, damage: 15, color: "#CC2200", size: 42, reward: 120 },
  cultist:  { hp: 50,  speed: 2.2, damage: 12, color: "#8B0000", size: 40, reward: 110 },
  thug:     { hp: 80,  speed: 1.6, damage: 20, color: "#3D2B1F", size: 48, reward: 150 },
  soldier:  { hp: 55,  speed: 2.0, damage: 14, color: "#4A5D23", size: 42, reward: 120 },
  knight:   { hp: 100, speed: 1.2, damage: 25, color: "#708090", size: 50, reward: 200 },
  tribal:   { hp: 45,  speed: 2.8, damage: 12, color: "#8B4513", size: 38, reward: 130 },
  golem:    { hp: 120, speed: 0.8, damage: 30, color: "#696969", size: 55, reward: 250 },
};

export const BOSS_CONFIGS: Record<string, { hp: number; phases: number; color: string }> = {
  belloq:        { hp: 300, phases: 3, color: "#F5C842" },
  mola_ram:      { hp: 350, phases: 3, color: "#FF4500" },
  the_baron:     { hp: 400, phases: 3, color: "#4169E1" },
  crystal_titan: { hp: 500, phases: 4, color: "#00BFFF" },
};

export const WHIP_CONFIGS = [
  { level: 1, name: "Leather Whip",   range: 120, damage: 15, color: "#8B4513", chargeTime: 0 },
  { level: 2, name: "Extended Whip",  range: 160, damage: 20, color: "#A0522D", chargeTime: 0 },
  { level: 3, name: "Fire Whip",      range: 200, damage: 28, color: "#FF6600", chargeTime: 0 },
  { level: 4, name: "Double Whip",    range: 240, damage: 35, color: "#FFD700", chargeTime: 0 },
  { level: 5, name: "Electric Whip",  range: 300, damage: 60, color: "#00BFFF", chargeTime: 0 },
];

export const PLATFORM_CONFIGS: Record<string, Array<{ x: number; y: number; w: number }>> = {
  egypt: [
    { x: 0,   y: 600, w: 390 },
    { x: 60,  y: 480, w: 100 },
    { x: 220, y: 420, w: 120 },
    { x: 50,  y: 340, w: 80  },
    { x: 270, y: 300, w: 100 },
    { x: 150, y: 240, w: 90  },
  ],
  temple: [
    { x: 0,   y: 600, w: 160 },
    { x: 230, y: 600, w: 160 },
    { x: 80,  y: 460, w: 100 },
    { x: 230, y: 400, w: 110 },
    { x: 60,  y: 320, w: 90  },
    { x: 250, y: 260, w: 100 },
    { x: 150, y: 200, w: 80  },
  ],
  castle: [
    { x: 0,   y: 600, w: 390 },
    { x: 80,  y: 480, w: 90  },
    { x: 240, y: 440, w: 100 },
    { x: 50,  y: 360, w: 80  },
    { x: 270, y: 320, w: 90  },
    { x: 160, y: 250, w: 80  },
  ],
  jungle: [
    { x: 0,   y: 600, w: 120 },
    { x: 200, y: 600, w: 190 },
    { x: 70,  y: 470, w: 100 },
    { x: 230, y: 420, w: 110 },
    { x: 50,  y: 340, w: 90  },
    { x: 260, y: 290, w: 100 },
    { x: 150, y: 230, w: 80  },
  ],
};
