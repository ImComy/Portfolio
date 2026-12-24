# AGENT.md — Engineering Rules & Architecture (`imcomy.dev`)

> **Owner:** Ahmed El-Shazly Mohamed Abbas (`ImComy`) — Ismailia, Egypt  
> **Project:** Personal Engineering Portfolio & Project Case Studies (`imcomy.dev`)  
> **Stack:** Next.js 14 (App Router) · TypeScript (`strict: true`) · Tailwind CSS · Radix UI primitives · Framer Motion

This document is the single source of truth for engineering standards, architecture, state boundaries, performance, SEO, and accessibility. **Read and follow every rule in every turn before editing code.**

---

## 1. Core Engineering Principles

1. **Minimalist, shippable v1.** Do not over-build empty pages, speculative abstractions, or unused dependencies. Keep only the CV (`public/Ahmed-CV.pdf`) and intentionally copied assets from the previous iteration when resetting.
2. **Strict TypeScript.** `strict: true` in `tsconfig.json`. **Zero `any`**, zero unsafe casts (`as unknown as ...` unless wrapping a browser global with a type guard), explicit return types on exported helpers and loaders.
3. **Server Components by default.** Every route (`page.tsx`, `layout.tsx`) and static section is a React Server Component (RSC). Add `"use client"` **only** to leaf interactive components (e.g., `<HeroSky />`, `<PixelCat />`, `<AudioDeck />`, `<ThemeToggle />`, `<ProjectFilter />`, copy-to-clipboard button).
4. **Separation of concerns.** Business logic, static content, types, hooks, and UI primitives live in dedicated folders. Components never hardcode biographical copy or project metadata inline—import from `src/data/*`.
5. **No bloat.** Prefer native browser APIs, CSS custom properties, and GPU-composited `transform: translate3d(...)` over heavy libraries or GIFs. Never add WebGL shaders, scroll-jacking libraries, or heavy icon bundles when targeted imports suffice.
6. **Strict semantic color tokens.** Never use ad-hoc hex, RGB, or raw Tailwind palette colors (`bg-white`, `bg-black`, `text-slate-950`, etc.) in UI components. Use only the semantic CSS/Tailwind tokens defined in `src/app/globals.css` and documented in `.agent/DESIGN.md` (`background`, `surface`, `surface-elevated`, `nav`, `nav-glass`, `foreground`, `muted-foreground`, `border`, `accent`, `accent-foreground`, `warm`, `scrim`, `scrim-foreground`).
7. **Mandatory i18n — no plain text in JSX.** Every visible UI string, heading, button label, placeholder, and `aria-label` must use `t("namespace.key")` via `useI18n()`, backed by `src/locales/en.json` and `src/locales/ar.json`. Never hardcode plain text inside UI components.
8. **Translation parity check on every edit.** Whenever you add, rename, or edit any UI text, you **must** verify both `src/locales/en.json` and `src/locales/ar.json` contain the exact matching key before finishing the turn.
9. **RTL arrow mirroring.** Always check every directional icon (`ArrowRight`, `ArrowLeft`, `ArrowUpRight`, `Send`, chevrons) and add `rtl:-scale-x-100` (plus matching `rtl:group-hover:-translate-x-*` where animated) so arrows naturally mirror in Arabic (`dir="rtl"`).
10. **Clean slate hygiene.** When executing the v1 reset, remove legacy `src/components/{os,p5,home,scrapbook,cursor,recruiter,work}`, legacy `/contact` and `/recruiter` routes, and duplicate assets in `public/` — **preserving `public/Ahmed-CV.pdf`** (and verifying its link target).

---

## 2. Folder Architecture

