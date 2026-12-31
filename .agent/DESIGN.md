# DESIGN.md — Visual Identity & Design System (`imcomy.dev`)

> **Core Concept:** **"One-way pixel bleed."**  
> The atmosphere and set dressing (layered pixel sky/clouds, stepped dissolve edge, optional roaming pixel cat) render in crisp pixel art (`image-rendering: pixelated`). **Every piece of interface chrome** (navigation, typography, project rows, buttons, inputs, popovers, code blocks, case studies) is razor-sharp, modern, minimalist editorial UI.

---

## 1. Anti-Generic / Anti-AI Guardrails

Strictly **avoid**:
- Purple/cyan neon gradients, glowing orbs, or cyberpunk wireframes.
- Glassmorphic floating cards (`backdrop-blur` slabs everywhere) or SaaS bento-grid clutter.
- Centered *"Hi, I'm a passionate developer"* hero + 2 pill buttons + 3-column Services icon row.
- Heavy 3D WebGL shaders, scroll-jacking, or long staggered entrance choreography.
- **SaaS/dashboard card clichés:** Never add `01` / `002` index prefixes, `Active` status pills, or pulsing/colored status dots to editorial cards.
- **Full pixel-art UI cosplay:** Never use pixel fonts for body text, never pixelate buttons/navbars/inputs/modals, never wrap modern UI inside chunky retro RPG borders.

Embrace **instead**:
- Generous open sky in the hero so the layered pixel art can actually breathe.
- Quiet, editorial typography with crisp hairline borders (`1px solid hsl(var(--border))`), deliberate whitespace, and scannable horizontal project rows.
- Tactile, tiny ambient touches (sound deck toggle, roaming pixel cat toggle) tucked respectfully at the edges.

---

## 2. Color Tokens (Semantic HSL Custom Properties)

Defined in `src/app/globals.css` and mapped through `tailwind.config.ts`. Values are tuned so the solid document surface harmonizes naturally with the pixel skies (`day` cerulean/cream clouds in Light Mode; `night` deep indigo/cobalt clouds in Dark Mode).

> **Strict Color Token Rule:** Do **not** introduce ad-hoc hex, RGB, or raw Tailwind palette colors (`bg-white`, `bg-black`, `text-slate-950`, `bg-blue-500`, etc.) in UI components. Every UI surface, border, icon, button, and text element **must** reference one of the semantic tokens below (`background`, `surface`, `surface-elevated`, `nav`, `foreground`, `muted-foreground`, `border`, `accent`, `accent-foreground`, `warm`, `scrim`, `scrim-foreground`). The only place raw colors are allowed is inside pixel-art image assets (`public/sky/*`) and the weather canvas particles.

### Light Mode (`:root` — pairs with `sky/day/`)
| Token | HSL | Purpose |
| --- | --- | --- |
| `--background` | `40 28% 97%` | Warm editorial off-white page surface |
| `--surface` | `38 22% 94%` | Subtle secondary surface (code blocks, compact strips, hover rows) |
| `--surface-elevated` | `0 0% 100%` | Popovers, audio deck, small floating controls |
| `--nav` | `38 20% 91%` | Distinct scrolled/default navigation bar surface |
| `--foreground` | `222 28% 12%` | Crisp near-black ink for primary text |
| `--muted-foreground` | `220 12% 40%` | Secondary metadata, dates, stack labels |
| `--border` | `36 16% 84%` | Hairline editorial dividers |
| `--accent` | `211 65% 42%` | Restrained cerulean sky-blue accent for links, focus rings, active states |
| `--accent-foreground` | `0 0% 100%` | Text on accent fills |
| `--warm` | `26 70% 52%` | Subtle peach/amber indicator (used sparingly) |
| `--scrim` | `222 47% 8%` | Translucent contrast backing strictly over pixel sky scenery |
| `--scrim-foreground` | `0 0% 100%` | Text/icons over `--scrim` and sky scenery |

