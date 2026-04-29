# O&J Nagradna — Handover for Implementation

## Project Overview
A tap/reflex game for a convention totem (touchscreen kiosk). Icons fall from the top of the screen. The player taps `correct.png` to score points and loses points for tapping wrong icons. Player registers name + email before playing. Score is saved to a database. Leaderboard shown after game.

---

## Existing Assets

```
C:\Users\User\Desktop\sites\O&J_nagradna\
├── icons/
│   ├── correct.png              ← the TARGET icon players must tap (13 MB)
│   ├── Artboard 2.png           ← wrong icon
│   ├── Artboard 2 copy.png      ← wrong icon
│   ├── Artboard 2 copy 2.png    ← wrong icon
│   ├── Artboard 2 copy 3.png    ← wrong icon
│   ├── Artboard 2 copy 4.png    ← wrong icon
│   └── Artboard 2 copy 5.png    ← wrong icon
└── public/
    ├── background.jpg
    └── kolacici png.png
```

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite + TypeScript |
| State | Zustand |
| Backend | Express.js (Node.js) |
| Database | SQLite via `better-sqlite3` |
| Styling | Plain CSS (no framework) |
| Dev runner | `concurrently` (monorepo) |

---

## Full Project Structure to Create

```
O&J_nagradna/
├── package.json                     ← root workspace orchestrator
├── .gitignore
│
├── client/
│   ├── package.json
│   ├── vite.config.ts               ← proxy /api → localhost:3001
│   ├── tsconfig.json
│   ├── index.html                   ← kiosk meta (no-scale, no-select)
│   ├── public/
│   │   ├── background.jpg           ← copy from /public/
│   │   ├── kolacici png.png         ← copy from /public/
│   │   └── icons/                   ← copy all from /icons/
│   └── src/
│       ├── main.tsx
│       ├── App.tsx                  ← screen state machine
│       ├── index.css
│       ├── types/
│       │   └── index.ts
│       ├── constants/
│       │   └── game.ts              ← all tunable game values
│       ├── hooks/
│       │   ├── useGameLoop.ts       ← rAF ticker
│       │   ├── useFallingIcons.ts   ← spawn/move/expire logic
│       │   └── useTimer.ts          ← 60s countdown
│       ├── components/
│       │   ├── screens/
│       │   │   ├── WelcomeScreen.tsx
│       │   │   ├── RegistrationScreen.tsx
│       │   │   ├── CountdownScreen.tsx
│       │   │   ├── GameScreen.tsx
│       │   │   ├── ResultScreen.tsx
│       │   │   └── LeaderboardScreen.tsx
│       │   ├── game/
│       │   │   ├── FallingIcon.tsx
│       │   │   ├── ScoreHUD.tsx
│       │   │   └── HitFeedback.tsx
│       │   └── ui/
│       │       ├── KioskInput.tsx
│       │       └── Button.tsx
│       ├── store/
│       │   └── gameStore.ts
│       └── services/
│           └── api.ts
│
└── server/
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.ts                 ← Express entry, serves client/dist in prod
        ├── db.ts                    ← better-sqlite3, schema migrations on startup
        ├── routes/
        │   ├── players.ts           ← POST /api/players
        │   └── scores.ts            ← POST /api/scores, GET /api/scores/leaderboard
        └── data/
            └── game.db              ← git-ignored, auto-created on first run
```

---

## Database Schema

### `players`
```sql
CREATE TABLE IF NOT EXISTS players (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### `scores`
```sql
CREATE TABLE IF NOT EXISTS scores (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id    INTEGER NOT NULL REFERENCES players(id),
  score        INTEGER NOT NULL,
  taps_correct INTEGER NOT NULL DEFAULT 0,
  taps_wrong   INTEGER NOT NULL DEFAULT 0,
  duration_ms  INTEGER NOT NULL DEFAULT 0,
  played_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## API Endpoints

Base URL: `http://localhost:3001/api`

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/players` | `{ name, email }` | `{ id, name }` |
| POST | `/scores` | `{ player_id, score, taps_correct, taps_wrong, duration_ms }` | `{ id, rank }` |
| GET | `/scores/leaderboard?limit=10` | — | `[{ rank, name, score, played_at }]` |

Rank is computed with:
```sql
SELECT COUNT(*) + 1 AS rank FROM scores WHERE score > ?
```

---

## Screen Flow

```
WELCOME         → tap anywhere
REGISTRATION    → enter name + email, tap "Igraj"
COUNTDOWN       → 3-2-1-Kreni! (3 seconds, auto-advances)
GAME            → 60 seconds, icons fall
RESULT          → shows score + rank, auto-saves to DB
LEADERBOARD     → top 10, auto-resets to WELCOME after 15s idle
```

---

## Game Mechanics

- Icons fall as absolutely-positioned `<div>` elements animated via rAF
- Each icon: `{ id, type: 'correct'|'wrong', wrongIndex(0-5), x(vw%), y(px), speed(px/frame), size(px) }`
- **Tap correct.png** → score += 10, green flash, icon removed
- **Tap wrong icon** → score -= 5 (floor 0), red flash, icon removed
- No lives system — game always runs the full 60 seconds
- Uses `onTouchStart` (not `onClick`) to eliminate 300ms touch delay

### Difficulty Phases (`constants/game.ts`)
| Phase | Time Remaining | Spawn Interval | Speed Range |
|---|---|---|---|
| Easy | 60–40s | 1800ms | 2–4 px/frame |
| Medium | 40–20s | 1200ms | 3–6 px/frame |
| Hard | 20–0s | 700ms | 5–9 px/frame |

```ts
// client/src/constants/game.ts
export const GAME_DURATION = 60;        // seconds
export const CORRECT_RATIO = 0.35;      // 35% of spawns are correct icon
export const POINTS_CORRECT = 10;
export const POINTS_WRONG = 5;          // deducted
export const LEADERBOARD_IDLE_MS = 15000;

export const PHASES = [
  { fromSec: 60, toSec: 40, spawnInterval: 1800, speedMin: 2, speedMax: 4 },
  { fromSec: 40, toSec: 20, spawnInterval: 1200, speedMin: 3, speedMax: 6 },
  { fromSec: 20, toSec: 0,  spawnInterval: 700,  speedMin: 5, speedMax: 9 },
];

export const WRONG_ICONS = [
  '/icons/Artboard 2.png',
  '/icons/Artboard 2 copy.png',
  '/icons/Artboard 2 copy 2.png',
  '/icons/Artboard 2 copy 3.png',
  '/icons/Artboard 2 copy 4.png',
  '/icons/Artboard 2 copy 5.png',
];

export const CORRECT_ICON = '/icons/correct.png';
```

---

## Zustand Store Shape (`store/gameStore.ts`)

```ts
type Screen = 'welcome' | 'registration' | 'countdown' | 'game' | 'result' | 'leaderboard';

interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  played_at: string;
}