```text
protofolio/
├── .agent/
│   ├── AGENT.md                 # Engineering rules (this file)
│   └── DESIGN.md                # Visual identity, tokens, pixel-art rules
├── public/
│   ├── Ahmed-CV.pdf             # Preserved downloadable CV
│   ├── sky/                     # Curated layered PNGs from free-sky-with-clouds pack (576×324)
│   │   ├── night/               # From background 1 (1.png..6.png) — default Dark scene
│   │   ├── day/                 # From background 4 (1.png..4.png) — default Light scene
│   │   ├── dawn/                # Optional future scene (from background 2)
│   │   └── dusk/                # Optional future scene (from background 3)
│   ├── projects/                # Case-study screenshots/media (curated)
│   └── og-image.png             # Default OpenGraph preview
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Root HTML, fonts, no-FOUC theme script, JSON-LD, persistent shell
│   │   ├── globals.css          # Semantic HSL/CSS custom properties (Light + Dark), pixel helpers
│   │   ├── page.tsx             # / — HeroSky + Dissolve + Intro + Stack + Featured + Footer
│   │   ├── projects/
│   │   │   ├── page.tsx         # /projects — Editorial filterable index
│   │   │   └── [slug]/
│   │   │       └── page.tsx     # /projects/[slug] — Structured case studies (SSG)
│   │   ├── not-found.tsx        # Minimalist 404
│   │   ├── robots.ts            # SEO robots rules
│   │   ├── sitemap.ts           # Dynamic sitemap from project data
│   │   └── manifest.ts          # Web app manifest
│   ├── components/
│   │   ├── ui/                  # Modern minimalist primitives (Button, Badge, Popover, Dialog, Divider)
│   │   ├── layout/              # Navbar, Footer, CopyEmailButton, ThemeToggle
│   │   └── sky/                 # <HeroSky />, <SkyDissolveEdge />, scene/layer registry
│   ├── features/
│   │   ├── audio/               # <AudioDeck /> stub (mood playlists, muted default, no autoplay)
│   │   ├── cat/                 # <PixelCat /> isolated overlay slot (Roam / Nap / Off)
│   │   └── projects/            # ProjectIndexFilter, ProjectRow, CaseStudyLayout
│   ├── data/
│   │   ├── profile.ts           # Verified bio, experience, education, languages, links
│   │   ├── projects.ts          # All 6 projects (4 deep case studies + 2 archive/lightweight)
│   │   ├── stack.ts             # Compact /uses & tech stack items
│   │   └── sky-scenes.ts        # Declarative layer configs for night/day (+ dawn/dusk stubs)
│   ├── hooks/
│   │   ├── useReducedMotion.ts  # Media query hook for prefers-reduced-motion
│   │   ├── useTheme.ts          # Light/Dark persistence without hydration mismatch
│   │   └── useScrollPark.ts     # Parks/resets persistent cat when scrolling deep
│   ├── lib/
│   │   ├── cn.ts                # clsx + tailwind-merge helper
│   │   └── metadata.ts          # Shared metadata & JSON-LD builders
│   └── types/
│       ├── project.ts           # Project, CaseStudy, ArchiveCategory types
│       ├── sky.ts               # SkySceneId, SkyLayerConfig, WeatherState types
│       └── companion.ts         # CatMode, AudioMood types
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

> **Optional later route:** `/notes` is intentionally **excluded** from v1 navigation and sitemap until real written entries exist. Do not ship an empty diary page.  
> **Intentionally excluded routes:** No separate `/contact` page (contact actions live in the compact footer) and no duplicate web-CV wall of text (link directly to `/Ahmed-CV.pdf`).

---

## 3. State Boundaries & Persistence

| Concern | Owner | Persistence | Boundary Rules |
| --- | --- | --- | --- |
| **Theme (Light / Dark)** | Root inline `<script>` + `useTheme` | `localStorage("imcomy-theme")` | Applied via `.dark` class on `<html>` **before paint** to guarantee zero FOUC and zero hydration mismatch. |
| **Hero Sky Scene** | `HeroSky` (`data/sky-scenes.ts`) | Derived from active theme (`day` for light, `night` for dark) | Declarative layer registry; adding a horizon strip or weather overlay (`rain`, `snow`, `fog`, `dawn`, `dusk`) must only add config/layer entries, never refactor routes. |
| **Navbar Surface Adaptation** | `components/layout/Navbar` | Stateless (scroll-driven) | Floating pill clusters (no full-width bar). Queries `[data-pixel-surface]` elements intersecting the top `64px` band — tag `<HeroSky />` and any future mid-page pixel-art section with `data-pixel-surface="true"` so contrast adapts automatically. |
| **Ambient Audio Deck** | `features/audio/AudioDeck` | `localStorage("imcomy-audio-muted")` | **Muted by default.** Zero autoplay on load. Architected around `AudioMood` (`day`, `rain`, `night`) with crossfade-ready interface stubs. |
| **Pixel Cat Companion** | `features/cat/PixelCat` | `localStorage("imcomy-cat-mode")` | Isolated fixed overlay with `pointer-events-none` on the container (only the cat/ball hitboxes accept clicks). Easy `Roam` / `Nap` / `Off` toggle. Parks neatly when scrolled deep so it never obstructs text, links, or code. |
| **Project Filter** | `features/projects/ProjectIndexFilter` | URL search param or local client state | Filters `src/data/projects.ts` without network requests. |

---

## 4. Asset Inventory & Handling Rules

Inspected source asset pack: `C:\Users\sh\Desktop\potential assets\free-sky-with-clouds-background-pixel-art-set`

- **All individual PNG layers are `576×324` (exact 16:9)**, totaling ~25–30 KB per full scene.
- **Ignore** `__MACOSX/`, `PSD/`, `orig.png`, and `orig_big.png` (2304×1296) when copying into `public/sky/` — use only the clean, separated layer PNGs so clouds drift independently.
- **Scene mapping:**
  - `background 1` (6 layers: `1.png`–`6.png`, ~29.4 KB) → `public/sky/night/` (deep indigo sky, crescent moon, stars, cobalt clouds).
  - `background 4` (4 layers: `1.png`–`4.png`, ~24.7 KB) → `public/sky/day/` (cerulean sky, soft grey-blue far clouds, warm peach/cream cumulus).
  - `background 2` (5 layers, ~26.3 KB) → optional `public/sky/dawn/` (rose sky, contrail plane, cream clouds).
  - `background 3` (5 layers, ~30.1 KB) → optional `public/sky/dusk/` (plum twilight sky, crescent moon, violet clouds).
  - `Clouds/Clouds 1`–`Clouds 8` (`576×324` PNGs) → available in source pack for future weather swaps or additional parallax depth.
- **Existing repo asset to keep:**
  - `public/Ahmed-CV.pdf` (245.9 KB) — keep as the canonical downloadable CV.
  - Project screenshots (`gymrat.png`, `special-ttt.png` / `ttt.png`, SVGs) may be audited and selectively reused or replaced with cleaner screenshots during Step 3.

---

## 5. Performance & Core Web Vitals Checklist

- [ ] Default to React Server Components; verify client JS bundle stays lean.
- [ ] Hero container reserves explicit height / aspect ratio (zero CLS).
- [ ] Cloud drift uses **only** GPU-composited `transform: translate3d(...)` CSS keyframes (no `left`/`top`/`background-position` layout thrash).
- [ ] Never use heavy animated GIFs for sky/clouds.
- [ ] Mark only the primary sky base layer as `priority`/eager; lazy-load below-the-fold project media and audio tracks.
- [ ] Respect `prefers-reduced-motion: reduce` globally: pause cloud drift, weather particles, and cat roaming automatically.
- [ ] No console errors, no hydration warnings, clean `npx tsc --noEmit`, and clean `npm run build` after every milestone.

---

## 6. SEO & Accessibility Checklist

- [ ] Next.js `metadata` API on root layout and dynamic `generateMetadata` on `/projects/[slug]`.
- [ ] Canonical URLs pointing to `https://imcomy.dev`.
- [ ] OpenGraph & Twitter Card metadata with explicit image dimensions.
- [ ] `src/app/sitemap.ts` and `src/app/robots.ts` accurately listing all live routes (no `/notes`, `/contact`, or `/recruiter`).
- [ ] JSON-LD `Person` schema in `layout.tsx` using only verified profile data.
- [ ] Semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<footer>`) and proper heading hierarchy (`h1` → `h2` → `h3`).
- [ ] WCAG AA contrast (`≥ 4.5:1` for body text, `≥ 3:1` for large text) over both solid surfaces and the pixel sky (using subtle protective scrim/band behind hero text when needed—never a heavy glass card).
- [ ] Visible `:focus-visible` rings, full keyboard operability, and descriptive `aria-label` on all icon-only controls (audio, cat, theme, copy-email).
- [ ] Skip-to-content link as the first focusable element inside `<body>`.

---

## 7. Real Context Guardrails (Zero Fluff)

Always represent Ahmed's data accurately from `src/data/profile.ts` and `src/data/projects.ts`:
- **Name:** Ahmed El-Shazly Mohamed Abbas | **Handle:** `ImComy` | **Domain:** `imcomy.dev`
- **Location:** Ismailia, Egypt
- **Education:** B.Sc. Computer Science, Suez Canal University (2023–2027)
- **Email:** `ahmedcomy74@gmail.com` | **GitHub:** `github.com/ImComy` | **LinkedIn:** `linkedin.com/in/ahmed-elshazly`
- **Experience:** Mot7km (May 2024–Present, Frontend Dev & UI/UX Designer); Modaresy (May 2024–Present, Lead Frontend Dev, **3rd place & 15,000 EGP** Creativa Ismailia Hackathon).
- **Projects:**
  - Deep case studies: `studysync` (Ongoing Graduation Project), `subany` (Sep–Oct 2026), `classic-cipher-tool` (Jul–Aug 2026), `modaresy` (May 2024–Present).
  - Compact archive / lightweight pages: `donation-management-system` (Dec 2025–Feb 2026), `gymrat` (Jan 2025), `special-tic-tac-toe` (Aug 2024).
- **Languages:** Arabic (Native), English (C1), German (B1).
- Never invent metrics, testimonials, fake commit graphs, or unverified awards.

---

## 8. Redux Toolkit & Session Caching Rules

- **Store location & factory:** Keep all Redux code strictly inside `src/store/` (`index.ts` exporting `makeStore()`, `hooks.ts` exporting typed `useAppDispatch`/`useAppSelector`, `ReduxProvider.tsx`, and feature slices under `src/store/slices/`).
- **SSR safety:** Always create the store per client session inside `useRef` inside `ReduxProvider` (never a module-level singleton store that leaks state across SSR requests).
- **Typed hooks only:** Never import untyped `useDispatch` / `useSelector` directly from `react-redux`; always use `useAppDispatch` / `useAppSelector` from `@/store/hooks`.
- **What belongs in Redux vs local state:**
  - **Redux (`appSlice`):** Cross-route session cache (`bootComplete`, `bootProgress`, `bootStage`, `atmosphereReady`, `loadedAssets`, `visitedRoutes`, `sectionStatus`, `cachedProjects`).
  - **Local component state (`useState` / `useRef`):** Ephemeral high-frequency UI/animation state (60fps pointer coordinates, cat physics frames, hover toggles, form input drafts). Never dispatch per-frame animation ticks into Redux.
- **No-flash boot gate:** `<SiteLoader />` must wait until **both** critical image preloads finish **and** `atmosphereReady` is `true` (with a hard safety timeout fallback) so the revealed hero never flashes the wrong theme or weather state.
- **Return-visit speed:** Gate the blocking splash screen behind `bootComplete` + `sessionStorage` so route transitions and repeat loads inside the same session remain instant.


