"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Cat,
  CircleDot,
  Maximize2,
  Minimize2,
  MousePointer2,
  Send,
  X,
} from "lucide-react";
import {
  type CatAnimKey,
  type CatChatPhase,
  type CatCompanionState,
  type CatMood,
  type CatStationId,
} from "@/types/cat";
import {
  CAT_ANIMS,
  CAT_CELL_DRAW,
  CAT_SHEET_DRAW_H,
  CAT_SHEET_DRAW_W,
  CAT_STATIONS,
  CAT_STATION_ORDER,
  getStationCatX,
  getStationCenterX,
  pickDirectionalWalkAnim,
  pickStationActivity,
} from "@/data/cat-animations";
import {
  publishCatTelemetry,
  subscribeCatCommands,
  useCatSettings,
} from "@/hooks/useCatSettings";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useScrollPark } from "@/hooks/useScrollPark";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

const QUICK_PROMPT_KEYS = [
  "cat.prompts.modaresy",
  "cat.prompts.stack",
  "cat.prompts.studysync",
  "cat.prompts.contact",
];

interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  batsLeft: number;
}

interface ChatMessage {
  role: "user" | "cat";
  text: string;
}

interface MoodBubble {
  symbol: string;
  tone: "accent" | "warm" | "muted";
  until: number;
}

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, input, textarea, select, pre, code, [role="button"], [role="dialog"], [role="tab"], [data-cat-ignore], header, footer, aside'
    )
  );
}

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Full-featured pixel-art desktop companion:
 * - Multiple furniture stations (Bed, Food Bowl, Scratcher Post, Scratching Tower) with unique activities.
 * - Autonomous moods (playful, sleepy, curious, relaxed, angry) & varied idle animations.
 * - Hold Right-Click on the cat to physically LIFT & carry her anywhere across the viewport
 *   with pendulum tilt, dynamic floor shadow, mood reactions, and gravity drop/bounce on release.
 * - Left-click the bed/cat for AI Q&A (`/api/cat`); double-click empty space to toss the ball.
 * - Fully controllable from `SkyDebugMenu` via shared `useCatSettings`.
 */
