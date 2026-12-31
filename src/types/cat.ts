import { type CatMode } from "@/types/companion";

export type CatMood = "playful" | "sleepy" | "angry" | "curious" | "relaxed";
export type CatMoodOverride = "auto" | CatMood;

export type CatAnimKey =
  | "idle"
  | "loaf"
  | "walkRight"
  | "walkLeft"
  | "walkUp"
  | "walkDown"
  | "walkLeftDown"
  | "walkRightDown"
  | "walkRightUp"
  | "walkLeftUp"
  | "sleep"
  | "sleepLoaf"
  | "sleepStretch"
  | "eatRight"
  | "eatLeft"
  | "meow"
  | "yawn"
  | "wash"
  | "washLie"
  | "itchRight"
  | "itchLeft"
  | "hissRight"
  | "hissLeft"
  | "sad"
  | "pawRight"
  | "pawLeft"
  | "beg"
  | "dance";

export type CatAnimOverride =
  | "auto"
  | "idle"
  | "sleep"
  | "eatRight"
  | "yawn"
  | "wash"
  | "itchRight"
  | "meow"
  | "hissRight"
  | "pawRight"
  | "beg"
  | "sad";

export type CatStationId = "bed" | "bedGreen" | "bowl" | "water" | "ball" | "yarn";

export type CatChatPhase = "waiting" | "observing" | "thinking" | "answering" | "excited";

export type CatCompanionState =
  | "AT_STATION"
  | "WALK_TO_STATION"
  | "FOLLOW_CURSOR"
  | "CHASE_BALL"
  | "LIFTED"
  | "FALLING"
  | "ASK_AI";

export interface CatStationDef {
  id: CatStationId;
  src: string;
  /** Rendered width in px */
  width: number;
  /** Rendered height in px */
  height: number;
  /** Natural image pixel size */
  natWidth: number;
  natHeight: number;
  /** Position ratio along viewport width (0..1) or fixed px from left */
  leftPx?: number;
  leftPct?: number;
  /** Bottom offset in px */
  bottom: number;
  /** Horizontal offset relative to station center so cat stands beside bowl/post or centered on bed/tower */
  catOffsetX?: number;
  /** Vertical offset where the cat stands/sits on top of or beside this station */
  catBottomOffset: number;
  /** Primary activity performed ~65% of the time at this station */
  mainActivity: CatAnimKey;
  /** 2–3 occasional activities that break the cycle naturally */
  subActivities: CatAnimKey[];
  /** Mood leaned toward when chilling here */
  mood: CatMood;
}

export interface CatTelemetry {
  state: CatCompanionState;
  mood: CatMood;
  anim: CatAnimKey;
  station: CatStationId | null;
}

