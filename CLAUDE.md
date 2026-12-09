# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@memory/MEMORY.md

> If any of the files below cannot be opened, stop and tell me. Do not continue without them:
> - `AGENTS.md`
> - `memory/MEMORY.md`
> - `docs/design-system.md`
> - `docs/component-registry.md`
> - `docs/site-structure.md`
> - `CHANGELOG.md`

Work in this repository as a **product engineer and front-end designer**: own the UX, the visual system, and the code that ships it.

## Change tracking and memory protocol
Follow all rules in `AGENTS.md`. Before proposing code edits, do the Restate step: Target, Change, Untouched. If instructions are ambiguous, stop and ask. Append dated changes to `CHANGELOG.md` and record decisions in `memory/decisions.md`.

`.gitignore` excludes `*.md`, `docs/` and `CLAUDE.md`. New docs, plans, and decision logs live on disk only unless force-added, so don't assume they're in git history.

## Commands
```bash
npm ci                                   # Node 24 per .nvmrc (engines: >=18)
npm run dev                              # Vite dev server, http://localhost:5173
npm run build                            # vite-react-ssg build → pre-rendered HTML in dist/
npm run preview                          # serve dist/
npm test                                 # node --test tests/*.test.mjs
node --test tests/site-header.test.mjs   # run a single test file
node --test --test-name-pattern="portfolio sequence" tests/portfolio-flow.test.mjs   # single test
```
There is no linter or formatter configured. CI (`.github/workflows/ci.yml`) runs `npm ci`, `npm test`, and `npm run build` on pushes and PRs to `main` and `deployment`.

## How the app is built (big picture)
- **Static site generation, not a SPA entry.** `src/main.jsx` calls `ViteReactSSG({ routes })`. `src/app/App.jsx` exports the `routes` array; its default `App` component returns `null` and is unused. Every route is pre-rendered at build. Dynamic routes, such as `projects/:slug`, are only pre-rendered if listed in that route's `getStaticPaths`. A new project page needs its slug added there, or it won't exist in `dist/`.
- **SSR-safe code required.** Pages render in Node during build (`ssgOptions.mock: true`). Guard `window`, `document`, `localStorage`, and `matchMedia` behind effects (see `SectionReveal`, `ScrollToTop`, `useTheme`).
- **Layout shell:** `src/app/Layout.jsx` wraps every route with the background, `ScrollToTop`, `SiteHeader`, `<main>`, and `SiteFooter`. Theme state comes from `src/shared/theme/useTheme.js` (System/Light/Dark, stored in `localStorage` key `portfolio-theme`). Colors are CSS variables in `src/shared/theme/tokens.css`.
- **Home page** (`src/modules/home/presentation/HomePage.jsx`) mounts `Hero`, the sections inside `SectionReveal`, and `WelcomeCenter`, in a fixed order. That order is locked and asserted by `tests/portfolio-flow.test.mjs`.
- **Feature modules** (`src/modules/<feature>/`) use `domain/` (data), `application/` (hooks), and `presentation/` (JSX plus co-located CSS). Standalone routes live in `src/pages/`. The WOS case study is `src/pages/projects/wos.jsx`, selected inside `ProjectDetailPage` when `slug === 'wos'`.
- **Content pipeline:**
  - All user-facing copy lives in `src/core/constants/<module>/*Text.js` as frozen objects, re-exported from `src/core/constants/index.js`.
  - Links (email, WhatsApp, socials, WOS URLs, `siteUrl`) live in `src/core/constants/links.js`.
  - Project records live in `src/data/projects.js` (`projects` for the home showcase, `showcaseProjects` for `/projects`).
