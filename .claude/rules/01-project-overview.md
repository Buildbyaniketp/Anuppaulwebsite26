# Project Overview & Tech Stack

## Project Overview

Personal portfolio for **Anup Paul** — MFIAP-credentialed fine-art photographer based in Kolkata, India. The site's sole purpose is to present his photography with maximum visual impact and minimum UI distraction. Every engineering decision must serve the work, not the interface.

**Current phase:** Active development. Core layout, nav, carousel, work pages, and about page are built. Image migration (remote → local `.webp`) is pending. Tearsheets page is a placeholder.

**Key decisions already locked:**
- Aesthetic reference: siemprericc.com — editorial, sparse, typographically restrained.
- Fonts: Cormorant Garamond (editorial) + Archivo (UI chrome). No substitutions.
- Two-token color system (`--bg` / `--fg`); all hierarchy via opacity — no new color variables.
- Two layout modes: full-screen Carousel (homepage) + horizontal strip WorkView (category pages).
- Images currently served from `anuppaulmfiap.com`; local `/public/images` is the production target.

**Principles:** Simplicity and maintainability over premature optimization. Add a new project by editing `lib/gallery-data.ts` — never by touching page components. Data lives in `lib/`; UI lives in `components/`; routing lives in `app/`.

**Kill criteria:** Abandon a feature if it adds visible UI chrome, introduces a loading state visible to users, or requires a third-party widget on any gallery or portfolio page.

---

## Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Styling:** Tailwind CSS (no component libraries)
- **Images:** `next/image` always — never raw `<img>` tags
- **Fonts:** Load via `next/font/google` only — **Cormorant Garamond** (display serif; weights 300/400; `--font-cormorant` → Tailwind `font-display`) for editorial/body type, and **Archivo** (refined grotesque; weights 300/400; `--font-archivo` → Tailwind `font-ui`) for all UI chrome. Do NOT reintroduce Space Grotesk, Inter, Roboto, or system fonts.
- **Deployment:** Vercel (static-friendly; avoid server-only APIs unless needed)
- **Type system:** TypeScript strict mode. All types live in `lib/types.ts`.
