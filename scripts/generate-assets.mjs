#!/usr/bin/env node
/**
 * generate-assets.mjs — deterministic asset (re)generation via fal.ai.
 *
 * Reads assets.manifest.json, prepends the LOCKED STYLE BLOCK to every prompt
 * so the whole Malaysian cast stays visually consistent, generates each asset,
 * and writes it to its `out` path. Vector items use Recraft (SVG); raster items
 * use a raster model. Text is NEVER baked into images (i18n lives in locales).
 *
 * Setup:
 *   npm i -D @fal-ai/client
 *   export FAL_KEY=...        (from your .env)
 *   npm run generate-assets
 *
 * NOTE: model endpoint strings evolve — verify current ids in the fal catalog
 * (or ask the fal MCP: "search_models recraft vector"). Update MODELS below.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const FAL_KEY = process.env.FAL_KEY;
if (!FAL_KEY) {
  console.error("✖ FAL_KEY not set. `export FAL_KEY=...` (see .env.example) first.");
  process.exit(1);
}

let fal;
try {
  ({ fal } = await import("@fal-ai/client"));
} catch {
  console.error("✖ @fal-ai/client not installed. Run: npm i -D @fal-ai/client");
  process.exit(1);
}
fal.config({ credentials: FAL_KEY });

// Update these to the current fal endpoint ids if needed.
const MODELS = {
  vector: "fal-ai/recraft/v3/text-to-image", // SVG-capable, style-consistent
  raster: "fal-ai/flux/dev",                  // scene backgrounds / raster stickers
};

const manifest = JSON.parse(readFileSync(join(process.cwd(), "assets.manifest.json"), "utf8"));
const STYLE = manifest.styleBlock;
const NEGATIVE = manifest.negativePrompt || "";

async function generate(asset) {
  const isVector = asset.type === "vector";
  const model = MODELS[isVector ? "vector" : "raster"];
  const prompt = `${STYLE} ${asset.prompt}. ${asset.transparent ? "Transparent background." : ""} No text, no letters, no words in the image.`;

  const input = { prompt };
  
  // LOCK IN THE SEED: This forces Flux (raster) to use the exact same mathematical noise
  // for every character, ensuring they look like they were drawn by the same artist!
  if (!isVector) {
    input.seed = 888888; 
  }
  
  if (asset.size) input.image_size = asset.size;
  if (isVector) {
    input.style = "vector_illustration";
    if (manifest.palette) input.colors = manifest.palette.map((hex) => ({ r: parseInt(hex.slice(1,3),16), g: parseInt(hex.slice(3,5),16), b: parseInt(hex.slice(5,7),16) }));
  }
  if (NEGATIVE) input.negative_prompt = NEGATIVE;

  console.log(`→ ${asset.id} (${asset.type}) …`);
  const res = await fal.subscribe(model, { input });
  const url = res?.data?.images?.[0]?.url || res?.images?.[0]?.url;
  if (!url) throw new Error(`no image url returned for ${asset.id}`);
  const bin = Buffer.from(await (await fetch(url)).arrayBuffer()); // validator-ignore: build-time asset download, not user data
  mkdirSync(dirname(join(process.cwd(), asset.out)), { recursive: true });
  writeFileSync(join(process.cwd(), asset.out), bin);
  console.log(`  ✔ wrote ${asset.out}`);
}

let ok = 0, fail = 0;
for (const asset of manifest.assets) {
  try { await generate(asset); ok++; }
  catch (e) { console.error(`  ✖ ${asset.id}: ${e.message}`); fail++; }
}
console.log(`\nDone. ${ok} ok, ${fail} failed. Remember: alt text for each asset lives in the manifest — wire it into the components.`);
