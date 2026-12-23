# Architectural Standards & Next.js Guidelines

## Core Principles
1. **React Server Components (RSC) First**: Default all pages and layout components to Server Components. Mark components with `'use client'` strictly when using browser hooks (`useState`, `useEffect`), event listeners, or Framer Motion animation triggers.
2. **Next.js App Router Structure**:
   - `/src/app/`: File-system routing with route groups, dedicated error boundaries, and metadata exports.
   - `/src/app/projects/[slug]/`: Dynamic routes for deep-dive case studies.
   - `/src/app/recruiter/`: Instant standalone recruiter dashboard route (in addition to the global quick-drawer).
   - `/src/components/`: Modular component domains (`ui/`, `p5/`, `cursor/`, `recruiter/`, `work/`, `layout/`).
   - `/src/data/`: Single source of truth for projects, timeline, experiences, and technical skills.
3. **Asset Organization (`public/`)**:
   - `/public/profile/`: Headshots, CV (`Ahmed-CV.pdf`), credentials.
   - `/public/projects/`: High-resolution project covers, architecture diagrams, fallback vectors.
   - `/public/icons/`: SVG badges, brand assets, stickers.
   - Skeletons & Fallback Handling: Every image rendered via `next/image` must have graceful SVG fallback containers and exact aspect ratio wrappers to eliminate Cumulative Layout Shift (CLS).
4. **Performance & Optimization**:
   - Zero layout shift (CLS): Explicit width/height on all media.
   - WebP/AVIF output enabled in `next.config.js`.
   - Bundle hygiene: Avoid heavyweight third-party bundles; rely on clean Tailwind utilities and lightweight Framer Motion spring presets.
5. **SEO & Structured Metadata**:
   - Canonical URLs, OpenGraph previews, Twitter card specifications.
   - JSON-LD structured data with schema.org `Person`, `ProfilePage`, and `CreativeWork`.
   - Accessible semantic landmarks (`<header>`, `<main>`, `<article>`, `<section>`, `<nav>`, `<footer>`) with ARIA roles and keyboard accessibility.

