# Communication Style, Accessibility & Do Not

## Communication Style

- **Be concise.** No preamble, no summary of what was just done. State results directly.
- **No sycophancy.** Do not praise the question before answering it.
- **Explain deviations.** If the best implementation differs from the stated approach, say so and why — don't silently substitute.
- **Read before writing.** Before editing any file, read the relevant section. Never assume the file matches a prior conversation state.

**Recurring fixes to watch for:**
- **Font regression:** Most common past mistake — reintroducing a system font or third font family. Always verify `font-family` values in any CSS or Tailwind class written.
- **Color regression:** Do not introduce hex values outside of `globals.css`. If a color is needed, use `text-fg`, `text-fg/50`, `bg-bg`, or a permitted exception — never a raw hex in JSX.

---

## Accessibility

- All images must have meaningful `alt` attributes
- Nav must be keyboard-navigable (focus rings visible in light mode)
- Color contrast: meet WCAG AA minimum in both light and dark themes
- `<main>`, `<nav>`, `<footer>` landmarks always present
- Menu overlay: ESC closes, focus traps inside while open, body scroll locked

---

## Do Not

- Do not use UI libraries (Shadcn, MUI, Chakra, etc.)
- Do not use `<img>` — always `next/image`
- Do not add page transition animations that delay image visibility
- Do not add loading spinners — use `blur` placeholder on `next/image` instead
- Do not add social share buttons, comments, or third-party widgets (embedded feeds/scripts). Static footer profile links (Instagram, LinkedIn — inline SVG) are fine
- Do not use `console.log` in committed code
- Do not add new CSS color variables — use `--fg` opacity steps only
- Do not introduce a font other than Cormorant Garamond or Archivo
- Do not add a new page or route without a corresponding entry in `lib/gallery-data.ts` or `lib/awards-data.ts`
