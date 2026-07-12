# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> These rules are **binding**. When a request conflicts with the Non-Negotiables below, refuse and explain — do not "work around" them.

## What this project is

**Cuba Kena** ("try getting scammed — safely"; formerly "Semak Dulu") is a free, open-source **scam-awareness vaccine** for Malaysia. The homepage is one wide, scrollable illustrated neighbourhood (home → wet market → café/mamak → hidden office). Each common scam is drawn into the scene with a clickable **"!" marker**; tapping one opens a **phone simulator** that plays a short, safe, scripted walk-through of that scam from the victim's side, then **reveals** the red flags and where to get help. Primary audience: **the elderly**. Model: **prebunking / inoculation** — a safe, weakened dose so people resist the real thing.

Four languages: **ms** (Bahasa Melayu, primary) / en / zh / ta.

## Commands

```bash
npm install
npm run dev          # Astro dev server (HMR; picks next free port, usually 4321/4322)
npm run validate     # SAFETY GATE — zero-capture, fictional-brand, scenario shape, reveal, locale parity
npm run build        # static production build (output: dist/)
npm run preview      # serve the built dist/ (no HMR — rebuild to see changes)
npm run check        # validate && build
npm run generate-assets   # deterministic art regen via fal — needs FAL_KEY (but see caveat below)
```

There is no test runner and no linter — **`npm run validate` is the gate** (it is a plain-Node script, `scripts/validate.mjs`, zero deps). Run it after every change to a scenario, locale, or component. Art generation needs `FAL_KEY` exported and the fal MCP connected (see `README.md`; verify with `/mcp`).

## NON-NEGOTIABLES (safety guardrails — never violate)

These make this a vaccine and not a weapon. `npm run validate` enforces several automatically; you enforce the rest.

1. **Zero data capture.** No simulation may transmit or store anything a user types. FORBIDDEN anywhere in app source (`src/`, `public/`): `fetch()` of user input, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `<form action>`/`.submit()`, `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB`, any analytics/tracker. Typed values live only in local DOM/component state and are discarded on close. The validator scans for these; the build must show zero capture findings. (`navigator.share({title, url})` of the static page URL is allowed — no user input.)
2. **Fictional brands only.** Never name a real bank, e-wallet, shop, courier, or government agency *as the scammer or as a login target*. Use invented names — current cast: `PakejPos`, `MyCef Bank`, `GerakWang Invest`, `LuckyGift Promo`, `Coach Vincent`, `Robert Lim`, `Officer Lim`. Real institutions appear **only** in the educational "get help" resources (NSRC 997, CCID, Cyber999, Semak Mule). The fake-officer scenario must stay generic — never name a real agency (e.g. PDRM) as the caller.
3. **Scripted, not persuasive.** Scammer chat is a fixed decision-tree in scenario JSON. No live LLM free-forming persuasion, no real APK, no malware, no exfiltration code, no attacker how-to. Teach the *victim's* view and the red flags only.
4. **The reveal is mandatory.** Every scenario ends by breaking the illusion, listing red flags, and pointing to help (`resourceSet: "banking"`). A persistent amber label ("Simulasi Kesedaran — nothing you type is saved") is visible on every sim screen.
5. **Accessibility is a safety feature.** Elderly users; an unusable warning protects no one. The Accessibility rules below are requirements.

If you find yourself softening one of these to satisfy a request, stop and refuse.

## Architecture (as-built — the big picture)

**Astro, static output, no backend, no database.** The only runtime dependency is `astro` itself. Deploy target: Cloudflare Pages / Netlify. **Everything user-facing is content-driven and resolved at build time**, so the shipped JS stays tiny and there is deliberately no network/storage code to repurpose.

**Content → component pipeline (read these together to understand a change):**
- `content/scenarios/*.json` — one scam per file (schema in `docs/SCENARIO_SCHEMA.md`). Six today: `authority, parcel, qr, romance, invest, callcenter`. Loaded via `import.meta.glob` (eager) — **not** Astro content collections; the validator is the schema gate.
- `src/lib/scenario.ts` — `buildSim(scenario, lang)` resolves every locale key + the `sim.*` app-UI strings into one plain, fully-localised object at build time. That object is serialized into each `PhoneSim` as JSON; the client sim does no lookups.
- `content/locales/{ms,en,zh,ta}.json` — every string is a key. `src/lib/i18n.ts` `t()`/`tree()` resolve dot-paths with **ms as primary + fallback**, then the raw key. `ms` must always be complete; the validator warns on parity gaps.
- `content/pages/*.md` — info pages. **One markdown file per language** (`about.md` = en via frontmatter `lang`, `about.ms.md` = ms, `about.zh.md`, `about.ta.md`), same `slug`, differentiated by frontmatter `lang`. Auto-listed on the homepage "Learn more" section (filtered to the active language, ordered by `order`).