- **SEO:** each page renders `<SEO>` (`src/shared/seo/SEO.jsx`, via vite-react-ssg's `Head`). It sets title, description, canonical (`https://solithx.com…`), OG/Twitter tags, and JSON-LD. Schema builders live in `src/core/constants/seo/schemas.js`. `public/` holds a hand-maintained `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`. Update them when routes change.
- **Assets:** reference files in `public/` through `assetPath()` (`src/shared/assetPath.js`), which prefixes `import.meta.env.BASE_URL`. `VITE_BASE` sets the base for GitHub Pages project sites.
- **Deploy:** two targets exist. Vercel (`vercel.json`, rewrites all paths to `/index.html`) serves the canonical domain `solithx.com`. A GitHub Pages workflow (`.github/workflows/deploy.yml`) deploys from `main`.

## Tests are source-contract tests
`tests/*.test.mjs` do not render React. They read source files as text (`readFileSync`) and assert on markers, regexes, ordering, and constants. Renaming a component, moving a file, or rewording a constant can fail tests even when the UI is fine. When refactoring, update the matching test in the same change.

Every file in `tests/` is a `*.test.mjs` contract test (the old Playwright scripts for retired components were removed in Phase 7).

## Redesign v2 in progress (read before UI work)
The current dark-green HUD, globe, and command-center look is being replaced. The approved direction, phases, and parked decisions are in:
- `docs/superpowers/plans/2026-12-08-redesign-v2-refactor.md`, the phased plan. Phase 0 is cleanup with no visual change.
- `memory/decisions.md`, the owner's decision log.
- Mockup: https://claude.ai/artifact/LobU9yFpxtyQMK7RtEwHiE

Fixed inputs: content and section order stay. Visuals, both themes, section treatment, and motion are being replaced. There is no intro sequence (removed in Phase 7, together with `animejs`). Dash and Aero mascots stay as the v1 art on v2 tokens. Package detail pages are added (Phase 6b). Niche SEO comes in Stage 2.

Status (2026-12-09): Phases 0–8, 6b and the Stage 2 build-out (full app pages, guides, data-driven pre-rendering, generated sitemap, per-page share cards) are done on `redesign/v2-*` branches; what remains is release (merge, deploy, `npm run indexnow`) and measuring Search Console data. `npm run qa` is the Phase 8 check, `npm run seo:audit` (after a build) the SEO check; `npm run og:images` regenerates share cards after adding pages. Dependencies are down to react, react-dom, react-router-dom and react-icons. Check `docs/component-registry.md` before editing a file you think is live.

## Product direction
HX313 is Hafiz Ali Abdullah's software-engineering portfolio for potential clients and employers evaluating shipped mobile, SaaS, backend, and product-engineering work. It must stay professional, legible, accessible, and conversion-oriented. The v2 language mixes several sources:
- deckerj.com-style 3D outlined pills and colors (ink `#141414`, electric blue `#1F3DFF`)
- color-coded pastel cards
- numbered chapters
- blueprint rails
- a performance-budgeted particle background

Playful, but never a gaming UI.

## Core guardrails
- Preserve the user's uncommitted work and unrelated changes.
- **No hardcoded copy in JSX.** All user-facing text, headings, CTAs, button labels, and aria-labels come from `src/core/constants/<module>/`.
- Keep project content data-driven. Don't make unverified claims.
- Reuse real project imagery from `public/assets/` where available.
- Maintain keyboard access, visible focus, reduced-motion behavior, responsive layouts (375, 768, 1024, 1440), and semantic HTML.
- Use theme tokens. Don't scatter hardcoded colors. `src/pages/projects/projects-page.css` and `hero.css` are the known offenders.
- Keep motion purposeful. Animate transform and opacity only. Nothing continuous that can't pause off-screen.
- Verify meaningful changes with `npm test` and `npm run build`.
- Don't reintroduce the retired Astro implementation.

## Branching convention
- `main` is the stable baseline.
- `release/v<major>.<minor>.<patch>` is a release snapshot of `main` before the release cycle, not an active work branch.
- `development` is the active integration branch. Redesign work goes on `redesign/v2-*` branches cut from it.
- Follow normal GitHub review and merge conventions. Never push directly from an agent.