### Dark Mode (`.dark` — pairs with `sky/night/`)
| Token | HSL | Purpose |
| --- | --- | --- |
| `--background` | `228 36% 7%` | Deep midnight navy document surface |
| `--surface` | `228 30% 11%` | Secondary row/code surface |
| `--surface-elevated` | `228 28% 14%` | Popovers, audio deck, small controls |
| `--nav` | `228 28% 13%` | Distinct lifted scrolled/default navigation bar surface |
| `--foreground` | `220 20% 94%` | Crisp off-white reading ink |
| `--muted-foreground` | `220 14% 64%` | Dates, metadata, captions |
| `--border` | `226 22% 20%` | Quiet hairline dividers |
| `--accent` | `214 82% 68%` | Soft moonlit cobalt/sky link accent |
| `--accent-foreground` | `228 36% 7%` | Dark text on bright accent fills |
| `--warm` | `38 78% 65%` | Subtle starlight/amber status dot |
| `--scrim` | `228 48% 5%` | Translucent contrast backing strictly over pixel sky scenery |
| `--scrim-foreground` | `0 0% 100%` | Text/icons over `--scrim` and sky scenery |

> **Contrast rule:** Every foreground/background pair must meet **WCAG AA** (`≥ 4.5:1` normal text, `≥ 3:1` large text / UI controls). Over the pixel sky in the hero, use a subtle top/side readability scrim (or crisp high-contrast ink over open sky bands) — never a heavy blurred card.

---

## 3. Typography

Loaded via `next/font/google` for zero layout shift and automatic subsetting.

| Role | Font Family | Weights | Usage |
| --- | --- | --- | --- |
| **Sans (UI & Prose)** | `Inter` (or `Geist` fallback) | `400`, `500`, `600`, `700` | Navigation, headings, intro, descriptions, buttons, case studies |
| **Serif (Optional Editorial Accent)** | `Newsreader` (or `Instrument Serif`) | `400`, `500` (italic optional) | Subtle editorial warmth on the hero display line or case-study pull quote only (do not overuse) |
| **Mono (Technical Meta)** | `JetBrains Mono` | `400`, `500` | Years/dates, tech tags, route slugs, code blocks, audio/cat tiny labels |

### Scale & Measure
- **Prose max width:** `65ch` (`max-w-[65ch]`) for effortless reading on case studies.
- **Layout container:** `max-w-6xl` (`72rem` / `1152px`) for the editorial grid, with tighter horizontal padding (`px-5 sm:px-8 lg:px-10`) so desktop viewports never feel like a narrow strip with wasted margins.
- **Hero heading:** `clamp(2rem, 4.5vw, 3.25rem)`, tight tracking (`-0.025em`), short line length.
- **Body text:** `1rem` (`16px`), line-height `1.65`.
- **Metadata / Mono:** `0.75rem–0.8125rem` (`12–13px`), `tabular-nums` for dates & metrics.

---

## 4. Pixel Art vs. Modern UI Boundary

| Element | Rendering Style | Rules |
| --- | --- | --- |
| `<HeroSky />` layers | **Crisp Pixel Art** | `image-rendering: pixelated; image-rendering: crisp-edges;`. Native `576×324` PNGs scaled cleanly while preserving sharp pixel edges. |
| `<SkyDissolveEdge />` | **Crisp Pixel Art** | Stepped pixel/dither SVG mask or PNG band transitioning the bottom of the hero into `hsl(var(--background))`. |
| `<PixelCat />` & ball | **Crisp Pixel Art** | Small fixed overlay sprite with pixelated rendering, Roam / Nap / Off states. |
| Navbar, buttons, links | **Modern Crisp UI** | Antialiased sans/mono, subtle `1px` borders, `6px–8px` radii (no pixel borders). |
| Project rows & case studies | **Modern Crisp UI** | Editorial index list, hairline dividers, crisp screenshots, clean typography. |
| Audio deck & toggles | **Modern Crisp UI** | Minimal popover/pill trigger with crisp Lucide icons (`16px`, `strokeWidth={1.75}`). |