**Key components:**
- `src/components/SceneHub.astro` — the hub. Renders ONE composite illustration (`public/assets/scene-neighborhood.webp`, a 21:9 isometric neighbourhood with every scam drawn in) inside a **full-bleed, horizontally-scrollable canvas** (`aspect-ratio` sizing, breaks out of `<main>` with `100vw`). Overlays a pulsing **"!" marker button** per scenario, positioned by that scenario's `hotspot {x,y}` (% of the canvas). Clicking opens the scenario's `<dialog>`.
- `src/components/PhoneSim.astro` — **the single safety-critical island.** A generic vanilla-JS state machine (hoisted once, wires every dialog from its embedded JSON) renders a scenario's `steps` inside a fixed-height phone shell with per-app **skins** keyed off `step.type`/`step.screen`: `messenger` (chat/choice), `apkDownload`, `permissions`, `login`, `otp`, and the `reveal` (which removes the phone chrome and switches to the calm "education world"). Mock `login`/`otp` inputs are rendered but **never read or transmitted** — zero-capture by construction. A "feels wrong — stop" escape on every scam screen jumps to the reveal.
- `src/components/Home.astro` — homepage body: heading + intro + `<SceneHub>` + the "Learn more" list.
- `src/components/InfoPage.astro` — shared shell for the markdown pages: back-to-home button + a per-page hero image (keyed by slug) + rich `.prose` styling. Used by both page routes.
- `src/layouts/BaseLayout.astro` — HTML shell, skip-link, language switcher, A−/A+ text-size control (session-only, **no storage**), global a11y styles + palette tokens.

**Routing:** `src/pages/index.astro` (ms homepage) + `[lang]/index.astro` (en/zh/ta, `getStaticPaths`). Info pages: `pages/[slug].astro` (ms) + `[lang]/pages/[slug].astro` (others), both rendering `<InfoPage>`.

**Scenario schema (essentials):** each has `hotspot {x, y, scale, labelKey}`, `art`, `brand`/`loginTarget` (the fictional names shown in skins), an ordered `steps[]` (`chat` / `choice` / `screen` / `reveal`), `redFlags[]`, and a `reveal`. A `choice` option with `next: "reveal-early"` is the safe early-exit. Full spec: `docs/SCENARIO_SCHEMA.md`.

## Asset pipeline (fal MCP)

`assets.manifest.json` is the source of truth (locked `styleBlock`, `palette`, and per-asset `prompt`/`alt`/`out`). Current art direction (see `docs/DESIGN.md`, which is the evolving spec): **isometric, comic-book 2D-vector, warm golden-hour light from the top-left, no text in any image**.

The **actual working pipeline** is the fal MCP directly (not the npm script): generate with `fal-ai/nano-banana-pro` (text-to-image) → for transparent character stickers, run `pixelcut/background-removal` → convert to WebP with `cwebp` (`-resize` to keep assets small for slow-data users). Scenes convert straight to WebP. Captions never live in images — they come from locales.

⚠️ **`scripts/generate-assets.mjs` is stale/buggy** — it writes raster model output to `.svg` paths for `type:"vector"` assets and predates the current model/pipeline. Prefer the MCP flow above; fix the script before relying on `npm run generate-assets`.

## Accessibility — elderly-first (REQUIRED)

Design for a 70-year-old on an older Android phone in bright light:
- **Body ≥ 18px, primary instructions ≥ 22px, nothing below 16px.** Working A−/A+ control (scales `rem`).
- **Contrast ≥ 7:1** for body text (WCAG AAA); large UI ≥ 4.5:1. **Never colour alone** — pair with icon **and** word.
- **Tap targets ≥ 48×48px**, generous spacing, no tiny close buttons.
- **Plain language.** Short sentences. Explain any unavoidable term (OTP, APK) in one clause. ~lower-secondary reading level.
- **One idea per screen.** Predictable, linear flow. No timed disappearing content in *educational* parts (a *fake* countdown may appear inside the scam sim as a red-flag lesson).
- **Keyboard + screen-reader operable.** Semantic HTML, meaningful `alt` on every image, visible focus rings, respects `prefers-reduced-motion`, clean heading order for TTS.
- **Works on slow data.** Small WebP assets, no blocking webfonts.

Full spec: `docs/DESIGN.md`.

## The build / validation loop (every cycle)

Work in small steps. After **each** change to a sim, scenario, locale, or component:
1. `npm run validate` — must pass. Fix before continuing.
2. `npm run build` — must succeed.
3. Self-check against **Non-Negotiables** and **Accessibility**.
4. Route new/changed user-facing copy through the **content-writer** agent, then the **safety-reviewer** agent before "done".
5. Never batch many risky changes without validating between them.

Run `/ship-check` before declaring a milestone complete.

## Subagents (use them)

- **content-writer** (`.claude/agents/content-writer.md`) — writes/rewrites ALL user-facing copy for elderly readability + BM-first multilingual tone. Route scenario text, page text, and UI strings through it. It has no web access — for factual content (stats, help-lines), give it verified facts and forbid fabrication.
- **safety-reviewer** (`.claude/agents/safety-reviewer.md`) — audits every change against the Non-Negotiables + accessibility. Must approve before a milestone is "done".

## House style

- Clarity over cleverness — this repo gets forked and translated by non-experts.
- No new dependencies without a stated reason. **No trackers/analytics SDKs, ever.**
- Keep components small; **all copy in locales; all flow logic in scenario JSON.** Adding a scam or a page = adding files, not editing components.
- Comment the *why*, especially anywhere touching the safety guarantees.
- When adding a scam: add `content/scenarios/<id>.json` + its `<id>.*` keys in all four locales (ms first) + a hotspot position + art; then validate. When adding a page: add `content/pages/<slug>.md` (+ per-language files) with frontmatter (`title, slug, lang, order, summary`).
