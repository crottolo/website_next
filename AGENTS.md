# Repository Guidelines

## Project Overview
Next.js App Router template for small company/personal websites (marketing pages + optional Odoo-backed login/dashboard). **One repo, one long-lived branch per site**: `main` is the Persevida SL base (Spanish copy, `lang="es"`); each brand branch forks from it and diverges independently. Branches are never merged back into each other.

| Branch | Site | Next / React | Notes |
|---|---|---|---|
| `main` | Persevida base | 15.0.3 / 19 RC | Odoo auth demo, Tailwind 3 |
| `ll-main` | LL | 15.0.3 / 19 RC | favicon, `robots.ts`, `sitemap.ts` |
| `persevida-i18n` | Persevida (experiment) | 15.0.3 / 19 RC | `next-intl` + i18n middleware |
| `rcrotti-main` | rcrotti.it | 15.5.29 / 19 | root `app/` (no `src/`), `.prettierrc`, `next.config.mjs` |
| `opponiti-main` | opponiti.com | 15.5.29 / 19 | `rcrotti-main` + branding |
| `docs-main` | — | 14.2.16 / 18 | old copy of `opponiti-main` (tip `192cf2f`), not deployed |
| `hetica` | Hetica | 15.3.2 / 19 | `next-plausible`, ESLint flat config, Tailwind 4 style |
| `persevida-main` | Persevida (prod line) | 16.0.7 / 19.2.1 | `hetica` line + Next 16 |

Before editing, check out the branch of the site you are asked to change; layout and tooling differ per branch (see table). Do not port changes across branches unless asked.

## Deployment (Coolify `cool.fl1.it`, CLI context `production`, server `cool3`)
| Coolify app | UUID | Branch | Domain |
|---|---|---|---|
| `clone-of-crottolo/website_RCROTTI` | `sokwwkg0ks8c4owkg84ko4kw` | `rcrotti-main` | https://rcrotti.it |
| `clone-of-opponiti` | `a8s8wg008owow4wcgo44kks8` | `opponiti-main` | https://opponiti.com |

- Project "Pixarts - Web Projects" / env `production`; build pack **nixpacks**, port `3000`, no custom install/build/start commands; only env var is `NIXPACKS_NODE_VERSION=22`.
- Push to the branch → redeploy. Manual: `coolify --context production deploy uuid <uuid> --force --format=json`; verify with `coolify --context production app get <uuid> --format=json` and `curl -I https://<domain>`.
- The default CLI context is `kws-gcp`: always pass `--context production`.
- **Security**: Next 14 is EOL with unpatched 2026 advisories; keep deployed branches on a patched line (≥ 15.5.29 or ≥ 16.4.5). In App Router, `metadata`/`viewport` cannot be exported from a `'use client'` file (Next 15 fails the build): keep the page a server component and move animated UI into a client component (see `components/NotFoundContent.tsx`).

## Architecture & Data Flow (`main`)
- `src/app/layout.tsx` (server): `ThemeProvider` (next-themes, `attribute="class"`, default dark) → `AuthProvider` → `SiteHeader` / page / `Footer`. Static `metadata` export.
- Auth: `LoginForm` (client) → `login()` in `src/lib/odooService.ts` (`'use server'`) → Odoo JSON-RPC `/web/database/list` (first DB) → `/web/session/authenticate` → copies Odoo `session_id` into an httpOnly cookie → `setUser` in `AuthContext` → `/dashboard`.
- `checkSession()` calls `/web/session/get_session_info` with the cookie; `logout()` calls `/web/session/destroy` and deletes the cookie.
- `src/context/AuthContext.tsx`: React Context (`user`, `loading`, `error`, `setUser`); blocks rendering with a spinner until `checkSession` resolves. No other global state, no localStorage, no API routes.
- `src/middleware.ts`: only checks `session_id` cookie **presence**; matcher `/dashboard/:path*`, `/signin`, `/register`.
- Known bugs: middleware/dashboard redirect to `/signin` but the route is `/login`; `register-form.tsx`, Google buttons and "forgot password" are not wired; `NEXT_PUBLIC_API_URL` is used server-side only (should be non-public); `console.log` of Odoo session payloads in `odooService.ts`.

