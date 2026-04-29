export const GAME_DURATION = 60;
export const CORRECT_RATIO = 0.30;
export const POINTS_CORRECT = 10;
export const POINTS_WRONG = 5;
export const ICON_SIZE = 420;

export const PHASES = [
  { fromSec: 60, toSec: 40, spawnInterval: 1000, speedMin: 2, speedMax: 4 },
  { fromSec: 40, toSec: 20, spawnInterval: 650,  speedMin: 3, speedMax: 5 },
  { fromSec: 20, toSec: 0,  spawnInterval: 380,  speedMin: 4, speedMax: 7 },
];

export const WRONG_ICONS = [
  '/icons/Pet-Collar.png',
  '/icons/J5-bowl.png',
  '/icons/Pet-Carrier.png',
  '/icons/submarine.png',
  '/icons/Karaoke-Set.png',
  '/icons/11) Flashlight.png',
];

export const CORRECT_ICON = '/icons/correct.png';

export function computeTotalExpectedSpawns(): number {
  return PHASES.reduce((sum, p) => {
    const durationMs = (p.fromSec - p.toSec) * 1000;
    return sum + Math.floor(durationMs / p.spawnInterval);
  }, 0);
}
