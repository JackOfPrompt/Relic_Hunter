# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── mobile/             # Relic Hunter - Expo iOS/Android game
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Relic Hunter Game (artifacts/mobile)

An Epic action-platformer mobile game built with Expo/React Native.

### Architecture
- **Engine**: `engine/GameEngine.ts` — pure-function game loop (no side effects), stepGame(state, controls) → newState
- **Renderer**: `components/game/GameCanvas.tsx` — SVG-based procedural graphics (react-native-svg)
- **State**: `context/GameContext.tsx` — save/load with AsyncStorage
- **Screens**: `screens/` — Menu, WorldSelect, Game, Boss, GameOver

### Game Features
- 4 worlds: Egyptian Tomb, Temple of Doom, Castle Brunwald, Crystal Jungle
- 9 enemy types with unique AI patterns
- 5-level whip upgrade system
- 4 boss fights with multiple phases
- Touch D-pad controls + action buttons
- Score/combo system, coin drops, HP packs
- Progress saves to AsyncStorage

### Key Files
- `constants/GameConfig.ts` — All game constants, world/enemy/boss configs
- `engine/GameEngine.ts` — Game simulation, physics, collision detection
- `components/game/GameCanvas.tsx` — SVG rendering of game world
- `components/game/BossCanvas.tsx` — SVG rendering of boss arena
- `components/game/Controls.tsx` — Touch controls
- `components/game/HUD.tsx` — Heads-up display (HP, score, ammo)
- `screens/GameScreen.tsx` — Main game loop integration
- `screens/BossScreen.tsx` — Boss fight loop
