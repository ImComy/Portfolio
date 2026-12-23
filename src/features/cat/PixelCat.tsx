"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Cat, Send, X } from "lucide-react";
import { type CatMode } from "@/types/companion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useScrollPark } from "@/hooks/useScrollPark";
import { cn } from "@/lib/cn";

const STORAGE_KEY = "imcomy-cat-mode";
const MODES: CatMode[] = ["nap", "roam", "off"];

/** Home anchor (corner bed) position relative to bottom-left of viewport */
const BED_LEFT = 16;
const BED_BOTTOM = 10;
const BED_WIDTH = 72;
const HOME_CAT_X = BED_LEFT + BED_WIDTH / 2;

/** Sprite sheet: /cat/sprite.png (9 cols x 9 rows of 32x32 cells, rendered 2x -> 64x64) */
const CELL_DRAW = 64;
const SHEET_DRAW = CELL_DRAW * 9;

type CompanionState =
  | "SLEEP"
  | "FOLLOW_CURSOR"
  | "CHASE_BALL"
  | "RETURN_HOME"
  | "ASK_AI";

type CatAnim =
  | "idle"
  | "walkRight"
  | "walkLeft"
  | "sleep"
  | "meow"
  | "wash"
  | "pawLeft"
  | "pawRight"
  | "happy";

const ANIMS: Record<CatAnim, { row: number; frames: number; fps: number }> = {
  idle: { row: 0, frames: 1, fps: 1 },
  walkRight: { row: 1, frames: 8, fps: 10 },
  walkLeft: { row: 2, frames: 8, fps: 10 },
  sleep: { row: 3, frames: 2, fps: 2 },
  meow: { row: 4, frames: 3, fps: 6 },
  wash: { row: 5, frames: 9, fps: 6 },
  pawLeft: { row: 6, frames: 7, fps: 11 },
  pawRight: { row: 7, frames: 7, fps: 11 },
  happy: { row: 8, frames: 4, fps: 6 },
};

const QUICK_PROMPTS = [
  "What is Modaresy?",
  "What's your stack?",
  "Tell me about StudySync",
  "How to contact Ahmed?",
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

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, input, textarea, select, pre, code, [role="button"], [role="dialog"], [role="tab"], [data-cat-ignore], header, footer, aside'
    )
  );
}

/**
 * Unified 5-state desktop companion combining:
 * - Home Anchor (corner pixel-art bed from CatPackFree)
 * - Roam + double-click / button ball chase minigame (real pixel ball sprite)
 * - Click-the-bed AI Q&A popover wired to rate-limited `/api/cat`
 */