## Key Directories
- `src/app/<route>/page.tsx` — routes: `/`, `about`, `features`, `pricing`, `login`, `register`, `dashboard`, `not-found.tsx`.
- `src/components/` — site components (`site-header.tsx`, `footer.tsx`, `login-form.tsx`, `theme-toggle.tsx`).
- `src/components/ui/` — shadcn primitives + custom animated ones (`hero-highlight.tsx`, `animated-sheet.tsx`, `fade-in-image.tsx`, `server-status.tsx`).
- `src/lib/` — `odooService.ts` (Odoo client, server actions), `utils.ts` (`cn()`).
- `public/` — static assets (`logo.svg`; rest are create-next-app defaults).

## Development Commands
```bash
pnpm install
pnpm dev                 # next dev --turbopack, http://localhost:3000
pnpm build && pnpm start
pnpm lint                # next lint (ESLint 8, next/core-web-vitals + next/typescript)
pnpm exec tsc --noEmit   # typecheck (no script defined)
```
Env: `NEXT_PUBLIC_API_URL` = Odoo base URL (only needed for login/dashboard). No `.env.example`; `.env*` is gitignored.

## Code Conventions & Common Patterns
- TypeScript strict; import via `@/*` → `src/*`.
- Files kebab-case (`login-form.tsx`); exception `context/AuthContext.tsx`. Components are PascalCase **named** exports; route pages use **default** exports.
- `'use client'` only where hooks/animation are needed; Odoo calls go through `'use server'` functions in `src/lib/odooService.ts`, never `fetch` from client components.
- Styling: Tailwind utilities + shadcn tokens (`bg-background`, `text-muted-foreground`, `border-border`); merge with `cn()`; variants with `class-variance-authority`. Theme colors are HSL CSS variables in `src/app/globals.css` (`:root` / `.dark`, primary green). Add shadcn components with `pnpm dlx shadcn@latest add <name>` (`components.json`: new-york, stone, lucide).
- Animation: `framer-motion`; icons: `lucide-react`.
- Error handling: `try/catch` + `console.error`; server functions return `null`/`false` or throw `Error('Login failed: …')`; client shows the message from local state.
- No formatter on `main` (quotes/semicolons are mixed): match the surrounding file. `rcrotti-main`/`opponiti-main` have `.prettierrc`.
- Site copy is in Spanish on `main`; keep the branch's language.

## Important Files
- `src/app/layout.tsx` — providers, fonts (Inter), SEO metadata.
- `src/lib/odooService.ts` — all backend I/O.
- `src/middleware.ts` — route guard.
- `next.config.ts` — `images.remotePatterns: [{ hostname: '**' }]` (any remote image host).
- `tailwind.config.ts` — shadcn colors, `addVariablesForColors` and `bg-dot-thick` plugins (use `tailwindcss/lib` internals; breaks on Tailwind 4).
- `README.md` — stale (says Next 14, repo `persevida_website`); `package.json` name `test_cursor_composer` is a leftover.

## Runtime/Tooling Preferences
- Node + **pnpm** only (`pnpm-lock.yaml`); do not add npm/yarn lockfiles.
- No `engines`/`packageManager` field; Coolify nixpacks picks Node from defaults.
- React 19 RC with `@types/react` 18 on `main`: expect type friction; prefer upgrading to stable React 19 + matching types when touching deps.

## Testing & QA
- No test framework, no CI, no pre-commit hooks.
- Minimum gate before pushing a deploy branch: `pnpm lint && pnpm exec tsc --noEmit && pnpm build`.
- After a push to a deployed branch, confirm the Coolify deployment finished and the domain returns HTTP 200.
