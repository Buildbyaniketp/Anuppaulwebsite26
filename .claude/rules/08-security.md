# Security Policies & Non-Negotiables

## Secrets

- Never commit `.env`, `.env.local`, API keys, tokens, or credentials of any kind.
- No hardcoded secrets anywhere in source — not even in comments.
- `next.config` `remotePatterns` is the only approved place for external domain allowlisting.
- Never modify `next.config.ts` `remotePatterns` to allow a wildcard domain (`**`) — be specific.

## Client-Side Safety

- No user input is collected on gallery/portfolio pages — no sanitization surface exists there.
- The contact email is rendered as a `mailto:` link only — never processed server-side.
- Do not add forms, comment boxes, or any user-input fields without explicit instruction.

## Third-Party Scripts

- No analytics, tracking pixels, ad networks, or embedded social widgets/feeds are **bundled in source or shipped by default**. Period. (Static social *profile* links — plain `<a target="_blank">` with inline SVG, no third-party script — are allowed, e.g. the footer's Instagram/LinkedIn icons.)
- **One owner-controlled exception:** the CMS "Header scripts" field (Site Content → Scripts & SEO), injected at runtime via `components/HeaderScripts.tsx`, lets the *site owner* opt into their own analytics/verification tags (e.g. Google Analytics, Search Console). It is **empty by default** — the codebase itself contains no trackers, and none ship unless the owner deliberately enters a snippet in WordPress. Never hardcode an analytics/third-party script in source; the field is the only sanctioned path.
- If a package is added, audit it first: check bundle size impact (`npm run build` output) and verify it has no runtime network calls to third parties.

## Never Rules

- Never run `rm -rf` on any project directory without explicit user confirmation.
- Never `git push --force` to `main`.
- Never skip `npx tsc --noEmit` before shipping — the CI gate is not a substitute for local verification.

## Error Handling & Logging

- Do not `console.log` in committed code — use `console.error` only in error boundaries, and only in development (`process.env.NODE_ENV === 'development'`).
- Do not expose stack traces or internal paths in any user-visible UI.