export function PixelCat(): React.ReactElement {
  const [mode, setMode] = useState<CatMode>("nap");
  const [state, setState] = useState<CompanionState>("SLEEP");
  const [chatOpen, setChatOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "cat",
      text: "Meow. Ask me about Ahmed's projects, stack, experience, or how to reach him.",
    },
  ]);

  const [catX, setCatX] = useState<number>(HOME_CAT_X);
  const [anim, setAnim] = useState<CatAnim>("sleep");
  const [frame, setFrame] = useState<number>(0);
  const [ball, setBall] = useState<BallState | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const isParked = useScrollPark(950);

  const stateRef = useRef<CompanionState>("SLEEP");
  const mouseXRef = useRef<number>(HOME_CAT_X);
  const catXRef = useRef<number>(HOME_CAT_X);
  const ballRef = useRef<BallState | null>(null);
  const idleTicksRef = useRef<number>(0);
  const pawCooldownRef = useRef<number>(0);
  const tempAnimRef = useRef<{ name: CatAnim; until: number } | null>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  const setCompanionState = useCallback((next: CompanionState): void => {
    stateRef.current = next;
    setState(next);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as CatMode | null;
      if (saved && MODES.includes(saved)) {
        setMode(saved);
        if (saved === "roam") {
          setCompanionState("FOLLOW_CURSOR");
        }
      }
    } catch {
      // Ignore
    }
  }, [setCompanionState]);

  useEffect(() => {
    if (chatOpen) {
      window.setTimeout(() => chatInputRef.current?.focus(), 60);
    }
  }, [chatOpen]);

  // Spawn a ball at (x, dropHeight) and transition cleanly into CHASE_BALL
  const spawnBall = useCallback(
    (x: number, dropHeight: number): void => {
      if (mode === "off") return;
      if (mode === "nap") {
        setMode("roam");
        try {
          localStorage.setItem(STORAGE_KEY, "roam");
        } catch {
          // Ignore
        }
      }
      // One active interaction at a time: tossing a ball closes ASK_AI
      setChatOpen(false);
      const safeX = Math.max(96, Math.min(window.innerWidth - 28, x));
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
      idleTicksRef.current = 0;
      setCompanionState("CHASE_BALL");
    },
    [mode, setCompanionState]
  );

  // Listen for mouse tracking & double-click empty space to toss ball
  useEffect(() => {
    if (mode !== "roam" || prefersReducedMotion) return;

    const onMouseMove = (e: MouseEvent): void => {
      mouseXRef.current = e.clientX;
    };

    const onDoubleClick = (e: MouseEvent): void => {
      if (chatOpen || isParked) return;
      if (isInteractiveElement(e.target)) return;
      const dropHeight = Math.max(24, Math.min(240, window.innerHeight - e.clientY - 12));
      spawnBall(e.clientX, dropHeight);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("dblclick", onDoubleClick);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("dblclick", onDoubleClick);
    };
  }, [mode, prefersReducedMotion, chatOpen, isParked, spawnBall]);

  // Main 5-state loop (pauses cleanly when off, sleeping, or reduced-motion)
  useEffect(() => {
    if (mode === "off") return;

    if (prefersReducedMotion) {
      setCatX(HOME_CAT_X);
      catXRef.current = HOME_CAT_X;
      setAnim("sleep");
      return;
    }

    if (isParked && stateRef.current === "FOLLOW_CURSOR") {
      setCompanionState("RETURN_HOME");
    }

    let rafId = 0;
    let last = 0;
    const stepMs = 32;

    const loop = (now: number): void => {
      if (now - last >= stepMs) {
        last = now;
        const maxW = window.innerWidth - 48;
        const curState = stateRef.current;

        // 1. Update ball physics when present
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
          if (b.x < 96) {
            b.x = 96;
            b.vx = Math.abs(b.vx) * 0.78;
          } else if (b.x > window.innerWidth - 20) {
            b.x = window.innerWidth - 20;
            b.vx = -Math.abs(b.vx) * 0.78;
          }

          ballRef.current = { ...b };
          setBall(ballRef.current);
        }

        // 2. Temporary animation override (meow / paw attack / happy)
        if (tempAnimRef.current) {
          if (now < tempAnimRef.current.until) {
            setAnim(tempAnimRef.current.name);
            rafId = window.requestAnimationFrame(loop);
            return;
          }
          tempAnimRef.current = null;
        }

        if (pawCooldownRef.current > 0) pawCooldownRef.current -= stepMs;

        // 3. State machine transitions
        if (curState === "SLEEP" || curState === "ASK_AI") {
          const dxHome = HOME_CAT_X - catXRef.current;
          if (Math.abs(dxHome) > 2) {
            catXRef.current += Math.sign(dxHome) * Math.min(3.5, Math.abs(dxHome));
            setCatX(catXRef.current);
            setAnim(dxHome >= 0 ? "walkRight" : "walkLeft");
          } else {
            setAnim(curState === "ASK_AI" ? "idle" : "sleep");
          }
        } else if (curState === "RETURN_HOME") {
          const dxHome = HOME_CAT_X - catXRef.current;
          if (Math.abs(dxHome) > 6) {
            catXRef.current += Math.sign(dxHome) * Math.min(4.4, Math.abs(dxHome));
            setCatX(catXRef.current);
            setAnim(dxHome >= 0 ? "walkRight" : "walkLeft");
          } else {
            catXRef.current = HOME_CAT_X;
            setCatX(HOME_CAT_X);
            setCompanionState(chatOpen ? "ASK_AI" : "SLEEP");
          }
        } else if (curState === "CHASE_BALL" && b) {
          const dx = b.x - catXRef.current;
          const absDx = Math.abs(dx);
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
              tempAnimRef.current = { name: "happy", until: now + 850 };
              setCompanionState(mode === "roam" ? "FOLLOW_CURSOR" : "RETURN_HOME");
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
            catXRef.current += Math.sign(dx) * Math.min(4.4, absDx);
            setCatX(catXRef.current);
            setAnim(dx >= 0 ? "walkRight" : "walkLeft");
          }
        } else if (curState === "FOLLOW_CURSOR") {
          const targetX = Math.max(96, Math.min(maxW, mouseXRef.current));
          const dx = targetX - catXRef.current;
          if (Math.abs(dx) > 18) {
            catXRef.current += Math.sign(dx) * Math.min(2.6, Math.abs(dx));
            setCatX(catXRef.current);
            setAnim(dx >= 0 ? "walkRight" : "walkLeft");
            idleTicksRef.current = 0;
          } else {
            idleTicksRef.current += 1;
            if (idleTicksRef.current > 260) {
              setAnim("sleep");
            } else if (idleTicksRef.current > 90 && idleTicksRef.current < 190) {
              setAnim("wash");
            } else {
              setAnim("idle");
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, prefersReducedMotion, isParked, chatOpen, setCompanionState]);

  // Sprite frame ticker
  useEffect(() => {
    const spec = ANIMS[anim];
    if (spec.frames <= 1 || prefersReducedMotion) {
      setFrame(0);
      return;
    }
    const interval = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % spec.frames);
    }, Math.round(1000 / spec.fps));
    return () => window.clearInterval(interval);
  }, [anim, prefersReducedMotion]);

  const cycleMode = (): void => {
    const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    setMode(next);
    if (next === "off") {
      setBall(null);
      ballRef.current = null;
      setChatOpen(false);
    } else if (next === "nap") {
      setBall(null);
      ballRef.current = null;
      setCompanionState("RETURN_HOME");
    } else {
      setChatOpen(false);
      setCompanionState("FOLLOW_CURSOR");
    }
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  };

  // Clicking the bed/home calls the cat back, clears any ball, and opens ASK_AI
  const handleBedClick = (e: React.MouseEvent): void => {
    e.stopPropagation();
    ballRef.current = null;
    setBall(null);
    const willOpen = !chatOpen;
    setChatOpen(willOpen);
    tempAnimRef.current = { name: "meow", until: performance.now() + 650 };
    setAnim("meow");
    if (willOpen) {
      setCompanionState(Math.abs(catXRef.current - HOME_CAT_X) > 10 ? "RETURN_HOME" : "ASK_AI");
    } else {
      setCompanionState(mode === "roam" ? "FOLLOW_CURSOR" : "SLEEP");
    }
  };

  const askQuestion = async (question: string): Promise<void> => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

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
      tempAnimRef.current = { name: "happy", until: performance.now() + 800 };
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "cat", text: "Meow — connection hiccup. Try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    await askQuestion(input);
  };

  const spec = ANIMS[anim];
  const bgPosX = -(frame % spec.frames) * CELL_DRAW;
  const bgPosY = -spec.row * CELL_DRAW;
  const isAtHome = Math.abs(catX - HOME_CAT_X) <= 12;

  return (
    <>
      {/* Isolated sprite, bed home-anchor, and ball overlay */}
      {mode !== "off" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-72 overflow-hidden"
        >
          {/* Corner Bed Home Anchor (bottom-left) */}
          <button
            type="button"
            onClick={handleBedClick}
            aria-label="Cat bed home — click to call the cat and ask a question"
            title="Click the bed to call the cat home & ask a question"
            className="pixel-art pointer-events-auto absolute hidden cursor-pointer border-0 bg-transparent p-0 transition-transform hover:scale-105 focus-visible:outline-accent sm:block"
            style={{
              left: `${BED_LEFT}px`,
              bottom: `${BED_BOTTOM}px`,
              width: `${BED_WIDTH}px`,
              height: "53px",
            }}
          >
            <img
              src="/cat/bed.png"
              alt=""
              width={110}
              height={81}
              className="pixel-art h-full w-full select-none object-contain"
            />
          </button>

          {/* Real pixel-art ball sprite from CatPackFree */}
          {ball && (
            <img
              src="/cat/ball.png"
              alt=""
              width={22}
              height={20}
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

          {/* Clickable pixel cat sprite */}
          <button
            type="button"
            onClick={handleBedClick}
            aria-label="Ask the portfolio cat a question"
            title={
              mode === "roam"
                ? "Click me to chat · Double-click empty space to toss a ball"
                : "Click me to ask about Ahmed"
            }
            className="pixel-art pointer-events-auto absolute hidden cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-accent sm:block"
            style={{
              left: `${Math.round(catX - CELL_DRAW / 2)}px`,
              bottom: `${isAtHome ? BED_BOTTOM + 12 : 4}px`,
              width: `${CELL_DRAW}px`,
              height: `${CELL_DRAW}px`,
              backgroundImage: "url(/cat/sprite.png)",
              backgroundSize: `${SHEET_DRAW}px ${SHEET_DRAW}px`,
              backgroundPosition: `${bgPosX}px ${bgPosY}px`,
              backgroundRepeat: "no-repeat",
            }}
          />
        </div>
      )}

      {/* Compact AI Speech Popover anchored right above the corner bed */}
      {chatOpen && (
        <div
          role="dialog"
          aria-label="Ask the portfolio cat"
          className="fixed bottom-20 left-3 z-50 flex w-72 flex-col overflow-hidden rounded-ui border border-border bg-surface-elevated text-foreground shadow-lg sm:left-4 sm:w-80"
        >
          <div className="flex items-center justify-between border-b border-border bg-nav px-3 py-2">
            <span className="font-mono text-[11px] font-medium text-foreground">
              Ask the kitty · {state.toLowerCase()}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => spawnBall(window.innerWidth * 0.48, 130)}
                className="rounded-[4px] border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:text-foreground"
              >
                Toss ball
              </button>
              <button
                type="button"
                onClick={() => {
                  setChatOpen(false);
                  setCompanionState(mode === "roam" ? "FOLLOW_CURSOR" : "SLEEP");
                }}
                aria-label="Close cat chat"
                className="rounded-[4px] p-0.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="max-h-52 space-y-2 overflow-y-auto p-3 text-xs leading-relaxed">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={cn(
                  "rounded-ui px-2.5 py-1.5",
                  msg.role === "user"
                    ? "ml-6 bg-accent text-accent-foreground"
                    : "mr-4 border border-border bg-surface text-foreground/90"
                )}
              >
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="mr-4 rounded-ui border border-border bg-surface px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground">
                thinking...
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="flex flex-wrap gap-1 border-t border-border/70 px-2.5 py-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => askQuestion(prompt)}
                className="rounded-ui border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-1.5 border-t border-border p-2">
            <input
              ref={chatInputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about projects or stack..."
              className="min-w-0 flex-1 rounded-ui border border-border bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-ui bg-foreground text-background transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      {/* Compact mode toggle button in bottom-right ambient bar */}
      <button
        type="button"
        onClick={cycleMode}
        aria-label={`Pixel cat mode: ${mode}. Click to switch.`}
        title={`Cat: ${mode} (Nap / Roam / Off)`}
        className="inline-flex h-8 items-center gap-1.5 rounded-ui border border-border bg-surface-elevated/95 px-2.5 font-mono text-[11px] text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground/25 hover:text-foreground"
      >
        <Cat
          className={cn("h-3.5 w-3.5", mode === "off" ? "opacity-45" : "text-warm")}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="hidden capitalize sm:inline">{mode}</span>
      </button>
    </>
  );
}
