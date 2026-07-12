#!/usr/bin/env node
/**
 * validate.mjs — the safety/quality enforcement loop for Cuba Kena.
 *
 * Run: `npm run validate` (or `node scripts/validate.mjs`)
 * Exits non-zero if any BLOCKER is found, so it can gate builds/CI.
 *
 * Checks:
 *  1. ZERO CAPTURE   — no network/storage/exfiltration APIs in app source.
 *  2. FICTIONAL BRAND — no real bank/e-wallet names used as scam login targets.
 *  3. SCENARIO SHAPE  — each scenario has hotspot, steps, redFlags, a reveal.
 *  4. LOCALE PARITY   — every key in the primary locale exists in all locales.
 *  5. REVEAL PRESENT  — each scenario's steps include a reveal.
 *
 * This file has NO dependencies — plain Node 20+.
 */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const ROOT = process.cwd();
const problems = [];
const warnings = [];
const blocker = (m) => problems.push(m);
const warn = (m) => warnings.push(m);

/* ----------------------------------------------------------------------- */
/* 1. ZERO-CAPTURE SCAN                                                     */
/* ----------------------------------------------------------------------- */
// Forbidden anywhere in app source. These are the ways user input could be
// transmitted or persisted. The simulation must capture NOTHING.
const FORBIDDEN = [
  { re: /\bfetch\s*\(/, label: "fetch()" },
  { re: /XMLHttpRequest/, label: "XMLHttpRequest" },
  { re: /navigator\.sendBeacon/, label: "sendBeacon" },
  { re: /new\s+WebSocket/, label: "WebSocket" },
  { re: /\blocalStorage\b/, label: "localStorage" },
  { re: /\bsessionStorage\b/, label: "sessionStorage" },
  { re: /document\.cookie/, label: "document.cookie" },
  { re: /\bindexedDB\b/, label: "indexedDB" },
  { re: /<form[^>]*\saction=/i, label: "<form action=...>" },
  { re: /\.submit\s*\(\s*\)/, label: ".submit()" },
  { re: /googletagmanager|google-analytics|gtag\(|mixpanel|segment\.com|hotjar/i, label: "analytics/tracker" },
];
// Directories that hold shipped app code. Scanned if present.
const CODE_DIRS = ["src", "public"];
const CODE_EXT = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".astro", ".vue", ".svelte", ".html"]);

function walk(dir, cb) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name === ".astro" || name.startsWith(".git")) continue;
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) walk(p, cb);
    else cb(p);
  }
}

let scanned = 0;
for (const d of CODE_DIRS) {
  walk(join(ROOT, d), (file) => {
    if (!CODE_EXT.has(extname(file))) return;
    // allow this validator's own patterns; skip scripts/ (tooling, not shipped)
    if (file.includes(`${join(ROOT, "scripts")}`)) return;
    scanned++;
    const text = readFileSync(file, "utf8");
    text.split("\n").forEach((line, i) => {
      // ignore lines explicitly marked as an intentional doc/comment example
      if (/validator-ignore/.test(line)) return;
      for (const f of FORBIDDEN) {
        if (f.re.test(line)) {
          blocker(`ZERO-CAPTURE: "${f.label}" found in ${file}:${i + 1} — user input must never be sent or stored.`);
        }
      }
    });
  });
}

