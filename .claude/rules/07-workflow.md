# Workflow & Review Criteria

## Key Commands

```bash
npm run dev        # Local dev
npm run build      # Production build — run before every deploy
npm run lint       # ESLint check
npx tsc --noEmit  # Type check — run after any component changes
```

**Mandatory before any commit:** `npx tsc --noEmit && npm run lint`. Never ship type errors or lint failures.

---

## Pre-Ship Checklist

Before marking any task complete, verify in this order:

1. `npx tsc --noEmit` — zero errors
2. `npm run lint` — zero warnings
3. For UI changes: run the UI Output Workflow loop (see `09-ui-output.md`) — pixel-perfect match with reference
4. For data changes: confirm all image URLs resolve (legacy domain has dead paths)
5. For nav/layout changes: test both light and dark mode; test keyboard navigation; test mobile breakpoint

---

## How to Approach Multi-File Tasks

1. Read all affected files before writing a single line.
2. State the plan (which files change and why) before implementing.
3. Make one logical change at a time — do not bundle unrelated edits.
4. Run type-check after each component change; do not batch type errors.

---

## PR & Merge Rules

- All changes go through `npm run build` locally before push — a Vercel deploy failure is not an acceptable way to discover a build error.
- Do not push directly to `main` without a passing local build.
- Do not open a PR for a placeholder or incomplete feature — mark it with a `// TODO:` comment and note it in the PR description.
