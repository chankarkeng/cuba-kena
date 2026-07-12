# Design & Accessibility

Two audiences, one design: **everyone**, optimised for **elderly Malaysians** who are the main scam targets. If a senior on an old phone in bright sunlight can't use it, it has failed — so accessibility here is a safety requirement, not decoration.

## Voice

Warm, calm, respectful, local. Like a trusted younger relative explaining things at the kopitiam. Never condescending, never alarmist, never makes the reader feel foolish. Reassure: "these tricks are built to fool everyone."

## Accessibility requirements (enforced)

**Type**
- Body text **≥ 18px**; primary instructions **≥ 22px**; nothing below 16px anywhere.
- A visible, working **text-size control (A− / A+)** that scales the whole UI (use `rem` + a root font-size variable).
- Generous line-height (~1.6), short line lengths, real paragraphs.

**Colour & contrast**
- Text contrast **≥ 7:1** (WCAG AAA). Large UI ≥ 4.5:1.
- **Never rely on colour alone.** Pair every colour cue with an icon *and* a word (e.g. red flag icon + "Warning" + text).

**Targets & layout**
- Tap targets **≥ 48×48px** with ≥ 8px spacing. No tiny "x" close buttons — use a big labelled "Close" / "Tutup".
- **One idea per screen.** Big primary button, clear Back/Next. Predictable, linear flow.
- No hover-only interactions. No timed disappearing content in educational parts. (A *fake* countdown may appear inside the scam simulation — as a red-flag lesson, always followed by the reveal.)

**Assistive tech**
- Semantic HTML (`<button>`, `<nav>`, `<main>`, headings in order). No div-buttons.
- Every image has meaningful `alt` (pulled from `assets.manifest.json`).
- Visible focus outlines; full keyboard operability; logical tab order; skip-to-content link.
- Respect `prefers-reduced-motion` (disable animations).
- Clean heading structure so "read aloud" / TTS works well.

**Language**
- BM-first, plus EN / 中文 / தமிழ். Obvious, large language switcher.
- Plain words; explain any unavoidable term inline.

## Malaysia visual identity

A friendly, recognisable **mamak** world — open air, plastic tables, ceiling fans, teh tarik, warm daylight; diverse everyday Malaysians (Malay, Chinese, Indian) of all ages including seniors. A mamak setting is chosen because it is the most universal and frequently visited gathering place for all races in Malaysia. Flat, bold, poster-like, high-contrast. Not photorealistic, not scary, not corporate.

**Palette** (also in `assets.manifest.json`)
- `#C1121F` festive red · `#FFD60A` gold · `#1B9C85` trust green (safe/help) · `#0B2E3B` deep navy (text/edu) · `#E8A33D` amber (caution) · `#F6F1E7` warm paper (bg)
- Use green for *safe/help*, amber/red for *scam/warning* — always with icon + text, never colour alone.

**Illustration & Image Generation Rules**
- All art generated via fal using the **locked style block** in `assets.manifest.json` so the whole cast is consistent.
- **Backgrounds (Stages):** Generate the mamak scene *without* foreground tables. This creates a clean backplate.
- **Characters (Sprites):** Generate characters **full-body (head to feet), standing**, on a solid white background for easy chroma-keying into transparent WebP files. Full-body standing sprites sit correctly on the open floor of the elevated background.
- **Lighting & Style Consistency:** Always prompt for specific lighting ("warm golden hour sunlight from the top-left, dramatic shading") so the transparent character stickers blend seamlessly into the mamak scene without looking pasted on. The background uses a **slightly elevated / higher camera angle** (three-quarter top-down) while characters are lit to match (top-left).
- **No text inside images** — captions come from locale files (keeps it translatable and screen-reader friendly).
- The scene is one background; characters are separate transparent stickers placed by hotspot coordinates.

### Detailed Image Generation Requirements

**Universal Style Block (append to all prompts):**
> "2D vector art, clean lines, comic book style, flat bold colors, thick outlines. High quality, detailed illustration."

#### 1. Background Stage (`scene-mamak.webp`)
- **Subject:** Interior of an open-air Malaysian mamak restaurant.
- **Lighting/Atmosphere:** Warm golden hour sunlight from the top-left, deep dramatic shadows casting across the floor.
- **Composition:** Wide shot from a **slightly elevated / higher camera angle** looking gently down at the floor (three-quarter top-down), so the open tiled floor fills the lower half for placing full-body standing characters. Open foreground (do NOT draw tables in the immediate foreground). Ceiling fans, patterned tiled floor, a teh tarik counter in the background.

#### 2. The Authority Character (`char-authority.webp`)
- **Subject:** A stern-looking Malaysian police officer or government official in uniform, holding a smartphone and pointing aggressively at the screen.
- **Context/Depth:** Full-body, standing (head to feet), no occluding table.
- **Lighting:** Warm golden hour sunlight from the top-left. Solid white background for easy chroma-keying.

#### 3. The Promo / Food Truck Character (`char-food-truck.webp`)
- **Subject:** A friendly, older Malaysian "uncle" wearing an apron, looking confused while pointing at a suspicious text message on his smartphone.
- **Context/Depth:** Full-body, standing (head to feet), no occluding table.
- **Lighting:** Warm golden hour sunlight from the top-left. Solid white background.

#### 4. The Investment Guru Character (`char-investment.webp`)
- **Subject:** A slick, overly-dressed young man in a sharp suit, confidently showing a rising stock chart on a tablet.
- **Context/Depth:** Standing or leaning next to a mamak table, out of place but charismatic.
- **Lighting:** Warm golden hour sunlight from the top-left. Solid white background.

#### 5. The Parcel Delivery Character (`char-parcel.webp`)
- **Subject:** A stressed delivery rider in a bright delivery jacket, holding a generic cardboard parcel and looking at their phone urgently.
- **Context/Depth:** Standing near a mamak table.
- **Lighting:** Warm golden hour sunlight from the top-left. Solid white background.

#### 6. The Romance Scam Character (`char-romance.webp`)
- **Subject:** An attractive but suspiciously overly-perfect person, smiling warmly while holding a smartphone and a single rose.
- **Context/Depth:** Full-body, standing (head to feet), no occluding table.
- **Lighting:** Warm golden hour sunlight from the top-left. Solid white background.

## The two visual worlds (pedagogy)

- **Scam world** (inside the sim): Mirrors real scam aesthetics but must feel like a premium, modern mobile OS.
  - **Modern OS Polish:** Implement glassmorphism (backdrop-filter blurs), soft drop-shadows, rounded screen corners (e.g., 34px radius), and modern status bars (like a dynamic island) rather than flat, basic CSS.
  - **Micro-animations:** Add sliding transitions for navigation and chat bubbles (fading in and sliding up) to mimic native mobile apps. Avoid instantly replacing DOM content.
  - **Typography & Colors:** Use premium web fonts (like Inter or Roboto) with properly tuned line heights instead of generic system fonts. Use rich, HSL-tailored colors and subtle patterned backgrounds to make the simulation feel highly authentic.
- **Education world** (reveal + pages): calm, clean, trustworthy, spacious. The contrast itself teaches: "notice how different a real, honest page feels."
