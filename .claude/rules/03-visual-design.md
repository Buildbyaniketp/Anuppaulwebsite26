# Visual Design — Critical Rules

**Aesthetic reference:** siemprericc.com — editorial, sparse, typographically restrained. The images do all the talking.

- **Typography:** ALL CAPS for nav labels, category titles, section headers (use `font-ui`). Never sentence case for UI chrome. Body/editorial copy (About bio, award titles) is normal case in `font-display`. Follow the **Typography Scale** below for sizes/weights.
- **Font weight:** Thin to Regular only — **400 (regular) is the ceiling for UI; never bold** nav labels or headings. Legibility comes from *size and spacing*, not weight. **One deliberate exception:** the `ANUP PAUL` brand wordmark is a heavy-display logotype — `font-black` (900), `text-[19px]`, tight `tracking-[0.02em]` — for brand prominence (Archivo 900 is loaded for this alone). This is the only place weight > 400 or a logotype treatment is allowed.
- **Color:** Warm off-white / near-black, not pure `#fff`/`#000`. Only two live tokens: `--bg` and `--fg`. Build text hierarchy with **`--fg` opacity steps** (`fg`, `fg/50`, `fg/40`, `fg/25`), not extra colors. Light/dark is a true token swap via `data-theme` on `<html>` — never dim the whole page to fake dark mode.
- **Spacing:** Generous whitespace. Sections breathe. No cramped layouts.
- **No decorative elements:** No gradients, shadows, borders, cards, or rounded corners anywhere. Flat. Raw. Direct. *Permitted exceptions (both from the siemprericc reference):* the circular MENU/CLOSE dot indicator, and a single hairline divider inside the menu overlay footer.
- **Cursor:** Default cursor everywhere unless over a linked/clickable image (pointer). Gallery drag areas use `cursor: grab`.
- **Animations:** Subtle only — see **Motion & Animation** below. House easing is `cubic-bezier(0.22, 1, 0.36, 1)` (power3.out). No slide/bounce/scale on nav or text.

---

## CSS Design Tokens & Base Styles

The live token set in `globals.css` (kept intentionally minimal — two tokens, swapped by theme):

```css
:root            { --bg: #efefed; --fg: #0a0a0a; }  /* warm off-white / near-black */
[data-theme="dark"] { --bg: #0f0f0f; --fg: #f5f5f3; }
```

Exposed to Tailwind as `bg-bg` / `text-fg`. All secondary tones are `--fg` at reduced
opacity (`text-fg/50`, `text-fg/40`, `text-fg/25`) — do not add new color variables.
`<body>` uses `font-family: var(--font-archivo)` at `font-weight: 300`.

---

## Typography Scale

UI chrome — `font-ui` (Archivo), UPPERCASE, `tracking-widest`, weight 400 max:

| Role | Size | Color |
|------|------|-------|
| Brand wordmark `ANUP PAUL` (heavy logotype: `font-black`/900, tight tracking — sole bold exception) | `text-[19px]` | `text-fg` |
| MENU / CLOSE (primary anchors) | `text-[14px]` | `text-fg` |
| Secondary nav (clock, LIGHT \| DARK, email) | `text-[12px]` | `text-fg/50` |
| Footer | `text-[11px]` | `text-fg/50` |
| Micro-labels — section labels, captions, counters, "WORKS"/"ABOUT" | `text-[9px]`–`text-[10px]` | `text-fg/40` |
| Menu overlay items (WORK+/TEARSHEETS/ABOUT) | `text-3xl md:text-4xl` | white on scrim |
| Work-page category title | `text-2xl md:text-3xl` | `text-fg` |

Editorial — `font-display` (Cormorant Garamond), normal case, `font-light`/`font-normal`:

| Role | Size |
|------|------|
| Page name (About `<h1>`) | `text-5xl md:text-7xl` |
| Bio / lead body | `text-lg md:text-xl` |
| Award & credential titles | `text-base md:text-lg` |
| Large email / contact links | `text-2xl md:text-4xl` |

**Layout rhythm:** top nav is **64px tall (`h-16`)**; `<main>` clears it with `pt-16`;
fixed full-screen page layouts pin to `top-16`. Footer uses `py-7`. These move together —
if the nav height changes, update `pt-16` / `top-16` and the homepage `<Carousel heightOffset>`.

---

## Motion & Animation

House easing: `cubic-bezier(0.22, 1, 0.36, 1)` (power3.out). Keyframes live in `globals.css`.

- **Carousel** (homepage + reusable): stacked items transformed by
  `translateX(relIdx · 40vw) scale(center 1.45 / side 0.87)`, `transition: transform 1750ms`
  house-easing; 650ms wheel-lock between steps. Never an autoplay slider.
- **`.reveal`** load-in: `fade-rise` (opacity + 12px translateY), `0.7s` house-easing, staggered
  via inline `animationDelay` (~`0.04s × index`, capped). Honors `prefers-reduced-motion`.
- **Captions:** `caption-fade-in` 0.6s on change.
- **Horizontal strips:** momentum-eased scroll — wheel feeds a target, a rAF loop lerps
  `scrollLeft` toward it (`EASE ≈ 0.055`). Hide the scrollbar with `.gallery-scroll`; never
  set CSS `scroll-behavior: smooth` on a JS-eased element (double-animates = jitter).
