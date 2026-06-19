# Coding Standards & Conventions

## TypeScript

- Strict mode. No `any` — use `unknown` and narrow, or define a type in `lib/types.ts`.
- Prefer `interface` over `type` for object shapes; `type` for unions/aliases.
- Always pass explicit return types on exported functions and component props.

## React / Next.js

- Use `'use client'` only when strictly necessary (event handlers, `localStorage`, hooks). Keep pages Server Components by default.
- No `useEffect` for data fetching — use async Server Components or `generateStaticParams`.
- Gallery image data lives in `lib/gallery-data.ts` as typed arrays — not hardcoded in JSX.
- Slug-based routing for all portfolio categories — adding a new project = adding an entry to the data file, never touching page components.

## Styling

- Tailwind for everything it can express. Inline `style` is allowed **only** for values Tailwind can't express — computed carousel transforms, `backdropFilter`, per-item `animationDelay`, and dynamic pixel offsets.
- No CSS files except `globals.css` (tokens, keyframes, base resets).
- No `!important`. If a style isn't applying, fix the specificity, don't force it.
- Do not add new CSS color variables — use `--fg` opacity steps only (`text-fg/50`, `text-fg/40`, `text-fg/25`).
- Do not introduce a font other than Cormorant Garamond or Archivo.

## Naming

- Components: PascalCase (`WorkView.tsx`)
- Utilities / data files: camelCase (`gallery-data.ts`)
- CSS custom properties: kebab-case (`--font-archivo`)
- Tailwind config keys: camelCase (`fontDisplay`)

## Commit Format

```
type(scope): message
```

Examples: `feat(nav): add keyboard ESC close for menu overlay` · `fix(carousel): correct wheel-lock timing at 650ms`

Types: `feat`, `fix`, `style`, `refactor`, `chore`, `docs`. Subject under 72 characters. No period at end.

## Tests

No test suite currently. Type checking (`npx tsc --noEmit`) is the primary correctness gate. Do not add a test framework without explicit instruction.