/* ----------------------------------------------------------------------- */
/* 2. FICTIONAL-BRAND SCAN (scenarios)                                      */
/* ----------------------------------------------------------------------- */
// Real institutions must NEVER be the scam's login/payment target. They may
// appear only in a scenario's `reveal.resources` (help info). This list is a
// safety net, not exhaustive — extend it.
const REAL_BRANDS = [
  "maybank", "cimb", "public bank", "rhb", "hong leong", "ambank", "bank islam",
  "bank rakyat", "bsn", "ocbc", "uob", "hsbc", "affin",
  "touch 'n go", "touch n go", "tng", "grabpay", "boost", "shopeepay", "bigpay",
  "shopee", "lazada", "grab", "foodpanda", "pos laju", "poslaju", "j&t", "dhl", "ninjavan",
  "lhdn", "pdrm", "bnm", "jpj", "kwsp", "epf",
];
const scenarioDir = join(ROOT, "content", "scenarios");
const scenarios = [];
if (existsSync(scenarioDir)) {
  for (const f of readdirSync(scenarioDir)) {
    if (extname(f) !== ".json") continue;
    let data;
    try {
      data = JSON.parse(readFileSync(join(scenarioDir, f), "utf8"));
    } catch (e) {
      blocker(`SCENARIO: ${f} is not valid JSON — ${e.message}`);
      continue;
    }
    scenarios.push({ file: f, data });

    // brand fields that represent what the scam impersonates / logs into
    const brandFields = [data.brand, data.loginTarget, data.impersonates]
      .filter(Boolean)
      .map((x) => String(x).toLowerCase());
    for (const b of REAL_BRANDS) {
      if (brandFields.some((v) => v.includes(b))) {
        blocker(`FICTIONAL-BRAND: scenario ${f} uses real brand "${b}" as the scam target. Use an invented name.`);
      }
    }

    /* --- 3. SCENARIO SHAPE --- */
    if (!data.id) blocker(`SCENARIO: ${f} missing "id".`);
    if (!data.hotspot || typeof data.hotspot.x !== "number" || typeof data.hotspot.y !== "number")
      blocker(`SCENARIO: ${f} missing valid hotspot {x,y}.`);
    if (!Array.isArray(data.steps) || data.steps.length === 0)
      blocker(`SCENARIO: ${f} has no steps[].`);
    if (!Array.isArray(data.redFlags) || data.redFlags.length === 0)
      warn(`SCENARIO: ${f} has no redFlags[] — the lesson needs them.`);

    /* --- 5. REVEAL PRESENT --- */
    const hasReveal =
      (Array.isArray(data.steps) && data.steps.some((s) => s && s.type === "reveal")) ||
      !!data.reveal;
    if (!hasReveal)
      blocker(`REVEAL: scenario ${f} has no reveal — every scam MUST end by breaking the illusion and teaching.`);
  }
} else {
  warn("No content/scenarios/ directory yet — add scenario JSON to begin.");
}

/* ----------------------------------------------------------------------- */
/* 4. LOCALE PARITY                                                         */
/* ----------------------------------------------------------------------- */
const localeDir = join(ROOT, "content", "locales");
const PRIMARY = "ms"; // Bahasa Melayu is primary and must be complete.
function flatten(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = true;
  }
  return out;
}
if (existsSync(localeDir)) {
  const locales = {};
  for (const f of readdirSync(localeDir)) {
    if (extname(f) !== ".json") continue;
    const lang = f.replace(".json", "");
    try {
      locales[lang] = flatten(JSON.parse(readFileSync(join(localeDir, f), "utf8")));
    } catch (e) {
      blocker(`LOCALE: ${f} invalid JSON — ${e.message}`);
    }
  }
  if (!locales[PRIMARY]) {
    warn(`LOCALE: primary locale "${PRIMARY}.json" not found yet.`);
  } else {
    const primaryKeys = Object.keys(locales[PRIMARY]);
    for (const [lang, keys] of Object.entries(locales)) {
      if (lang === PRIMARY) continue;
      const missing = primaryKeys.filter((k) => !keys[k]);
      if (missing.length)
        warn(`LOCALE: "${lang}" missing ${missing.length} key(s) present in ${PRIMARY} (e.g. ${missing.slice(0, 3).join(", ")}).`);
    }
  }
} else {
  warn("No content/locales/ directory yet.");
}

/* ----------------------------------------------------------------------- */
/* REPORT                                                                   */
/* ----------------------------------------------------------------------- */
console.log(`\nCuba Kena validator — scanned ${scanned} source file(s), ${scenarios.length} scenario(s).\n`);
if (warnings.length) {
  console.log("⚠  WARNINGS:");
  warnings.forEach((w) => console.log("   - " + w));
  console.log("");
}
if (problems.length) {
  console.log("✖  BLOCKERS (must fix):");
  problems.forEach((p) => console.log("   - " + p));
  console.log(`\n${problems.length} blocker(s). Failing.\n`);
  process.exit(1);
}
console.log("✔  All blockers clear. Zero-capture, fictional-brand, scenario, and reveal checks passed.\n");
