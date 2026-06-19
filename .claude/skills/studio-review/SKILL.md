---
name: studio-review
description: Review code changes for this photography portfolio against correctness, security, performance, and the project's CLAUDE.md rules (fonts, color tokens, next/image, Server Components, no UI libs). Use when asked to review a diff, a file, a PR, or before shipping. Invoke with /studio-review [path|diff].
---

Review code for the Anup Paul photography portfolio. The goal is a focused, prioritized set of findings — not a wall of nitpicks. Every gallery/portfolio decision must serve the photography; flag anything that adds UI chrome, loading states, or third-party widgets.

The user may pass a target: a file path, a directory, `diff` (working tree changes), or nothing (default to the working-tree diff, falling back to recently modified files).

## Workflow

1. **Scope the review.**
   - Target given → review that path. `diff`/no arg → `git diff` if the repo has git, else the most recently modified files under `app/`, `components/`, `lib/`.
   - Use `Glob`/`Grep` to find affected files and their call sites; `Read` each fully before commenting. Never review from a snippet alone.

2. **Run the correctness gates first.** These are non-negotiable per `07-workflow.md`:
   - `npx tsc --noEmit` — must be zero errors.
   - `npm run lint` — must be zero warnings.
   - Report failures verbatim. A failing gate is a blocking finding, full stop.

3. **Walk the checklists below**, in order. Stop expanding scope once you have the high-confidence findings.

4. **Report.** Group findings by severity (Blocking → Should-fix → Optional). For each: file:line, what's wrong, why it matters, and the concrete fix. If a category is clean, say so in one line rather than omitting it.

5. **Do not auto-fix** unless the user asked. Propose; let them choose.

## Checklists

### A. Correctness & logic (highest priority)
- Off-by-one and boundary errors, especially carousel index math, wheel-lock timing, and `scrollLeft` lerp loops.
- Edge cases: empty category arrays, single-image galleries, missing `next`/`prev` neighbors, first/last slide wraparound.
- Async Server Components: no data fetching in `components/`; no `useEffect` for data (`02-architecture.md`, `06-coding-standards.md`).
- Event-handler cleanup: `wheel`, `keydown`, `resize`, and rAF loops must be removed on unmount.
- Keyboard/focus logic in `Nav`/`Lightbox`: ESC closes, focus traps, body scroll lock restores on close.

### B. Project-rule compliance (CLAUDE.md) — the most common regressions
- **Fonts:** only Cormorant Garamond (`font-display`) and Archivo (`font-ui`). Grep for `Inter`, `Roboto`, `Space Grotesk`, `system-ui`, `sans-serif` — any hit is a regression.
- **Color:** only `--bg`/`--fg` tokens. No raw hex in JSX/TSX. Hierarchy via `text-fg/50`, `text-fg/40`, `text-fg/25` only. No new CSS color variables. (Hex is allowed *only* inside `globals.css` tokens.)
- **Weight:** 400 is the ceiling for UI chrome — flag any `font-bold`, `font-semibold`, `font-medium` on nav/headings.
- **Images:** `next/image` always — flag any raw `<img>`. `priority` on first ~3 above-the-fold; lazy beyond. Meaningful `alt` on every image. No loading spinners (use `blur` placeholder).
- **No decorative chrome:** flag gradients, shadows, borders, cards, rounded corners (except the permitted MENU/CLOSE dot and the single menu-footer hairline).
- **No banned patterns:** UI libraries (Shadcn/MUI/Chakra/Radix), state libraries, Context for global state, repository pattern, new CSS files, barrel files under 4 exports.
- **Data/UI/route layering:** data only in `lib/`, no JSX/side-effects there; routes in `app/` are thin shells; reusable UI in `components/`. New category must be a `lib/gallery-data.ts` entry, not a new component.
- **Inline styles** only for what Tailwind can't express (computed transforms, `backdropFilter`, per-item `animationDelay`, dynamic px offsets).

### C. Security (`08-security.md`)
- No committed secrets, API keys, tokens, or `.env*` — not even in comments.
- `next.config` `remotePatterns`: specific domains only, never a `**` wildcard.
- No new forms, inputs, or user-input surfaces without explicit instruction.
- No analytics, tracking pixels, ad networks, or social/third-party widgets.
- New dependency? Audit bundle-size impact and confirm no third-party runtime network calls.
- No `console.log` in committed code; `console.error` only in error boundaries gated on `process.env.NODE_ENV === 'development'`. No stack traces or internal paths in user-visible UI.

### D. Performance
- `generateStaticParams` for slug routes — no accidental dynamic server rendering.
- Image sizing: correct `sizes`/dimensions, no layout shift, no oversized payloads.
- Animation: house easing `cubic-bezier(0.22, 1, 0.36, 1)`; never set CSS `scroll-behavior: smooth` on a JS-eased element (double-animates → jitter).
- No needless `'use client'` — flag client components that have no handlers/hooks/`localStorage`.

### E. Accessibility (`10-communication.md`)
- Meaningful `alt` on all images; `<main>`/`<nav>`/`<footer>` landmarks present.
- Keyboard navigable; visible focus rings in light mode.
- WCAG AA contrast in both light and dark themes — re-check any opacity-step text change.

### F. Quality & maintainability (lowest priority — keep it brief)
- Reuse over duplication; dead code; unclear naming.
- Refactors only if they reduce complexity without adding chrome or abstraction layers the rules ban.
- Hot spots: carousel/strip math, theme persistence, lightbox key handling — the places bugs cluster.

## Tools
`Read`, `Grep`, `Glob` for inspection; `Bash` for `git diff`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` when a build-level check is warranted.

## Output rules
- Be concise. No preamble, no praise. Lead with the verdict (ship / fix-then-ship / blocked).
- Severity-ordered. Each finding: `file:line` → problem → why → fix.
- If the gates (tsc/lint) weren't run, say so — don't imply a clean bill you didn't verify.
