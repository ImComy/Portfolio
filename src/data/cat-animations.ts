import { type CatAnimKey, type CatStationDef, type CatStationId } from "@/types/cat";

/**
 * Exact grid specs for full `public/cat/sprite.png` (`cat 1.9.png`: 352×1696, 11 cols × 53 rows of 32×32 cells).
 * Rendered at 2× pixel scale (`64×64` per cell).
 */
export const CAT_COLS = 11;
export const CAT_ROWS = 53;
export const CAT_CELL_DRAW = 64;
export const CAT_SHEET_DRAW_W = CAT_COLS * CAT_CELL_DRAW;
export const CAT_SHEET_DRAW_H = CAT_ROWS * CAT_CELL_DRAW;

export const CAT_ANIMS: Record<CatAnimKey, { row: number; frames: number; fps: number }> = {
  // Frame 0 of row 0 is the calm front-facing sit (frames 1-5 turn back/sideways, causing spinning)
  idle: { row: 0, frames: 1, fps: 1 },
  // Clean breathing loaf pose (avoid spinning across turnaround frames)
  loaf: { row: 14, frames: 2, fps: 2 },
  walkDown: { row: 4, frames: 4, fps: 9 },
  walkUp: { row: 5, frames: 4, fps: 9 },
  walkRight: { row: 6, frames: 8, fps: 10 },
  walkLeft: { row: 7, frames: 8, fps: 10 },
  walkLeftDown: { row: 8, frames: 6, fps: 10 },
  walkRightDown: { row: 9, frames: 6, fps: 10 },
  walkRightUp: { row: 10, frames: 6, fps: 10 },
  walkLeftUp: { row: 11, frames: 6, fps: 10 },
  sleep: { row: 12, frames: 2, fps: 2 },
  sleepLoaf: { row: 14, frames: 2, fps: 2 },
  sleepStretch: { row: 18, frames: 2, fps: 2 },
  eatLeft: { row: 22, frames: 8, fps: 6 },
  eatRight: { row: 23, frames: 8, fps: 6 },
  meow: { row: 28, frames: 3, fps: 6 },
  yawn: { row: 32, frames: 8, fps: 5 },
  wash: { row: 36, frames: 9, fps: 6 },
  washLie: { row: 38, frames: 7, fps: 5 },
  itchLeft: { row: 39, frames: 11, fps: 8 },
  itchRight: { row: 40, frames: 11, fps: 8 },
  hissLeft: { row: 41, frames: 2, fps: 6 },
  hissRight: { row: 42, frames: 2, fps: 6 },
  sad: { row: 43, frames: 1, fps: 1 },
  pawLeft: { row: 46, frames: 7, fps: 11 },
  pawRight: { row: 47, frames: 7, fps: 11 },
  beg: { row: 52, frames: 4, fps: 7 },
  dance: { row: 52, frames: 4, fps: 7 },
};

/**
 * Six natural, grounded corner spots that appear ONE AT A TIME in the
 * bottom-left corner. Each has one primary activity (~65% weight) and
 * 2–3 occasional activities (~35% weight) to break the loop naturally.
 */
export const CAT_CORNER_CENTER_X = 52;

export const CAT_STATIONS: Record<CatStationId, CatStationDef> = {
  bed: {
    id: "bed",
    src: "/cat/bed.png",
    width: 72,
    height: 54,
    natWidth: 110,
    natHeight: 82,
    leftPx: 16,
    bottom: 10,
    catOffsetX: 0,
    catBottomOffset: 20,
    mainActivity: "sleep",
    subActivities: ["yawn", "washLie", "sleepLoaf"],
    mood: "sleepy",
  },
  bedGreen: {
    id: "bedGreen",
    src: "/cat/bed-green.png",
    width: 72,
    height: 54,
    natWidth: 110,
    natHeight: 82,
    leftPx: 16,
    bottom: 10,
    catOffsetX: 0,
    catBottomOffset: 20,
    mainActivity: "sleepLoaf",
    subActivities: ["sleepStretch", "yawn", "washLie"],
    mood: "relaxed",
  },
  bowl: {
    id: "bowl",
    src: "/cat/bowl.png",
    width: 40,
    height: 34,
    natWidth: 43,
    natHeight: 37,
    leftPx: 44,
    bottom: 10,
    catOffsetX: -24,
    catBottomOffset: 0,
    mainActivity: "eatRight",
    subActivities: ["wash", "meow", "idle"],
    mood: "curious",
  },
  water: {
    id: "water",
    src: "/cat/water.png",
    width: 40,
    height: 34,
    natWidth: 43,
    natHeight: 37,
    leftPx: 44,
    bottom: 10,
    catOffsetX: -24,
    catBottomOffset: 0,
    mainActivity: "eatRight",
    subActivities: ["wash", "idle", "meow"],
    mood: "relaxed",
  },
  ball: {
    id: "ball",
    src: "/cat/ball.png",
    width: 24,
    height: 22,
    natWidth: 22,
    natHeight: 20,
    leftPx: 50,
    bottom: 12,
    catOffsetX: -22,
    catBottomOffset: 0,
    mainActivity: "pawRight",
    subActivities: ["beg", "pawLeft", "meow"],
    mood: "playful",
  },
  yarn: {
    id: "yarn",
    src: "/cat/yarn.png",
    width: 24,
    height: 22,
    natWidth: 22,
    natHeight: 20,
    leftPx: 22,
    bottom: 12,
    catOffsetX: 22,
    catBottomOffset: 0,
    mainActivity: "pawLeft",
    subActivities: ["pawRight", "beg", "meow"],
    mood: "playful",
  },
};

export const CAT_STATION_ORDER: CatStationId[] = [
  "bed",
  "bedGreen",
  "bowl",
  "water",
  "ball",
  "yarn",
];

export function pickStationActivity(station: CatStationDef, current?: CatAnimKey): CatAnimKey {
  // Break back to mainActivity after any sub-activity, or roll 65% main / 35% sub
  if (current && current !== station.mainActivity) {
    return station.mainActivity;
  }
  if (Math.random() < 0.65) {
    return station.mainActivity;
  }
  return station.subActivities[Math.floor(Math.random() * station.subActivities.length)];
}

export function getStationCenterX(station: CatStationDef, _viewportWidth?: number): number {
  return (station.leftPx ?? 16) + station.width / 2;
}

export function getStationCatX(station: CatStationDef): number {
  return getStationCenterX(station) + (station.catOffsetX ?? 0);
}

/**
 * Pick the exact 8-directional walk row from `(dx, dy)` in screen-space coordinates
 * where `dy > 0` means moving UP (higher `bottom` px) and `dy < 0` means moving DOWN.
 */
export function pickDirectionalWalkAnim(dx: number, dy: number): CatAnimKey {
  const angle = Math.atan2(dy, dx) * (180 / Math.PI); // -180..180
  if (angle >= -22.5 && angle < 22.5) return "walkRight";
  if (angle >= 22.5 && angle < 67.5) return "walkRightUp";
  if (angle >= 67.5 && angle < 112.5) return "walkUp";
  if (angle >= 112.5 && angle < 157.5) return "walkLeftUp";
  if (angle >= 157.5 || angle < -157.5) return "walkLeft";
  if (angle >= -157.5 && angle < -112.5) return "walkLeftDown";
  if (angle >= -112.5 && angle < -67.5) return "walkDown";
  return "walkRightDown";
}

