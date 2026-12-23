# Design Guardrails: Print-Editorial Brutalism

> CRITICAL POLICY: Zero emojis anywhere in the UI or codebase. Zero generic icon-pack clutter. Pure brutalist typography, paper & ink atmosphere, and hard geometric contrast.

## 1. Exact Color Palette
- Base Paper Background: `#D9D2C0`
- Light Paper Containers: `#E5DFD0`
- Dark Ink Typography/Borders: `#0F0F0F`
- Primary Accent Red: `#B8321F`

## 2. Typography Hierarchy
- Primary Headlines: Anton (`font-anton`), Impact, sans-serif (ALL CAPS, dense line-height 0.82-0.85).
- Body & Code: JetBrains Mono (`font-mono`), monospace.
- Editorial Subtitles: EB Garamond (`font-garamond`), Georgia, serif (italicized).
- Handwritten Accent Notes: Caveat (`font-caveat`), cursive.

## 3. Atmospheric Overlays
- Diagonal Red Streaks: Fixed background layer drifting diagonally at 32deg with transparent to rgba(184,32,31,0.09) repeating linear gradients.
- CRT Scanlines & Vignette: Fixed pseudo-element overlays with horizontal scanlines in multiply blend mode and a subtle breathing radial vignette.

## 4. UI Geometry & Kinetic Mechanics
- Hard Brutalist Borders & Shadows: Solid 2px/3px borders with solid offset box-shadows (`shadow-[6px_6px_0_#0F0F0F]`).
- Kinetic Angles & Slashes: Skewed red headers (`skew-x-[-18deg]`), rotated titles (-2deg / 1deg), jagged teeth border clips, and rotating circular badges.
- Work Cards Hover: Dark ink background slides up from bottom (`translate-y-[101%]` to `translate-y-0`) with contrasting text inversion.
- Timeline Hover: Horizontal red indicator bar expands on hover.

## 5. Strict Icon & Emoji Prohibition
- ZERO EMOJIS: Never use emojis in UI, buttons, markdown, or metadata.
- ZERO GENERIC ICONS: Replace icon packs with brutalist typographic brackets (`[View ->]`, `[Code ->]`, `[01 // SYSTEM]`, `[RECRUITER MODE ->]`). Minimal custom inline SVGs only if strictly required for structural diagrams.