interface GameStore {
  screen: Screen;
  setScreen: (s: Screen) => void;

  player: { id: number; name: string; email: string } | null;
  setPlayer: (p: GameStore['player']) => void;

  score: number;
  timeLeft: number;
  tapsCorrect: number;
  tapsWrong: number;
  addCorrectTap: () => void;
  addWrongTap: () => void;
  tickTimer: () => void;
  resetGame: () => void;

  finalScore: number | null;
  playerRank: number | null;
  setResult: (score: number, rank: number) => void;

  leaderboard: LeaderboardEntry[];
  setLeaderboard: (entries: LeaderboardEntry[]) => void;
}
```

---

## Key Implementation Notes

### Kiosk Hardening
- Call `document.documentElement.requestFullscreen()` on first tap in WelcomeScreen
- `index.html` must have: `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`
- CSS: `* { user-select: none; touch-action: manipulation; } body { overscroll-behavior: none; }`
- `window.addEventListener('contextmenu', e => e.preventDefault())` in `main.tsx`

### Asset Preloading
`correct.png` is 13 MB — preload it in `main.tsx` or `App.tsx` with `new Image()` before the game starts.

### Vite Proxy (`vite.config.ts`)
```ts
server: {
  proxy: {
    '/api': 'http://localhost:3001'
  }
}
```

### Production Serving
In `server/src/index.ts`, after API routes:
```ts
app.use(express.static(path.join(__dirname, '../../client/dist')));
app.get('*', (_, res) => res.sendFile(path.join(__dirname, '../../client/dist/index.html')));
```

### Chrome Kiosk Command (convention day)
```
chrome.exe --kiosk http://localhost:3001 --no-first-run --disable-infobars
```

---

## Package Dependencies

### Root `package.json`
```json
{
  "name": "oj-nagradna-game",
  "private": true,
  "workspaces": ["client", "server"],
  "scripts": {
    "dev": "concurrently \"npm run dev -w server\" \"npm run dev -w client\"",
    "build": "npm run build -w client && npm run build -w server",
    "start": "node server/dist/index.js"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

### `client/package.json`
```json
{
  "name": "client",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "nanoid": "^5.0.7",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "zustand": "^4.5.2"
  },
  "devDependencies": {
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.3",
    "vite": "^5.4.1"
  }
}
```

### `server/package.json`
```json
{
  "name": "server",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc"
  },
  "dependencies": {
    "better-sqlite3": "^11.1.2",
    "cors": "^2.8.5",
    "express": "^4.19.2",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.11",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "tsx": "^4.17.0",
    "typescript": "^5.5.3"
  }
}
```

---

## UI Language: Croatian

Key strings to use:
- Welcome screen CTA: "Tapni za igru"
- Registration: "Unesite ime", "Unesite email", button: "Igraj!"
- Countdown: "Kreni!"
- Game HUD: "Bodovi:", "Vrijeme:"
- Result: "Tvoj rezultat:", "Tvoj rang:"
- Leaderboard: "Ljestvica" / "Top 10"
- Auto-reset countdown on leaderboard: "Nova igra za X sekundi"

---

## Verification Checklist

1. `npm install` from root — installs all workspaces
2. `npm run dev` — client runs on :5173, server on :3001
3. Register a player → play game → check `server/src/data/game.db` has rows in `players` and `scores`
4. `GET http://localhost:3001/api/scores/leaderboard` returns JSON with scores
5. Leaderboard screen auto-navigates back to WelcomeScreen after 15s
6. `npm run build` succeeds, `npm start` serves everything from :3001
7. Test fullscreen + touch on totem hardware