---

## 5. `<HeroSky />` Composition & Asset Layering

- **Container:** Full-bleed horizontally, tall immersive viewport (`min-h-[82svh] sm:min-h-[76vh] md:min-h-[80vh] md:max-h-[820px]`), `overflow-hidden`, `relative`, **zero CLS**. The scenery *is* the content—not a cramped banner.
- **Permanently clear upper-left sky pocket:** Across all scenes (`day`, `night`, `dawn`, `dusk`), the upper-left quadrant is kept cloud-free (and on tall mobile viewports the `576×324` layers anchor to the bottom while the top sky color extends seamlessly upward). Hero header text (`Ahmed El-Shazly`, 1-line intro, 2 restrained actions) sits in this calm upper-left sky pocket, while only lower-band cloud layers drift horizontally so clouds never pass behind the text.
- **Default Scene Mapping:**
  - **Light Mode (`day` — `background 4`):** `1.png` (cerulean sky base) → `2.png` (far blue-grey clouds, slowest drift) → `3.png` (mid warm cumulus, medium drift) → `4.png` (foreground terracotta/peach cumulus, gentle drift).
  - **Dark Mode (`night` — `background 1`):** `1.png` (midnight indigo sky base) → `2.png` (stars & crescent moon, static) → `3.png`–`6.png` (cobalt/royal blue framing clouds, staggered slow horizontal drift).
- **Future-ready slots (zero refactoring required):**
  - `horizon?: ReactNode` — drop-in slot right above the dissolve edge for a future ground/horizon strip.
  - `weather?: "clear" | "rain" | "snow" | "fog"` — overlay layer slot driven by canvas/CSS particles.
  - `scene?: "day" | "night" | "dawn" | "dusk"` — backed by `src/data/sky-scenes.ts` so `background 2` (dawn) and `background 3` (dusk) can be enabled with a single config flag.

### Pixel Dissolve Dividers (`SkyDissolveEdge` / Alpha Masks)
- Seamless stepped-pixel transitions at the bottom edge of `<HeroSky />` and the top/bottom edges of `<Footer />` into the page atmosphere.
- Rendered with **fine `3px` micro-pixels** (`shape-rendering="crispEdges"`) using a deterministic hash + eased wave density ramp over a wide `240×54` tile so the edge feels organic rather than blocky or repetitive.
- **Alpha-mask rule (zero sharp seams):** Always apply `TOP_DITHER_MASK_URI` / `BOTTOM_DITHER_MASK_URI` as true alpha CSS `maskImage` / `WebkitMaskImage` on the sky backdrop wrapper (including `fallbackBg`), and **never** paint opaque `hsl(var(--background))` overlays or opaque transition veils at sky boundaries. Opaque overlays block `<PageAtmosphere />`'s `z-0` cursor glow and floating stars, causing a sharp horizontal cut whenever the cursor light crosses the edge.

---

## 6. Persistent Shell Chrome

1. **Navigation Bar (`<Navbar />`)**
   - Single-line, minimal, height `56px`.
   - Left: `imcomy.dev` wordmark (clean sans/mono, subtle dot or slash).
   - Right: `Projects`, subtle `ThemeToggle` icon button, and compact `CV` link (`target="_blank"` to `/Ahmed-CV.pdf`).
   - Transparent/airy over the very top of the hero on `/`, transitioning to a crisp hairline solid surface on scroll or on inner routes (`/projects`, `/projects/[slug]`).
2. **Ambient Audio Slot (`<AudioDeck />`)**
   - Tiny unobtrusive trigger pinned bottom-left (e.g., `muted` icon + subtle tooltip/popover).
   - Opens a compact popover with mood slots (`Day`, `Rain`, `Night`) and volume slider — **muted by default**, zero autoplay.
