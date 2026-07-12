# Cuba Kena — Malaysia Scam-Awareness Vaccine

A free, open-source, **zero-data-capture** scam-awareness site. Explore a scrollable illustrated Malaysian neighbourhood (home, wet market, café/mamak, a hidden scam office), tap the **"!"** on any scam to safely "fall for" it in a phone simulator, and learn to spot the red flags. Built for **all ages, elderly-first**. Bahasa Melayu / English / 中文 / தமிழ். *(Formerly "Semak Dulu".)*

> This is a public-good education tool. It captures nothing, impersonates no real brand, and always ends by teaching. See `CLAUDE.md` → **Non-Negotiables**.

---

## 1. Prerequisites

- **Node.js 20+** and **npm**
- **Claude Code** installed (`npm i -g @anthropic-ai/claude-code` or per current docs)
- A **fal.ai** account + API key (for generating the illustrations)

## 2. Account setup — fal.ai (image generation)

1. Create an account at **https://fal.ai** and open the dashboard.
2. Create an **API key** (Dashboard → Keys). Copy it.
3. Copy `.env.example` to `.env` and paste your key:
   ```bash
   cp .env.example .env
   # then edit .env:  FAL_KEY=your_key_here
   ```
4. Load it into your shell before running Claude Code / the asset script:
   ```bash
   export $(grep -v '^#' .env | xargs)   # macOS/Linux
   ```

You only pay per image generated (no subscription). Budget for this project is a few dollars total — see `assets.manifest.json`.

## 3. MCP setup — connect fal to Claude Code

This repo ships a project-scoped MCP config in **`.mcp.json`** that points Claude Code at fal's hosted MCP server and reads your key from the `FAL_KEY` environment variable (the key is **never committed**).

- With `FAL_KEY` exported, just open Claude Code in this folder — it will pick up `.mcp.json`.
- Verify inside Claude Code with `/mcp` — you should see `fal-ai` connected with tools like `search_models` and image generation.
- Manual alternative (if you prefer a user-scoped server):
  ```bash
  claude mcp add --transport http fal-ai \
    https://mcp.fal.ai/mcp \
    --header "Authorization: Bearer $FAL_KEY"
  ```

The MCP is for the **creative loop** (let the agent pick models and iterate). For deterministic "regenerate every asset" runs, use `npm run generate-assets` (same key).

## 4. Install & run

```bash
npm install
npm run dev        # local dev server
npm run validate   # safety + accessibility + content checks (run often!)
npm run build      # static production build
npm run generate-assets   # (re)generate illustrations via fal — needs FAL_KEY
```

## 5. How to work on it (with Claude Code)

Open this folder in Claude Code and let `CLAUDE.md` steer it. The intended loop:

1. Change something small (a scenario, a locale string, a component).
2. `npm run validate` → must pass.
3. `npm run build` → must succeed.
4. Route new copy through the **content-writer** agent, then the **safety-reviewer** agent.
5. Run `/ship-check` before calling a milestone done.

## 6. Add a new scam module

Add `content/scenarios/<id>.json` (see `docs/SCENARIO_SCHEMA.md`) + its locale keys in `content/locales/*.json`. No component changes needed.

## 7. Add an info page (auto-linked from the homepage)

Add `content/pages/<slug>.md` with frontmatter. It appears in the homepage "Learn more" list automatically.

## 8. Project layout

```
CLAUDE.md                 # binding rules for Claude Code (read first)
.mcp.json                 # fal MCP config (reads FAL_KEY from env)
assets.manifest.json      # asset list + locked illustration style block
docs/                     # ARCHITECTURE, DESIGN (elderly + Malaysia), SCENARIO_SCHEMA
content/scenarios/*.json  # scam flows (data-driven)
content/locales/*.json    # ms / en / zh / ta strings
content/pages/*.md        # info pages, auto-listed on homepage
scripts/validate.mjs      # the enforcement loop
scripts/generate-assets.mjs
.claude/agents/*.md       # content-writer, safety-reviewer subagents
.claude/commands/*.md     # /ship-check
```

## Licence & ethics

Open source. If you fork or translate: **keep the Non-Negotiables intact** (zero capture, fictional brands, scripted flows, mandatory reveal, elderly accessibility). Don't deploy any part of this against people who haven't chosen to visit it.
