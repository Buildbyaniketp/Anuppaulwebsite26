# Gallery & Image Rules

- `next/image` always; `priority` on the first ~3 above-the-fold images, lazy beyond.
- **Two portfolio layouts** (both intentional; no autoplay sliders):
  - **Homepage** — full-screen `<Carousel>` (siemprericc slide, center image large).
  - **Category page** — `<WorkView>` horizontal full-height image strip, large images, tight
    `gap-2`, momentum-eased horizontal scroll. (Mobile: stacked full-bleed images, vertical scroll.)
- Images must be full-bleed on mobile (no horizontal padding).
- **Portfolio images are non-interactive** — not clickable, no lightbox, no hover state (`pointer-events-none`, `select-none`, `draggable={false}`). The photographs are viewed in place. The category strip is navigated by mouse wheel **or** the bold `←`/`→` SVG arrow buttons at the **top-right of the strip** (paired tight, right-aligned to the strip edge) which drive the same eased scroll. The bottom bar is category `← PREV · © · NEXT →`.
- `alt` text: descriptive but brief — e.g. `"Portrait session, Kolkata"`.
- Image data lives in `lib/gallery-data.ts`; verify URLs resolve (the legacy domain has dead paths) before adding.

---

## Pages

| Page | Notes |
|------|-------|
| `/` | Full-screen `<Carousel>` — slide between curated images; caption + center image links to its category |
| `/work/[slug]` | `<WorkView>` — fixed left info panel (title · `[Anup Paul — Work]` · WORKS count · ABOUT description) + horizontal full-height image strip (non-interactive). Bold `←`/`→` image scrubber sits top-right of the strip; bottom bar is category `← PREV` · `©` · `NEXT →`. Mobile: stacked. `generateStaticParams` over all categories |
| `/about` | **Centered** editorial: grayscale artist portrait → name → credential line → centered bio → borderless awards grid (faded year numeral + serif title + location, newest first) → credentials → contact |
| `/tearsheets` | PDF-style grid of press clips (placeholder) |