3. **Pixel Cat Slot (`<PixelCat />`)**
   - Isolated overlay layer pinned above page content with `pointer-events-none`.
   - Compact `Roam` / `Nap` / `Off` mode switcher (accessible via keyboard and tucked beside the audio deck or footer utility row).
   - Automatically parks cleanly at the viewport edge/bottom when scrolling deep into case studies so text, links, and code are never blocked.

---

## 7. Motion Constraints

- **GPU-composited only:** Animate `transform` and `opacity` only (`translate3d` for seamless cloud loops).
- **Gentle drift durations:** Far clouds `140s–180s`, mid clouds `85s–120s`, near clouds `55s–75s` (linear infinite, seamless 2× mirrored tile strip).
- **Framer Motion scope:** Micro-interactions only — active filter underline (`layoutId`), subtle popover reveal (`150ms`), gentle hover shift (`2px`). No dramatic page-load fades or slide-in walls.
- **Reduced Motion:** Under `@media (prefers-reduced-motion: reduce)` and `useReducedMotion()`, halt all cloud drift, disable weather particles, park the pixel cat in `Nap` (static), and collapse Framer Motion transitions to instant opacity changes.

---

## 8. Atmospheric Lighting & Weather Philosophy

The **entire page** should feel like a calm, continuous extension of the active sky (`day`/`night`) and weather state—never a disconnected white/black document slapped beneath a pixel banner.

### Core Rules
1. **Smooth atmosphere below the pixel horizon (one-way pixel bleed):**
   - Pixel art belongs strictly to `<HeroSky />`, `<SkyDissolveEdge />`, and `<PixelCat />`.
   - Below the dissolve edge, the ambient layer (`<PageAtmosphere />` + section light pools) is **smooth and non-pixelated**: soft radial blurs, gentle rising stars/motes, and subtle ambient glow.
2. **Calm, continuous motion (never static, never frantic):**
   - Stars in Night mode and motes in Day mode drift slowly upward across the viewport (`55s–115s` cycles, gentle `±32px` sway, `5.5s–11s` twinkle) with negative delays so the viewport is populated mid-flight immediately on load.
   - Large background light pools behind sections (`blur-[110px]`–`blur-[130px]`) drift gently (`18s–22s`) and use strictly semantic tokens (`--accent`, `--warm`, `--muted-foreground`)—never neon cyan/fuchsia.
3. **Weather-aware lighting (Light Mode ≠ Always Sunny):**
   - Driven from a single shared helper: `src/lib/atmosphere-palette.ts`.
   - **Day + `clear`/`partly-cloudy`:** Warm golden sunbeam pools (`--warm`) balanced with soft sky bounce (`--accent`) and warm golden motes.
   - **Day + `rain`/`cloudy`/`fog`:** Stays unmistakably readable **Light Mode**, but replaces warm golden glow with **cool overcast/slate daylight** (`--accent` + `--muted-foreground`), dims particles, and cools window beams so a rainy day never feels falsely sunny.
   - **Day/Night + `snow`:** Crisp pale winter ice tones (`--accent` + `--scrim-foreground`/`--foreground`).
   - **Day/Night + `dusty`:** Soft muted warm desert amber haze (`--warm` toned down).
   - **Night + `rain`/`cloudy`/`fog`:** Muted slate-indigo storm-calm pools with dimmed stars and zero warm glow.
4. **Anchored light & zero seam cuts:**
   - **Never** shift light beams or window glows on pointer hover in a way that offsets them from rounded card frames or container edges—keep directional rays calmly anchored (opacity breathing only).
   - **Never** slice a broad fixed beam or place an opaque `hsl(var(--background))` transition veil directly underneath `<HeroSky />` or around `<Footer />`. Place broad section light pools **inside** the scrollable document flow with a top-edge fade mask (`linear-gradient(180deg, transparent 0%, black 240px, black 100%)`), and use alpha `maskImage` pixel dissolves on sky backdrops so `<PageAtmosphere />` cursor glow and particles flow across every boundary with zero sharp edges.


