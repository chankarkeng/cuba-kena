# Architecture

Static, content-driven, no backend. The whole site is generated at build time from data files, so adding a scam or a page is a **content edit**, never a code change. No server means nothing to breach and no personal data to hold — which reinforces the zero-capture guarantee. The only runtime dependency is `astro`; the interactive phone simulator is a tiny vanilla-JS island, no UI framework.

## Layers

1. **Scene hub (homepage).** One populated illustration — `public/assets/scene-neighborhood.webp`, a wide 21:9 isometric neighbourhood (home → wet market → café/mamak → hidden office) with **every scam drawn into the scene**. `src/components/SceneHub.astro` renders it in a **full-bleed, horizontally-scrollable canvas** (sized by `aspect-ratio`, broken out of `<main>` with `100vw`; the page body itself never scrolls sideways). Over it, one accessible **"!" marker** button per scenario, positioned from that scenario's `hotspot {x, y}` (percentages) and drawing the eye with a breathing ring. Tapping a marker opens that scenario's phone simulation.

2. **Phone-simulation island.** `src/components/PhoneSim.astro` — the single most safety-critical component. A generic vanilla-JS state machine (hoisted once by Astro, wires every dialog from its embedded JSON) renders a scenario's `steps` inside a fixed-height phone shell, skinned per step as the *kind* of app scammers use:
   - `messenger` — `chat` and `choice` steps (a green messaging app).
   - `apkDownload` — an install sheet ("unknown source").
   - `permissions` — an Android-style permission dialog.
   - `login` / `otp` — a fictional bank login and OTP screen.
   - `reveal` — removes the phone chrome and switches to the calm "education world".

   It holds any typed input in local DOM state only and **never** reads or transmits it — there is deliberately no capture path here. A persistent awareness label sits above the phone; a "feels wrong — stop" escape on every scam screen jumps to the reveal. Comment the *why* around every input.

3. **Scenario config** (`content/scenarios/*.json`). Pure data: the hotspot, the fictional `brand`/`loginTarget`, the ordered `steps`, the `redFlags`, the `reveal`. Loaded with `import.meta.glob` (eager) — **not** Astro content collections; `scripts/validate.mjs` is the schema gate. See `SCENARIO_SCHEMA.md`.

4. **Build-time resolution** (`src/lib/scenario.ts`). `buildSim(scenario, lang)` resolves every locale key and the `sim.*` app-UI strings into one plain, fully-localised object, which is serialized into each `PhoneSim`. The shipped island carries no lookup tables.

5. **i18n** (`content/locales/{ms,en,zh,ta}.json`). Every user-facing string is a key; `src/lib/i18n.ts` `t()`/`tree()` resolve dot-paths with **ms (Bahasa Melayu) as primary + fallback**, then the raw key. `ms` must be complete; the validator warns on parity gaps. Text is never baked into images.

6. **Info pages** (`content/pages/*.md`). Markdown + frontmatter, **one file per language** (`about.md` = en, `about.ms.md` = ms, `about.zh.md`, `about.ta.md`; same `slug`, differentiated by frontmatter `lang`). `src/components/InfoPage.astro` is the shared shell — back-to-home button, a per-page hero image (keyed by slug), and rich `.prose` styling. The homepage builds an accessible **"Learn more"** list from these, filtered to the active language and ordered by `order`.

## Astro shape (as built)

```
src/
  layouts/BaseLayout.astro          # <html lang>, skip-link, language switcher,
                                     # A−/A+ text-size (session-only, no storage), a11y styles + palette tokens
  pages/
    index.astro                     # ms homepage
    [lang]/index.astro              # en / zh / ta homepages (getStaticPaths)
    pages/[slug].astro              # ms info pages
    [lang]/pages/[slug].astro       # en / zh / ta info pages
  components/
    Home.astro                      # homepage body: heading + intro + SceneHub + "Learn more"
    SceneHub.astro                  # scrollable neighbourhood canvas + "!" markers
    PhoneSim.astro                  # the reusable sim island (vanilla JS + app skins)
    InfoPage.astro                  # shared info-page shell (back button, hero, prose)
  lib/
    i18n.ts                         # t() / tree(), ms-fallback
    scenario.ts                     # RawScenario type + buildSim() (build-time locale resolution)
```

No `src/content/config.ts` / content collections — content is globbed and validated by the standalone script instead.

## Data flow (one scenario)

```
homepage → import.meta.glob(scenarios) → buildSim(scenario, lang) → embed JSON per PhoneSim
  ↳ SceneHub places an "!" marker at scenario.hotspot {x,y}
      ↳ user taps marker → dialog.showModal()
          ↳ PhoneSim runs steps[]  (skinned per step; typed input stays in local DOM, discarded on close)
              ↳ reveal step → red flags (from scenario) + resources (from locale) + "share with family"
```

## Non-negotiable reminders that shape the architecture

- The sim has **no capture path at all** — there is deliberately no network/storage code to repurpose. Keep it that way; `scripts/validate.mjs` enforces it over `src/` and `public/`.
- Fictional brands only in scenario `brand`/`loginTarget`; real orgs only in the reveal's help resources.
- Accessibility is structural: semantic HTML, real `<button>`/`<dialog>`, meaningful `alt`, large type, high contrast, keyboard + screen-reader support, `prefers-reduced-motion`. See `DESIGN.md`.

## Assets

`assets.manifest.json` lists the illustrations with a locked style block; `docs/DESIGN.md` is the art spec. Art is generated via the fal MCP (`fal-ai/nano-banana-pro`), transparent stickers cut out with `pixelcut/background-removal`, everything converted to small WebP with `cwebp`. No text in any image. (`scripts/generate-assets.mjs` is a stale deterministic-regen helper — see CLAUDE.md; prefer the MCP flow.)
```
