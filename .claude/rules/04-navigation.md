# Navigation

**Top bar** — fixed, `h-16`, items spread edge-to-edge (`justify-between`), `bg-bg`:
- `ANUP PAUL` wordmark (left) · live KOLKATA clock · `LIGHT | DARK` toggle · email · `MENU ○` (right).
- Desktop shows all five; mobile collapses to wordmark + `MENU ○` only (middle items `hidden md:block`).

**Menu overlay** — full-screen, triggered by MENU:
- Dark scrim `rgba(8,8,8,0.66)` + `backdrop-blur(34px)` so the page sits blurred behind; white text.
- Top bar **mirrors the closed bar exactly** (so MENU → CLOSE doesn't shift) with `CLOSE ●`.
- Center: horizontal row `WORK +   TEARSHEETS   ABOUT`. `WORK +` toggles (`+`/`−`) an inline
  expand of the six categories.
- Three-zone footer: `KOLKATA, INDIA` · credentials · `© 2026 ANUP PAUL` (single hairline divider above).
- Keyboard accessible: ESC closes, focus moves to CLOSE on open; body scroll locked while open.

**Persistence & theme:** `LIGHT | DARK` persists in `localStorage`; applied via `data-theme` on
`<html>`, with `ThemeScript` setting it pre-paint to avoid a flash. (There is no List|Grid toggle —
category pages use the horizontal strip layout described in `05-gallery-images.md`.)
