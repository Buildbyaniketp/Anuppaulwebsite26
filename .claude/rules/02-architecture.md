# Architecture Rules & Project Structure

## Architecture Rules

**Layer responsibilities — where new code belongs:**

| Layer | Location | Rule |
|-------|----------|-------|
| Data / content | `lib/gallery-data.ts`, `lib/awards-data.ts` | Pure typed arrays, no JSX, no side effects |
| Types | `lib/types.ts` | Shared interfaces only (`GalleryImage`, `WorkCategory`, `Award`) |
| UI primitives | `components/` | Reusable, single-responsibility components |
| Routes / pages | `app/` | Thin shells — import components, read data, pass props. No business logic |
| Global styles | `app/globals.css` | CSS tokens and keyframes only — nothing else |

**Data flow:** `lib/` data → `app/` page (Server Component, static) → `components/` (client only where required). No data fetching in components. No business logic in `app/` route files.

**Patterns to use:**
- `generateStaticParams` for all slug-based routes — no dynamic server rendering
- Async Server Components for data reads
- `'use client'` only for event handlers, `localStorage`, or React hooks

**Patterns explicitly banned:**
- `useEffect` for data fetching
- UI component libraries (Shadcn, MUI, Chakra, Radix, etc.)
- Inline styles except for values Tailwind cannot express (computed carousel transforms, per-item `animationDelay`, dynamic pixel offsets)
- Repository pattern, Context for global state, or any state management library
- New CSS files — only `globals.css` for tokens/keyframes

---

## Project Structure

```
app/
  layout.tsx          # Root layout: ThemeScript + Nav + <main pt-16> + Footer
  page.tsx            # Homepage: full-screen <Carousel> (client)
  work/[slug]/        # Category pages (server) → render <WorkView>
  about/              # About + awards + contact (centered, server)
  tearsheets/         # Press clips (placeholder)
components/
  Nav.tsx             # Fixed top bar + full-screen menu overlay (client)
  Footer.tsx          # Minimal footer: social icons (Instagram, LinkedIn) · KOLKATA · © (server)
  Carousel.tsx        # Reusable siemprericc slide carousel (client)
  WorkView.tsx        # Category page: horizontal image strip + arrow scrubber (client)
  LocalTime.tsx       # Live Kolkata clock (client)
  ThemeScript.tsx     # Pre-paint theme set (no FOUC)
lib/
  gallery-data.ts     # Typed category + carousel image arrays
  awards-data.ts      # Awards + credentials
  types.ts            # GalleryImage, WorkCategory, Award
public/
  images/             # Target location for local .webp portfolio images
```

**Rules for new files:**
- New portfolio category → add entry to `lib/gallery-data.ts` only. No new files or page components.
- New reusable UI element → new file in `components/`, single default export, kebab-case filename.
- No barrel `index.ts` files unless a directory has 4+ exports.
- Do not create folder-level `CLAUDE.md` files unless a subdirectory has 10+ files with non-obvious rules.

> Images are currently sourced remotely from the legacy domain `anuppaulmfiap.com`
> (allowed via `next.config` `remotePatterns`). Migrating to local optimized `.webp`
> in `/public/images` remains the production target.
