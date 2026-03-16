// Landscape game world dimensions
export const GAME_WIDTH = 700;
export const GAME_HEIGHT = 340;

export const GRAVITY = 0.5;
export const PLAYER_SPEED = 5;
export const JUMP_FORCE = -12;
export const DOUBLE_JUMP_FORCE = -10;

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
  mummy:    { hp: 40,  speed: 1.5, damage: 10, color: "#C8A96E", size: 36, reward: 100 },
  skeleton: { hp: 30,  speed: 2.0, damage: 8,  color: "#E8E8E8", size: 34, reward: 80  },
  guard:    { hp: 60,  speed: 1.8, damage: 15, color: "#CC2200", size: 38, reward: 120 },
  cultist:  { hp: 50,  speed: 2.2, damage: 12, color: "#8B0000", size: 36, reward: 110 },
  thug:     { hp: 80,  speed: 1.6, damage: 20, color: "#3D2B1F", size: 42, reward: 150 },
  soldier:  { hp: 55,  speed: 2.0, damage: 14, color: "#4A5D23", size: 38, reward: 120 },
  knight:   { hp: 100, speed: 1.2, damage: 25, color: "#708090", size: 44, reward: 200 },
  tribal:   { hp: 45,  speed: 2.8, damage: 12, color: "#8B4513", size: 34, reward: 130 },
  golem:    { hp: 120, speed: 0.8, damage: 30, color: "#696969", size: 50, reward: 250 },
};

export const BOSS_CONFIGS: Record<string, { hp: number; phases: number; color: string }> = {
  belloq:        { hp: 300, phases: 3, color: "#F5C842" },
  mola_ram:      { hp: 350, phases: 3, color: "#FF4500" },
  the_baron:     { hp: 400, phases: 3, color: "#4169E1" },
  crystal_titan: { hp: 500, phases: 4, color: "#00BFFF" },
};

export const WHIP_CONFIGS = [
  { level: 1, name: "Leather Whip",   range: 110, damage: 15, color: "#8B4513" },
  { level: 2, name: "Extended Whip",  range: 145, damage: 20, color: "#A0522D" },
  { level: 3, name: "Fire Whip",      range: 180, damage: 28, color: "#FF6600" },
  { level: 4, name: "Double Whip",    range: 220, damage: 35, color: "#FFD700" },
  { level: 5, name: "Electric Whip",  range: 280, damage: 60, color: "#00BFFF" },
];

// Landscape platform configs (700 x 340 world)
// Ground is at Y=295. Platforms range Y=90-250.
export const PLATFORM_CONFIGS: Record<string, Array<{ x: number; y: number; w: number }>> = {
  egypt: [
    { x: 0,   y: 295, w: 700 },  // ground
    { x: 80,  y: 225, w: 130 },
    { x: 310, y: 200, w: 140 },
    { x: 540, y: 220, w: 130 },
    { x: 170, y: 160, w: 110 },
    { x: 420, y: 150, w: 120 },
    { x: 290, y: 110, w: 110 },
  ],
  temple: [
    { x: 0,   y: 295, w: 260 },  // left ground
    { x: 440, y: 295, w: 260 },  // right ground (lava gap in middle)
    { x: 100, y: 225, w: 120 },
    { x: 320, y: 205, w: 130 },
    { x: 540, y: 220, w: 120 },
    { x: 200, y: 158, w: 110 },
    { x: 440, y: 148, w: 110 },
    { x: 310, y: 105, w: 100 },
  ],
  castle: [
    { x: 0,   y: 295, w: 700 },  // ground
    { x: 90,  y: 230, w: 110 },
    { x: 310, y: 210, w: 130 },
    { x: 540, y: 225, w: 110 },
    { x: 180, y: 162, w: 105 },
    { x: 430, y: 150, w: 115 },
    { x: 300, y: 108, w: 100 },
  ],
  jungle: [
    { x: 0,   y: 295, w: 200 },  // left ground
    { x: 500, y: 295, w: 200 },  // right ground
    { x: 90,  y: 228, w: 120 },
    { x: 310, y: 208, w: 120 },
    { x: 530, y: 222, w: 120 },
    { x: 190, y: 162, w: 108 },
    { x: 420, y: 148, w: 115 },
    { x: 300, y: 105, w: 100 },
  ],
};