export function PixelCat(): React.ReactElement {
  const { t } = useI18n();
  const { settings, setMode } = useCatSettings();
  const prefersReducedMotion = useReducedMotion();
  const isParked = useScrollPark(950);

  const [viewportW, setViewportW] = useState(1280);
  const [mounted, setMounted] = useState(false);
  const [catX, setCatX] = useState<number>(52);
  const [catY, setCatY] = useState<number>(20); // px from bottom of viewport
  const [activeStation, setActiveStation] = useState<CatStationId>("bed");
  const [tilt, setTilt] = useState<number>(0);
  const [anim, setAnim] = useState<CatAnimKey>("idle");
  const [animSpeed, setAnimSpeed] = useState<number>(1);
  const [frame, setFrame] = useState<number>(0);
  const [ball, setBall] = useState<BallState | null>(null);
  const [bubble, setBubble] = useState<MoodBubble | null>(null);
  const [following, setFollowing] = useState(false);
  const [catHoverZone, setCatHoverZone] = useState<"none" | "pet" | "belly">("none");

  const [chatOpen, setChatOpen] = useState(false);
  const [chatPhase, setChatPhase] = useState<CatChatPhase>("waiting");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatPhaseRef = useRef<CatChatPhase>("waiting");
  const typingTimerRef = useRef<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "cat",
      text: "Meow. Ask me about Ahmed's projects, stack, experience, or how to reach him.",
    },
  ]);

  const setChatPhaseSafe = useCallback((next: CatChatPhase): void => {
    chatPhaseRef.current = next;
    setChatPhase(next);
  }, []);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const stateRef = useRef<CatCompanionState>("AT_STATION");
  const moodRef = useRef<CatMood>("relaxed");
  const stationRef = useRef<CatStationId>("bed");
  const catXRef = useRef<number>(52);
  const catYRef = useRef<number>(22);
  const vyRef = useRef<number>(0);
  const tiltRef = useRef<number>(0);
  const lastPointerXRef = useRef<number>(52);
  const lastPointerYRef = useRef<number>(600);
  const liftStartedAtRef = useRef<number>(0);
  const liftShakeRef = useRef<number>(0);
  const isLiftedRef = useRef<boolean>(false);
  const pointerDownRef = useRef<{ x: number; y: number; at: number } | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const didLiftOnDownRef = useRef<boolean>(false);

  const ballRef = useRef<BallState | null>(null);
  const animRef = useRef<CatAnimKey>("idle");
  const animSpeedRef = useRef<number>(1);
  const mouseXRef = useRef<number>(200);
  const mouseYRef = useRef<number>(80);
  const petRubRef = useRef<{ score: number; lastX: number; cooldownUntil: number }>({
    score: 0,
    lastX: 0,
    cooldownUntil: 0,
  });
  const nextActivityAtRef = useRef<number>(0);
  const nextRoamAtRef = useRef<number>(0);
  const pawCooldownRef = useRef<number>(0);
  const tempAnimRef = useRef<{ name: CatAnimKey; until: number } | null>(null);
  const musicPlayingRef = useRef<boolean>(false);
  const musicDanceUntilRef = useRef<number>(0);
  const musicDisappointedUntilRef = useRef<number>(0);
  const nextMusicDanceAtRef = useRef<number>(0);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatDialogRef = useRef<HTMLDivElement>(null);

  const [chatFullscreen, setChatFullscreen] = useState(false);
  const [chatSize, setChatSize] = useState<{ width?: number; height?: number }>({});

  const startChatResize = useCallback(
    (edge: "top" | "right" | "corner", e: React.PointerEvent<HTMLElement>): void => {
      if (chatFullscreen) return;
      const dialog = chatDialogRef.current;
      if (!dialog) return;

      e.preventDefault();
      e.stopPropagation();

      const rect = dialog.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const startW = rect.width;
      const startH = rect.height;
      const isRtl = document.documentElement.dir === "rtl";
      const isMobileViewport = window.innerWidth < 640;
      let latestW = startW;
      let latestH = startH;
      let rafId: number | null = null;

      const applySize = (): void => {
        rafId = null;
        if (!isMobileViewport && (edge === "right" || edge === "corner")) {
          dialog.style.width = `${latestW}px`;
        }
        if (edge === "top" || edge === "corner") {
          dialog.style.height = `${latestH}px`;
        }
      };

      const onMove = (ev: PointerEvent): void => {
        if (!isMobileViewport && (edge === "right" || edge === "corner")) {
          const dx = isRtl ? startX - ev.clientX : ev.clientX - startX;
          latestW = Math.round(
            Math.max(300, Math.min(window.innerWidth - 32, startW + dx))
          );
        }
        if (edge === "top" || edge === "corner") {
          const dy = startY - ev.clientY;
          latestH = Math.round(
            Math.max(280, Math.min(window.innerHeight - 24, startH + dy))
          );
        }
        if (rafId === null) {
          rafId = window.requestAnimationFrame(applySize);
        }
      };

      const onUp = (): void => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          applySize();
        }
        setChatSize((prev) => ({
          ...prev,
          ...(!isMobileViewport && (edge === "right" || edge === "corner")
            ? { width: latestW }
            : {}),
          ...(edge === "top" || edge === "corner" ? { height: latestH } : {}),
        }));
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    [chatFullscreen]
  );

  useEffect(() => {
    if (!chatOpen) return;
    chatEndRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  }, [chatOpen, messages, loading, prefersReducedMotion]);

  const showBubble = useCallback(
    (symbol: string, tone: MoodBubble["tone"] = "warm", ms = 1400): void => {
      setBubble({ symbol, tone, until: performance.now() + ms });
    },
    []
  );

  const reportTelemetry = useCallback((): void => {
    publishCatTelemetry({
      state: stateRef.current,
      mood: moodRef.current,
      anim: animRef.current,
      station: stationRef.current,
    });
  }, []);

  const setAnimSafe = useCallback(
    (next: CatAnimKey): void => {
      if (animRef.current !== next) {
        animRef.current = next;
        setAnim(next);
        reportTelemetry();
      }
    },
    [reportTelemetry]
  );

  const setCompanionState = useCallback(
    (next: CatCompanionState): void => {
      if (stateRef.current !== next) {
        stateRef.current = next;
        reportTelemetry();
      }
    },
    [reportTelemetry]
  );

  const setMood = useCallback(
    (next: CatMood): void => {
      if (moodRef.current !== next) {
        moodRef.current = next;
        reportTelemetry();
      }
    },
    [reportTelemetry]
  );

  // Track viewport width & randomize initial corner station/activity on mount (zero hydration mismatch)
  useEffect(() => {
    const update = (): void => setViewportW(window.innerWidth);
    update();
    window.addEventListener("resize", update, { passive: true });

    const curSettings = settingsRef.current;
    if (curSettings.mode === "roam") {
      const enabled = CAT_STATION_ORDER.filter((id) => curSettings.enabledStations[id]);
      const pool = enabled.length > 0 ? enabled : (["bed"] as CatStationId[]);
      const startStation = pickRandom(pool);
      const st = CAT_STATIONS[startStation];
      const startX = getStationCatX(st);
      const startY = st.catBottomOffset;
      const startAnim =
        curSettings.animOverride !== "auto"
          ? curSettings.animOverride
          : st.mainActivity;
      const startMood =
        curSettings.moodOverride !== "auto" ? curSettings.moodOverride : st.mood;

      stationRef.current = startStation;
      setActiveStation(startStation);
      catXRef.current = startX;
      catYRef.current = startY;
      setCatX(startX);
      setCatY(startY);
      setMood(startMood);
      setAnimSafe(startAnim);
      nextActivityAtRef.current = performance.now() + 5000 + Math.random() * 4500;
      nextRoamAtRef.current = performance.now() + 18000 + Math.random() * 12000;
    }

    setMounted(true);

    return () => window.removeEventListener("resize", update);
  // Run once on client mount for a fresh random corner state every refresh
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chatOpen) {
      window.setTimeout(() => chatInputRef.current?.focus(), 60);
    }
  }, [chatOpen]);

  // Apply explicit mood override immediately
  useEffect(() => {
    if (settings.moodOverride !== "auto") {
      setMood(settings.moodOverride);
    }
  }, [settings.moodOverride, setMood]);

  // React to mode changes from debug menu or bottom toggle
  useEffect(() => {
    if (settings.mode === "off") {
      setBall(null);
      ballRef.current = null;
      setChatOpen(false);
      isLiftedRef.current = false;
    } else if (settings.mode === "nap") {
      setBall(null);
      ballRef.current = null;
      stationRef.current = "bed";
      setMood("sleepy");
      setCompanionState("WALK_TO_STATION");
    } else if (stateRef.current === "AT_STATION" && stationRef.current === "bed") {
      nextRoamAtRef.current = performance.now() + 4500;
    }
  }, [settings.mode, setCompanionState, setMood]);

  // Clear expired mood bubble
  useEffect(() => {
    if (!bubble) return;
    const wait = Math.max(0, bubble.until - performance.now());
    const id = window.setTimeout(() => setBubble(null), wait);
    return () => window.clearTimeout(id);
  }, [bubble]);

  // Spawn ball helper
  const spawnBall = useCallback(
    (x: number, dropHeight: number): void => {
      if (settingsRef.current.mode === "off") return;
      if (settingsRef.current.mode === "nap") setMode("roam");
      setChatOpen(false);
      isLiftedRef.current = false;

      const safeX = Math.max(88, Math.min(window.innerWidth - 36, x));
      const newBall: BallState = {
        x: safeX,
        y: dropHeight,
        vx: (Math.random() - 0.5) * 4,
        vy: 3.5,
        rot: 0,
        batsLeft: 4,
      };
      ballRef.current = newBall;
      setBall(newBall);
      setMood("playful");
      showBubble("!", "accent", 1000);
      setCompanionState("CHASE_BALL");
    },
    [setMode, setMood, showBubble, setCompanionState]
  );

  const changeStation = useCallback(
    (next: CatStationId): void => {
      stationRef.current = next;
      setActiveStation(next);
      reportTelemetry();
    },
    [reportTelemetry]
  );

  // Send cat to a specific corner station immediately (switches the displayed house!)
  const sendToStation = useCallback(
    (stationId: CatStationId): void => {
      if (settingsRef.current.mode === "off") return;
      ballRef.current = null;
      setBall(null);
      isLiftedRef.current = false;
      changeStation(stationId);
      const st = CAT_STATIONS[stationId];
      if (settingsRef.current.moodOverride === "auto") {
        setMood(st.mood);
      }
      setCompanionState("WALK_TO_STATION");
      reportTelemetry();
    },
    [changeStation, setMood, setCompanionState, reportTelemetry]
  );

  const triggerPet = useCallback((): void => {
    if (settingsRef.current.mode === "off") return;
    setMood("relaxed");
    tempAnimRef.current = { name: "washLie", until: performance.now() + 1400 };
    showBubble("♥ purr", "warm", 1400);
  }, [setMood, showBubble]);

  const triggerBelly = useCallback((): void => {
    if (settingsRef.current.mode === "off") return;
    const playful = Math.random() > 0.35;
    setMood(playful ? "playful" : "angry");
    tempAnimRef.current = {
      name: playful ? "pawRight" : "hissRight",
      until: performance.now() + 1200,
    };
    showBubble(playful ? "~ teehee" : "grr!", playful ? "accent" : "warm", 1200);
  }, [setMood, showBubble]);

  const toggleFollow = useCallback((): void => {
    if (settingsRef.current.mode === "off") return;
    if (settingsRef.current.mode === "nap") setMode("roam");
    setChatOpen(false);
    ballRef.current = null;
    setBall(null);
    const willFollow = stateRef.current !== "FOLLOW_CURSOR";
    setFollowing(willFollow);
    if (willFollow) {
      setMood("curious");
      showBubble("!", "accent", 1000);
      setCompanionState("FOLLOW_CURSOR");
    } else {
      showBubble("~", "muted", 800);
      setCompanionState("WALK_TO_STATION");
    }
  }, [setMode, setMood, showBubble, setCompanionState]);

  // Subscribe to commands dispatched from SkyDebugMenu
  useEffect(() => {
    return subscribeCatCommands((cmd) => {
      if (cmd.type === "GO_STATION") {
        setChatOpen(false);
        setFollowing(false);
        sendToStation(cmd.station);
      } else if (cmd.type === "TOSS_BALL") {
        setFollowing(false);
        spawnBall(window.innerWidth * (0.35 + Math.random() * 0.35), 140);
      } else if (cmd.type === "OPEN_CHAT") {
        setFollowing(false);
        setChatOpen(true);
        setChatPhaseSafe("waiting");
        setCompanionState("ASK_AI");
      } else if (cmd.type === "TOGGLE_FOLLOW") {
        toggleFollow();
      } else if (cmd.type === "PET") {
        triggerPet();
      } else if (cmd.type === "BELLY") {
        triggerBelly();
      } else if (cmd.type === "MUSIC_PLAY") {
        if (settingsRef.current.mode === "off") return;
        const now = performance.now();
        musicPlayingRef.current = true;
        musicDisappointedUntilRef.current = 0;
        musicDanceUntilRef.current = now + 3400;
        nextMusicDanceAtRef.current = now + 15000 + Math.random() * 9000;
        setMood("playful");
        showBubble("♪~", "accent", 1800);
      } else if (cmd.type === "MUSIC_PAUSE") {
        if (settingsRef.current.mode === "off") return;
        const now = performance.now();
        musicPlayingRef.current = false;
        musicDanceUntilRef.current = 0;
        musicDisappointedUntilRef.current = now + 2000;
        setMood("sleepy");
        showBubble("...", "muted", 1600);
      } else if (cmd.type === "FLOWER_SNITCH") {
        if (settingsRef.current.mode === "off") return;
        setMood("playful");
        tempAnimRef.current = { name: "beg", until: performance.now() + 2200 };
        showBubble("✿ !", "accent", 2200);
      }
    });
  }, [
    sendToStation,
    spawnBall,
    setChatPhaseSafe,
    setCompanionState,
    toggleFollow,
    triggerPet,
    triggerBelly,
  ]);

  // Left-click hold lift & release global listeners (carry anywhere across the screen!)
  useEffect(() => {
    if (settings.mode === "off" || prefersReducedMotion) return;

    const beginLift = (x: number, y: number): void => {
      if (isLiftedRef.current) return;
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      didLiftOnDownRef.current = true;
      setFollowing(false);
      setChatOpen(false);
      ballRef.current = null;
      setBall(null);
      isLiftedRef.current = true;
      liftStartedAtRef.current = performance.now();
      liftShakeRef.current = 0;
      lastPointerXRef.current = x;
      lastPointerYRef.current = y;
      setCompanionState("LIFTED");
      setAnimSafe("beg");
      showBubble("!", "accent", 1200);
    };

    const onPointerMove = (e: PointerEvent): void => {
      const dx = e.clientX - lastPointerXRef.current;
      const dy = e.clientY - lastPointerYRef.current;
      lastPointerXRef.current = e.clientX;
      lastPointerYRef.current = e.clientY;
      mouseXRef.current = e.clientX;
      mouseYRef.current = Math.max(
        4,
        Math.min(window.innerHeight - CAT_CELL_DRAW - 8, window.innerHeight - e.clientY - 26)
      );

      // Live petting / belly-scratch detection when brushing mouse over the cat!
      if (!isLiftedRef.current && !chatOpen) {
        const nearX = Math.abs(e.clientX - catXRef.current) < 34;
        const catTopY = window.innerHeight - catYRef.current - CAT_CELL_DRAW;
        const nearY = e.clientY >= catTopY && e.clientY <= catTopY + CAT_CELL_DRAW;
        const now = performance.now();
        if (nearX && nearY && Math.abs(dx) > 2 && now > petRubRef.current.cooldownUntil) {
          petRubRef.current.score += Math.abs(dx);
          if (petRubRef.current.score > 95) {
            petRubRef.current.score = 0;
            petRubRef.current.cooldownUntil = now + 1500;
            const isBelly = e.clientY > catTopY + CAT_CELL_DRAW * 0.55;
            if (isBelly) {
              triggerBelly();
            } else {
              triggerPet();
            }
          }
        } else if (!nearX || !nearY) {
          petRubRef.current.score = Math.max(0, petRubRef.current.score - 4);
        }
      }

      // Start lifting as soon as user drags while holding left-click
      if (pointerDownRef.current && !isLiftedRef.current) {
        const dist = Math.hypot(
          e.clientX - pointerDownRef.current.x,
          e.clientY - pointerDownRef.current.y
        );
        if (dist > 6) {
          beginLift(e.clientX, e.clientY);
        }
      }

      if (isLiftedRef.current) {
        const speed = Math.hypot(dx, dy);
        if (speed > 20) liftShakeRef.current += speed * 0.08;

        const targetX = Math.max(32, Math.min(window.innerWidth - 32, e.clientX));
        const targetY = Math.max(
          8,
          Math.min(window.innerHeight - CAT_CELL_DRAW, window.innerHeight - e.clientY - 50)
        );
        catXRef.current = targetX;
        catYRef.current = targetY;
        tiltRef.current = Math.max(-24, Math.min(24, -dx * 1.45));
        setCatX(targetX);
        setCatY(targetY);
        setTilt(tiltRef.current);
      }
    };

    const onPointerUp = (): void => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      pointerDownRef.current = null;

      if (!isLiftedRef.current) return;
      isLiftedRef.current = false;
      vyRef.current = 0;
      tiltRef.current = 0;
      setTilt(0);
      setCompanionState("FALLING");
    };

    const onDoubleClick = (e: MouseEvent): void => {
      if (settingsRef.current.mode !== "roam" || chatOpen || isParked || isLiftedRef.current) {
        return;
      }
      if (isInteractiveElement(e.target)) return;
      const dropHeight = Math.max(24, Math.min(260, window.innerHeight - e.clientY - 12));
      spawnBall(e.clientX, dropHeight);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("dblclick", onDoubleClick);
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("dblclick", onDoubleClick);
    };
  }, [settings.mode, prefersReducedMotion, chatOpen, isParked, setCompanionState, setAnimSafe, showBubble, spawnBall, triggerPet, triggerBelly]);

  // Hold left-click on cat sprite -> physically lift & carry anywhere!
  const handleCatPointerDown = (e: React.PointerEvent<HTMLButtonElement>): void => {
    if (e.button !== 0 || prefersReducedMotion) return;
    e.stopPropagation();

    didLiftOnDownRef.current = false;
    pointerDownRef.current = { x: e.clientX, y: e.clientY, at: performance.now() };
    lastPointerXRef.current = e.clientX;
    lastPointerYRef.current = e.clientY;

    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
    }
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      if (!pointerDownRef.current) return;
      didLiftOnDownRef.current = true;
      setFollowing(false);
      setChatOpen(false);
      ballRef.current = null;
      setBall(null);
      isLiftedRef.current = true;
      liftStartedAtRef.current = performance.now();
      liftShakeRef.current = 0;
      setCompanionState("LIFTED");
      setAnimSafe("beg");
      showBubble("!", "accent", 1200);
    }, 160);
  };

  // Main unified state machine + physics loop
  useEffect(() => {
    if (settings.mode === "off") return;

    const getStationPos = (id: CatStationId) => {
      const st = CAT_STATIONS[id];
      return {
        x: getStationCatX(st),
        y: st.catBottomOffset,
      };
    };

    if (prefersReducedMotion) {
      const pos = getStationPos("bed");
      catXRef.current = pos.x;
      catYRef.current = pos.y;
      setCatX(pos.x);
      setCatY(pos.y);
      setAnimSafe("sleep");
      return;
    }

    let rafId = 0;
    let last = 0;
    const stepMs = 32;

    const loop = (now: number): void => {
      if (now - last >= stepMs) {
        last = now;
        const curSettings = settingsRef.current;
        const curState = stateRef.current;

        // 1. Update ball physics
        const b = ballRef.current;
        if (b) {
          b.vy -= 0.52;
          b.y += b.vy;
          b.x += b.vx;
          b.rot += b.vx * 8;

          if (b.y <= 0) {
            b.y = 0;
            b.vy = Math.abs(b.vy) > 1.2 ? -b.vy * 0.52 : 0;
            b.vx *= 0.94;
          }
          if (b.x < 88) {
            b.x = 88;
            b.vx = Math.abs(b.vx) * 0.78;
          } else if (b.x > window.innerWidth - 20) {
            b.x = window.innerWidth - 20;
            b.vx = -Math.abs(b.vx) * 0.78;
          }

          ballRef.current = { ...b };
          setBall(ballRef.current);
        }

        if (pawCooldownRef.current > 0) pawCooldownRef.current -= stepMs;

        // 2. Active right-click lift state (highest priority!)
        if (curState === "LIFTED") {
          const heldMs = now - liftStartedAtRef.current;
          const activeMood: CatMood =
            curSettings.moodOverride !== "auto"
              ? curSettings.moodOverride
              : liftShakeRef.current > 36 || heldMs > 4200
                ? "angry"
                : heldMs > 2200
                  ? moodRef.current
                  : "curious";

          if (curSettings.moodOverride === "auto") {
            setMood(activeMood);
          }

          // Smoothly decay pendulum tilt back toward 0 when mouse pauses
          if (Math.abs(tiltRef.current) > 0.2) {
            tiltRef.current *= 0.86;
            setTilt(tiltRef.current);
          }

          if (curSettings.animOverride !== "auto") {
            setAnimSafe(curSettings.animOverride);
          } else if (activeMood === "angry") {
            setAnimSafe(tiltRef.current >= 0 ? "hissRight" : "hissLeft");
            if (Math.random() < 0.03) showBubble("grr", "warm", 900);
          } else if (activeMood === "playful") {
            setAnimSafe(tiltRef.current >= 0 ? "pawRight" : "pawLeft");
            if (Math.random() < 0.025) showBubble("!", "accent", 900);
          } else if (activeMood === "sleepy") {
            setAnimSafe("yawn");
            if (Math.random() < 0.02) showBubble("zZ", "muted", 1100);
          } else if (activeMood === "relaxed") {
            setAnimSafe("idle");
            if (Math.random() < 0.02) showBubble("♥", "warm", 1000);
          } else {
            setAnimSafe("beg");
          }

          rafId = window.requestAnimationFrame(loop);
          return;
        }

        // 3. Falling with gravity & gentle bounce after releasing right-click
        if (curState === "FALLING") {
          vyRef.current -= 1.15;
          catYRef.current += vyRef.current;

          if (catYRef.current <= 4) {
            catYRef.current = 4;
            if (Math.abs(vyRef.current) > 6) {
              vyRef.current = -vyRef.current * 0.34;
            } else {
              vyRef.current = 0;
              if (moodRef.current === "angry") {
                tempAnimRef.current = { name: "hissRight", until: now + 950 };
                showBubble("grr", "warm", 1100);
              } else {
                tempAnimRef.current = { name: "meow", until: now + 650 };
                showBubble("♥", "warm", 950);
              }
              setCompanionState("WALK_TO_STATION");
              nextRoamAtRef.current = now + 18000;
            }
          }
          setCatY(catYRef.current);
          setAnimSafe("beg");
          rafId = window.requestAnimationFrame(loop);
          return;
        }

        // 4. Temporary reaction override (meow / paw swipe / hiss)
        if (tempAnimRef.current) {
          if (now < tempAnimRef.current.until) {
            setAnimSafe(tempAnimRef.current.name);
            rafId = window.requestAnimationFrame(loop);
            return;
          }
          tempAnimRef.current = null;
        }

        // 4b. Instant music dance (custom hip-shimmy + hands-up pixel sprite) or pause disappointment (sad -> meow)
        if (now < musicDanceUntilRef.current) {
          setAnimSafe("dance");
          rafId = window.requestAnimationFrame(loop);
          return;
        }

        if (now < musicDisappointedUntilRef.current) {
          const remaining = musicDisappointedUntilRef.current - now;
          setAnimSafe(remaining > 750 ? "sad" : "meow");
          rafId = window.requestAnimationFrame(loop);
          return;
        }

        // Occasional spontaneous dance while music continues playing
        if (
          musicPlayingRef.current &&
          curSettings.mode !== "nap" &&
          curState === "AT_STATION" &&
          curSettings.animOverride === "auto" &&
          now > nextMusicDanceAtRef.current
        ) {
          musicDanceUntilRef.current = now + 2600;
          nextMusicDanceAtRef.current = now + 16000 + Math.random() * 10000;
          showBubble("♪", "accent", 1200);
          rafId = window.requestAnimationFrame(loop);
          return;
        }

        // 5. Explicit animation override from Debug Menu
        if (curSettings.animOverride !== "auto" && curState !== "CHASE_BALL") {
          setAnimSafe(curSettings.animOverride);
          rafId = window.requestAnimationFrame(loop);
          return;
        }

        // 6. Ball chase minigame
        if (curState === "CHASE_BALL" && b) {
          const dx = b.x - catXRef.current;
          const absDx = Math.abs(dx);
          catYRef.current += (4 - catYRef.current) * 0.2;
          setCatY(catYRef.current);

          if (absDx < 28 && b.y < 36 && pawCooldownRef.current <= 0) {
            const dir = dx >= 0 ? 1 : -1;
            tempAnimRef.current = {
              name: dir >= 0 ? "pawRight" : "pawLeft",
              until: now + 420,
            };
            pawCooldownRef.current = 550;
            b.batsLeft -= 1;

            if (b.batsLeft <= 0) {
              ballRef.current = null;
              setBall(null);
              showBubble("♥", "warm", 1100);
              nextRoamAtRef.current = now + 18000;
              setCompanionState("WALK_TO_STATION");
            } else {
              const kickDir =
                b.x > window.innerWidth * 0.72
                  ? -1
                  : b.x < window.innerWidth * 0.28
                    ? 1
                    : dir;
              b.vx = kickDir * (5.2 + Math.random() * 3.2);
              b.vy = 4.2 + Math.random() * 2;
              ballRef.current = { ...b };
              setBall(ballRef.current);
            }
          } else if (absDx > 16) {
            catXRef.current += Math.sign(dx) * Math.min(4.6, absDx);
            setCatX(catXRef.current);
            setAnimSafe(dx >= 0 ? "walkRight" : "walkLeft");
          }
          rafId = window.requestAnimationFrame(loop);
          return;
        }

        // 6b. Follow mouse cursor freely in 8 directions with distance-matched walk/jog/run speed!
        if (curState === "FOLLOW_CURSOR") {
          const targetX = Math.max(40, Math.min(window.innerWidth - 40, mouseXRef.current - 28));
          const targetY = Math.max(
            4,
            Math.min(window.innerHeight - CAT_CELL_DRAW - 8, mouseYRef.current)
          );
          const dx = targetX - catXRef.current;
          const dy = targetY - catYRef.current;
          const dist = Math.hypot(dx, dy);

          if (dist > 16) {
            const isRun = dist > 260;
            const isJog = !isRun && dist > 110;
            const maxStep = isRun ? 10.5 : isJog ? 6.2 : 3.4;
            const targetRate = isRun ? 1.95 : isJog ? 1.45 : 1.0;

            const step = Math.min(maxStep, dist);
            catXRef.current += (dx / dist) * step;
            catYRef.current += (dy / dist) * step;
            setCatX(catXRef.current);
            setCatY(catYRef.current);
            setAnimSafe(pickDirectionalWalkAnim(dx, dy));

            if (animSpeedRef.current !== targetRate) {
              animSpeedRef.current = targetRate;
              setAnimSpeed(targetRate);
            }
          } else {
            if (animSpeedRef.current !== 1) {
              animSpeedRef.current = 1;
              setAnimSpeed(1);
            }
            setAnimSafe(now % 7000 > 5500 ? "beg" : "idle");
          }
          rafId = window.requestAnimationFrame(loop);
          return;
        }

        if (animSpeedRef.current !== 1) {
          animSpeedRef.current = 1;
          setAnimSpeed(1);
        }

        // 7. Walk to target station
        if (curState === "WALK_TO_STATION") {
          const targetId = curSettings.enabledStations[stationRef.current]
            ? stationRef.current
            : "bed";
          const target = getStationPos(targetId);
          const dx = target.x - catXRef.current;

          // Return toward ground height while walking horizontally
          if (Math.abs(dx) > 6) {
            catXRef.current += Math.sign(dx) * Math.min(3.4, Math.abs(dx));
            catYRef.current += (4 - catYRef.current) * 0.2;
            setCatX(catXRef.current);
            setCatY(catYRef.current);
            setAnimSafe(dx >= 0 ? "walkRight" : "walkLeft");
          } else {
            catXRef.current = target.x;
            catYRef.current = target.y;
            setCatX(target.x);
            setCatY(target.y);
            stationRef.current = targetId;

            if (chatOpen) {
              setCompanionState("ASK_AI");
              setAnimSafe("idle");
            } else {
              const st = CAT_STATIONS[targetId];
              if (curSettings.moodOverride === "auto") setMood(st.mood);
              setAnimSafe(
                curSettings.mode === "nap" ? "sleep" : st.mainActivity
              );
              nextActivityAtRef.current = now + 4500 + Math.random() * 4000;
              nextRoamAtRef.current = now + 11000 + Math.random() * 9000;
              setCompanionState("AT_STATION");
            }
          }
          rafId = window.requestAnimationFrame(loop);
          return;
        }

        // 8. Resting / expressive states while AI chat is open (keeps the current spot!)
        if (curState === "ASK_AI") {
          const activeId = curSettings.enabledStations[stationRef.current]
            ? stationRef.current
            : "bed";
          const spot = getStationPos(activeId);
          catXRef.current = spot.x;
          catYRef.current = spot.y;
          setCatX(spot.x);
          setCatY(spot.y);
          const phase = chatPhaseRef.current;
          if (phase === "observing") {
            setAnimSafe("beg");
          } else if (phase === "thinking") {
            setAnimSafe(now % 4000 > 2000 ? "yawn" : "wash");
          } else if (phase === "answering") {
            setAnimSafe("meow");
          } else if (phase === "excited") {
            setAnimSafe(now % 1600 > 800 ? "pawRight" : "beg");
          } else {
            setAnimSafe("idle");
          }
          rafId = window.requestAnimationFrame(loop);
          return;
        }

        // AT_STATION — cycle rich idle activities & occasionally wander between enabled houses
        const stId = curSettings.enabledStations[stationRef.current]
          ? stationRef.current
          : "bed";
        const stPos = getStationPos(stId);
        catXRef.current = stPos.x;
        catYRef.current = stPos.y;
        setCatX(stPos.x);
        setCatY(stPos.y);

        if (curSettings.mode === "nap") {
          if (stId !== "bed") {
            changeStation("bed");
            setCompanionState("WALK_TO_STATION");
          } else {
            setAnimSafe(now % 22000 > 19000 ? "yawn" : "sleep");
          }
        } else {
          // Play main activity (~65%) with occasional natural cycle-breaking sub-activities (~35%)
          // Spots stay fixed until page refresh or an explicit Debug Menu change.
          if (now >= nextActivityAtRef.current) {
            const nextAnim = pickStationActivity(CAT_STATIONS[stId], animRef.current);
            setAnimSafe(nextAnim);
            const isSub = nextAnim !== CAT_STATIONS[stId].mainActivity;
            nextActivityAtRef.current = now + (isSub ? 3200 + Math.random() * 2000 : 6500 + Math.random() * 5000);
          }
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    settings.mode,
    prefersReducedMotion,
    isParked,
    chatOpen,
    changeStation,
    setAnimSafe,
    setCompanionState,
    setMood,
    showBubble,
  ]);

  // Sprite frame ticker (scales dynamically with walk / jog / run speed)
  useEffect(() => {
    const spec = CAT_ANIMS[anim];
    if (spec.frames <= 1 || prefersReducedMotion) {
      setFrame(0);
      return;
    }
    const ms = Math.max(45, Math.round(1000 / (spec.fps * animSpeed)));
    const interval = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % spec.frames);
    }, ms);
    return () => window.clearInterval(interval);
  }, [anim, animSpeed, prefersReducedMotion]);

  const cycleMode = (): void => {
    const order = ["roam", "nap", "off"] as const;
    const next = order[(order.indexOf(settings.mode) + 1) % order.length];
    setMode(next);
  };

  // Quick left-click on bed or cat -> open/close AI Q&A popover (ignored right after dragging/lifting!)
  const handleBedClick = (e: React.MouseEvent): void => {
    e.stopPropagation();
    if (didLiftOnDownRef.current) {
      didLiftOnDownRef.current = false;
      return;
    }
    ballRef.current = null;
    setBall(null);
    const willOpen = !chatOpen;
    setChatOpen(willOpen);
    tempAnimRef.current = { name: "meow", until: performance.now() + 650 };
    setAnimSafe("meow");
    if (willOpen) {
      setChatPhaseSafe("waiting");
      setCompanionState("ASK_AI");
    } else {
      setChatPhaseSafe("waiting");
      setCompanionState("WALK_TO_STATION");
    }
  };

  // Quick left-click on the cat:
  // - In FOLLOW_CURSOR mode: pets / plays / belly-scratches her (never opens AI chat!)
  // - Otherwise: opens/closes the AI chat popover right where she is
  const handleCatClick = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation();
    if (didLiftOnDownRef.current) {
      didLiftOnDownRef.current = false;
      return;
    }
    if (stateRef.current === "FOLLOW_CURSOR") {
      const rect = e.currentTarget.getBoundingClientRect();
      const isBelly = e.clientY > rect.top + rect.height * 0.55;
      if (isBelly) {
        triggerBelly();
      } else {
        triggerPet();
      }
      return;
    }
    handleBedClick(e);
  };

  // Clicking the corner spot ALWAYS stops follow mode, walks her back, and opens AI chat
  const handleStationClick = (_id: CatStationId, e: React.MouseEvent): void => {
    e.stopPropagation();
    if (stateRef.current === "FOLLOW_CURSOR" || following) {
      setFollowing(false);
      ballRef.current = null;
      setBall(null);
      setChatOpen(true);
      setChatPhaseSafe("waiting");
      setCompanionState("WALK_TO_STATION");
      showBubble("!", "accent", 900);
      return;
    }
    handleBedClick(e);
  };

  const askQuestion = async (question: string): Promise<void> => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);
    setChatPhaseSafe("thinking");
    showBubble("...", "muted", 2400);

    try {
      const res = await fetch("/api/cat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = (await res.json()) as { reply?: string };
      setMessages((prev) => [
        ...prev,
        { role: "cat", text: data.reply ?? "Meow — couldn't reach my brain right now." },
      ]);

      const isExcited = /modaresy|studysync|project|hackathon|award|hi|hello|hey|!/i.test(
        trimmed
      );
      setChatPhaseSafe("answering");
      showBubble("!", "accent", 1200);
      window.setTimeout(() => {
        if (isExcited) {
          setChatPhaseSafe("excited");
          showBubble("♥", "warm", 1600);
          window.setTimeout(() => setChatPhaseSafe("waiting"), 2200);
        } else {
          setChatPhaseSafe("waiting");
        }
      }, 1500);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "cat", text: "Meow — connection hiccup. Try again in a moment." },
      ]);
      setChatPhaseSafe("waiting");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    await askQuestion(input);
  };

  const spec = CAT_ANIMS[anim];
  const bgPosX = -(frame % spec.frames) * CAT_CELL_DRAW;
  const bgPosY = -spec.row * CAT_CELL_DRAW;
  const shadowScale = Math.max(0.35, 1 - catY / 420);
  const shadowOpacity = Math.max(0.08, 0.28 * shadowScale);

  return (
    <>
      {/* Full-viewport overlay so lifted cat can move anywhere (waits until mounted so bed never flashes first!) */}
      {mounted && settings.mode !== "off" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        >
          {/* Single cozy corner house/station — swaps randomly at the same corner! */}
          {(() => {
            const stationId = settings.enabledStations[activeStation] ? activeStation : "bed";
            const st = CAT_STATIONS[stationId];
            const centerX = getStationCenterX(st, viewportW);
            const left = Math.round(centerX - st.width / 2);

            return (
              <button
                key={stationId}
                type="button"
                onClick={(e) => handleStationClick(stationId, e)}
                aria-label={t(`cat.stations.${stationId}`)}
                title={t(`cat.stations.${stationId}`)}
                className="pixel-art pointer-events-auto absolute cursor-pointer border-0 bg-transparent p-0 transition-transform hover:scale-105 focus-visible:outline-accent"
                style={{
                  left: `${left}px`,
                  bottom: `${st.bottom}px`,
                  width: `${st.width}px`,
                  height: `${st.height}px`,
                }}
              >
                <img
                  src={st.src}
                  alt=""
                  width={st.natWidth}
                  height={st.natHeight}
                  draggable={false}
                  className="pixel-art h-full w-full select-none object-contain"
                />
              </button>
            );
          })()}

          {/* Dynamic ground shadow beneath the cat (shrinks as you lift her higher!) */}
          <div
            className="absolute rounded-full bg-scrim"
            style={{
              left: `${Math.round(catX - 20)}px`,
              bottom: "10px",
              width: "40px",
              height: "8px",
              opacity: shadowOpacity,
              transform: `scaleX(${shadowScale.toFixed(2)})`,
              filter: "blur(3px)",
            }}
          />

          {/* Real pixel-art ball sprite */}
          {ball && (
            <img
              src="/cat/ball.png"
              alt=""
              width={22}
              height={20}
              draggable={false}
              className="pixel-art absolute select-none"
              style={{
                left: `${Math.round(ball.x - 10)}px`,
                bottom: `${Math.round(12 + ball.y)}px`,
                width: "20px",
                height: "18px",
                transform: `rotate(${Math.round(ball.rot)}deg)`,
              }}
            />
          )}

          {/* Tiny mood reaction bubble right above the cat */}
          {bubble && (
            <div
              className={cn(
                "absolute -translate-x-1/2 rounded-full border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[10px] font-medium shadow-sm",
                bubble.tone === "accent"
                  ? "text-accent"
                  : bubble.tone === "warm"
                    ? "text-warm"
                    : "text-muted-foreground"
              )}
              style={{
                left: `${Math.round(catX)}px`,
                bottom: `${Math.round(catY + 62)}px`,
              }}
            >
              {bubble.symbol}
            </div>
          )}

          {/* Clickable & left-click-hold-liftable pixel cat sprite */}
          <button
            type="button"
            onClick={handleCatClick}
            onPointerDown={handleCatPointerDown}
            onContextMenu={(e) => e.preventDefault()}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setCatHoverZone(
                e.clientY > rect.top + rect.height * 0.55 ? "belly" : "pet"
              );
            }}
            onPointerLeave={() => setCatHoverZone("none")}
            aria-label={t("cat.spriteLabel")}
            title={t("cat.liftHint")}
            className={cn(
              "pixel-art pointer-events-auto absolute select-none border-0 bg-transparent p-0 focus-visible:outline-accent",
              stateRef.current === "LIFTED"
                ? "cursor-cat-lift"
                : catHoverZone === "belly"
                  ? "cursor-cat-belly"
                  : "cursor-cat-pet"
            )}
            style={{
              left: `${Math.round(catX - CAT_CELL_DRAW / 2)}px`,
              bottom: `${Math.round(catY)}px`,
              width: `${CAT_CELL_DRAW}px`,
              height: `${CAT_CELL_DRAW}px`,
              touchAction: "none",
              WebkitTouchCallout: "none",
              ...(anim === "dance"
                ? {}
                : {
                    backgroundImage: "url(/cat/sprite.png)",
                    backgroundSize: `${CAT_SHEET_DRAW_W}px ${CAT_SHEET_DRAW_H}px`,
                    backgroundPosition: `${bgPosX}px ${bgPosY}px`,
                    backgroundRepeat: "no-repeat",
                  }),
              transform: `rotate(${(
                tilt +
                (chatOpen && chatPhase === "observing"
                  ? frame % 2 === 0
                    ? -4
                    : 4
                  : 0)
              ).toFixed(1)}deg)${
                chatOpen && (chatPhase === "answering" || chatPhase === "excited")
                  ? ` translateY(${frame % 2 === 0 ? "-3px" : "0px"})`
                  : ""
              }`,
              transformOrigin: "50% 20%",
            }}
          >
            {anim === "dance" && (
              <>
                {/* Upper half (head + raised paws from sprite.png row 52) */}
                <span
                  aria-hidden="true"
                  className="pixel-art pointer-events-none absolute inset-0 block"
                  style={{
                    backgroundImage: "url(/cat/sprite.png)",
                    backgroundSize: `${CAT_SHEET_DRAW_W}px ${CAT_SHEET_DRAW_H}px`,
                    backgroundPosition: `${bgPosX}px ${bgPosY}px`,
                    backgroundRepeat: "no-repeat",
                    clipPath: "inset(0 0 42% 0)",
                  }}
                />
                {/* Lower half (hips + hind legs + tail shimmying left/right) */}
                <span
                  aria-hidden="true"
                  className="pixel-art pointer-events-none absolute inset-0 block"
                  style={{
                    backgroundImage: "url(/cat/sprite.png)",
                    backgroundSize: `${CAT_SHEET_DRAW_W}px ${CAT_SHEET_DRAW_H}px`,
                    backgroundPosition: `${bgPosX}px ${bgPosY}px`,
                    backgroundRepeat: "no-repeat",
                    clipPath: "inset(58% 0 0 0)",
                    transform: prefersReducedMotion
                      ? undefined
                      : `translateX(${[-2, 0, 2, 0][frame % 4]}px)`,
                  }}
                />
              </>
            )}
          </button>
        </div>
      )}

      {/* Redesigned Ask the Kitty Dialog: Resizable, Fullscreen-capable, Mobile bottom sheet / Desktop anchored card */}
      {chatOpen && (
        <div
          className={cn(
            "fixed z-50",
            chatFullscreen
              ? "inset-0 flex items-center justify-center bg-scrim/60 p-0 backdrop-blur-sm sm:p-5"
              : "inset-0 flex items-end justify-center bg-scrim/55 backdrop-blur-[2px] sm:pointer-events-none sm:inset-auto sm:bottom-24 sm:left-4 sm:block sm:bg-transparent sm:backdrop-blur-none sm:rtl:left-auto sm:rtl:right-4"
          )}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setChatOpen(false);
              setCompanionState(settings.mode === "roam" ? "AT_STATION" : "WALK_TO_STATION");
            }
          }}
        >
          <div
            ref={chatDialogRef}
            role="dialog"
            aria-label={t("cat.title")}
            style={
              chatFullscreen
                ? undefined
                : {
                    width: chatSize.width ? `${chatSize.width}px` : undefined,
                    height: chatSize.height ? `${chatSize.height}px` : undefined,
                  }
            }
            className={cn(
              "pointer-events-auto relative flex flex-col overflow-hidden border border-border bg-surface-elevated/95 text-foreground shadow-xl backdrop-blur-md",
              chatFullscreen
                ? "h-full w-full rounded-none sm:max-h-[820px] sm:max-w-3xl sm:rounded-2xl"
                : "max-h-[90dvh] w-full max-w-md rounded-t-2xl border-b-0 pb-[env(safe-area-inset-bottom)] sm:h-[440px] sm:w-[360px] sm:max-w-[calc(100vw-2rem)] sm:rounded-xl sm:border-b sm:pb-0"
            )}
          >
            {/* Top-edge resize handle (custom pixel cursor, drag/swipe up-down) */}
            {!chatFullscreen && (
              <div
                onPointerDown={(e) => startChatResize("top", e)}
                className="cursor-resize-ns flex touch-none items-center justify-center bg-nav/80 py-1.5"
                aria-hidden="true"
              >
                <span className="h-1 w-10 rounded-full bg-border transition-colors hover:bg-muted-foreground" />
              </div>
            )}

            {/* Desktop right-edge & top-right corner resize handles (custom pixel cursors) */}
            {!chatFullscreen && (
              <>
                <div
                  onPointerDown={(e) => startChatResize("right", e)}
                  aria-hidden="true"
                  className="cursor-resize-ew absolute inset-y-3 right-0 z-20 hidden w-2 touch-none sm:block rtl:left-0 rtl:right-auto"
                />
                <div
                  onPointerDown={(e) => startChatResize("corner", e)}
                  aria-hidden="true"
                  className="cursor-resize-nesw group/corner absolute right-0 top-0 z-30 hidden h-4 w-4 touch-none items-start justify-end p-1 sm:flex rtl:left-0 rtl:right-auto rtl:cursor-resize-nwse"
                >
                  <span className="h-1.5 w-1.5 rounded-tr-[2px] border-r border-t border-muted-foreground/45 transition-colors group-hover/corner:border-accent" />
                </div>
              </>
            )}

            {/* Clean Editorial Header with inline Follow & Ball controls */}
            <div className="flex items-center justify-between gap-2 border-b border-border bg-nav/80 px-3.5 py-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface">
                  <span
                    aria-hidden="true"
                    className="pixel-art block h-8 w-8 scale-125"
                    style={{
                      backgroundImage: "url(/cat/sprite.png)",
                      backgroundSize: `${CAT_SHEET_DRAW_W / 2}px ${CAT_SHEET_DRAW_H / 2}px`,
                      backgroundPosition: "0px 0px",
                      backgroundRepeat: "no-repeat",
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-serif text-sm font-medium leading-tight text-foreground">
                    {t("cat.title")}
                  </p>
                  <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        chatPhase === "excited"
                          ? "bg-warm"
                          : chatPhase === "answering" || chatPhase === "thinking"
                            ? "bg-accent"
                            : "bg-muted-foreground/60",
                        chatPhase === "thinking" && !prefersReducedMotion && "animate-pulse"
                      )}
                    />
                    <span>{t(`cat.phases.${chatPhase}`)}</span>
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={toggleFollow}
                  aria-pressed={following}
                  aria-label={following ? t("cat.stopFollow") : t("cat.followMe")}
                  title={following ? t("cat.stopFollow") : t("cat.followMe")}
                  className={cn(
                    "inline-flex h-7 items-center gap-1 rounded-md border px-2 font-mono text-[10px] transition-colors",
                    following
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-transparent text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
                  )}
                >
                  <MousePointer2 className="h-3 w-3" strokeWidth={1.85} aria-hidden="true" />
                  <span className="hidden min-[380px]:inline">
                    {following ? t("cat.stopFollow") : t("cat.followMe")}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => spawnBall(window.innerWidth * 0.48, 130)}
                  aria-label={t("cat.tossBall")}
                  title={t("cat.tossBall")}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-accent"
                >
                  <CircleDot className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
                </button>

                <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-border" />

                <button
                  type="button"
                  onClick={() => setChatFullscreen((v) => !v)}
                  aria-label={chatFullscreen ? t("cat.restoreChat") : t("cat.expandChat")}
                  title={chatFullscreen ? t("cat.restoreChat") : t("cat.expandChat")}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  {chatFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChatOpen(false);
                    setChatFullscreen(false);
                    setCompanionState(settings.mode === "roam" ? "AT_STATION" : "WALK_TO_STATION");
                  }}
                  aria-label={t("cat.closeChat")}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Dot-grid Message Stream */}
            <div className="relative flex-1 overflow-y-auto bg-surface/70 p-3.5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-35"
                style={{
                  backgroundImage: "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
                  backgroundSize: "16px 16px",
                }}
              />
              <div className="relative space-y-2.5 text-[12.5px] leading-relaxed">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "w-fit max-w-[85%] rounded-xl px-3 py-2 shadow-sm",
                      msg.role === "user"
                        ? "ml-auto rounded-tr-sm bg-accent text-accent-foreground rtl:ml-0 rtl:mr-auto rtl:rounded-tl-sm rtl:rounded-tr-xl"
                        : "rounded-tl-sm border border-border bg-surface-elevated/95 text-foreground/90 rtl:rounded-tl-xl rtl:rounded-tr-sm"
                    )}
                  >
                    {msg.text}
                  </div>
                ))}
                {loading && (
                  <div className="inline-flex items-center gap-2 rounded-xl rounded-tl-sm border border-border bg-surface-elevated/95 px-3 py-2 font-mono text-[11px] text-muted-foreground shadow-sm">
                    <span className="flex gap-1" aria-hidden="true">
                      <span className={cn("h-1.5 w-1.5 rounded-full bg-accent", !prefersReducedMotion && "animate-pulse")} />
                      <span className={cn("h-1.5 w-1.5 rounded-full bg-accent/70", !prefersReducedMotion && "animate-pulse")} style={{ animationDelay: "150ms" }} />
                      <span className={cn("h-1.5 w-1.5 rounded-full bg-warm/80", !prefersReducedMotion && "animate-pulse")} style={{ animationDelay: "300ms" }} />
                    </span>
                    <span>{t("cat.thinking")}</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </div>

            {/* Single-row scrollable quick prompt chips */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-border/70 bg-surface-elevated/90 px-3 py-2">
              {QUICK_PROMPT_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => askQuestion(t(key))}
                  className="shrink-0 rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[10px] text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
                >
                  {t(key)}
                </button>
              ))}
            </div>

            {/* Composer */}
            <form onSubmit={handleSubmit} className="border-t border-border bg-surface-elevated p-2.5">
              <div className="flex items-center gap-1.5 rounded-xl border border-border bg-surface px-2.5 py-1 transition-colors focus-within:border-accent">
                <input
                  ref={chatInputRef}
                  type="text"
                  value={input}
                  onChange={(e) => {
                    const val = e.target.value;
                    setInput(val);
                    if (!loading) {
                      if (typingTimerRef.current !== null) {
                        window.clearTimeout(typingTimerRef.current);
                        typingTimerRef.current = null;
                      }
                      if (val.trim()) {
                        setChatPhaseSafe("observing");
                        typingTimerRef.current = window.setTimeout(() => {
                          if (chatPhaseRef.current === "observing") {
                            setChatPhaseSafe("waiting");
                          }
                        }, 1600);
                      } else if (chatPhaseRef.current === "observing") {
                        setChatPhaseSafe("waiting");
                      }
                    }
                  }}
                  placeholder={t("cat.placeholder")}
                  className="min-w-0 flex-1 bg-transparent py-1 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label={t("cat.send")}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-foreground text-background transition-opacity hover:opacity-90 disabled:opacity-35"
                >
                  <Send className="h-3.5 w-3.5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </>
  );
}
