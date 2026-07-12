# Scenario schema

A scam module is one JSON file in `content/scenarios/`. All human text is a **locale key** (looked up in `content/locales/*.json`), never literal copy. Validated by `npm run validate`.

## Top-level fields

| field | required | notes |
|---|---|---|
| `id` | ✔ | unique slug, e.g. `"qr"` |
| `titleKey` | ✔ | locale key for the module title |
| `hotspot` | ✔ | `{ "x": <0-100>, "y": <0-100>, "scale": <num>, "labelKey": "…" }` — % position of the "!" marker on the neighbourhood canvas + accessible label. `scale` is legacy from the old sprite hub; harmless. |
| `art` | – | asset path (legacy — scams are now drawn into the single composite scene, not placed as sprites). Kept for reference. |
| `difficulty` | – | `"easy" | "medium"` (used for ordering/onboarding) |
| `brand` | – | the **fictional** brand shown in the sim (messenger contact name / app name). MUST NOT be a real org (validator blocks real ones). |
| `loginTarget` | – | the **fictional** bank/platform shown on the `login`/`otp` skins. Also validated against real institutions. |
| `steps` | ✔ | ordered array of step objects (below) |
| `redFlags` | ✔ | array of `{ id, titleKey, whyKey, ruleKey }` — the teachable flags |
| `reveal` | ✔* | reveal config (or a `type:"reveal"` step). Every scenario MUST have a reveal. |

`*` a reveal must exist either as the final step (`type:"reveal"`) or as a top-level `reveal` object.

## Step types

Each step: `{ "type": "...", ... , "flag": "<redFlag id | null>" }`. `flag` links the moment to the red flag it demonstrates (used to annotate the reveal).

- **`chat`** — a scripted message. `{ "type":"chat", "from":"seller"|"user", "textKey":"…" }`
- **`choice`** — user picks an option. `{ "type":"choice", "options":[ { "textKey":"…", "next":"<stepId>", "flag":"…"|null } ] }` — a "good" option (spotting the scam) can jump early to the reveal.
- **`screen`** — a mock UI screen. `{ "type":"screen", "screen":"apkDownload"|"permissions"|"login"|"otp"|…, "flag":"…" }` — screens are visual mocks that capture nothing.
- **`reveal`** — breaks the illusion. `{ "type":"reveal", "resourceSet":"banking"|"general"|… }` — renders reassurance ("nothing saved"), the red-flag list, help resources, and a "share with family" action.

## Reveal object

```json
"reveal": {
  "resourceSet": "banking",
  "summaryKey": "food.reveal.summary"
}
```
`resourceSet` selects which help resources to show (defined in locales), e.g. NSRC **997**, Cyber999, Semak Mule, "call your bank".

## Authoring rules

- Fictional brands only in `brand` / any login target. Real orgs appear ONLY in reveal resources.
- Every `flag` used in steps must exist in `redFlags`.
- Keep steps short and the flow linear/predictable (accessibility). Give a "this feels wrong" escape choice that jumps to the reveal and praises the user.
- Add all referenced locale keys in **all four** languages (`ms` first).

See `content/scenarios/qr.json` (a full chat→install→permissions→login→otp→reveal flow) or `content/scenarios/callcenter.json` (a minimal 2-step reveal) for worked examples. `screen` values map to the `PhoneSim` app skins.
