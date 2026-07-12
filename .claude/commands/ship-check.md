---
description: Full pre-milestone check — validate, build, and run both review agents.
---

Run the complete Semak Dulu ship check and report a single PASS/FAIL summary:

1. Run `npm run validate` and show the result. Any blocker = FAIL.
2. Run `npm run build` and confirm it succeeds with no errors.
3. Invoke the **safety-reviewer** agent on everything changed since the last milestone. Include its verdict.
4. Spot-check accessibility on the key screens: base font size, contrast, tap-target size, `alt` text, keyboard operability, and that the persistent "Awareness Simulation — nothing saved" label is present on every simulation screen.
5. Confirm every user-facing string changed in this milestone exists in all four locales (`ms`, `en`, `zh`, `ta`), with `ms` complete.

End with **SHIP: PASS** or **SHIP: FAIL** and, if FAIL, a short numbered fix list. Do not declare PASS while any blocker remains.
