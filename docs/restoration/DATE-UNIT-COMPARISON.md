# Build 41 calendar and weight helper comparison

Reviewed December 5, 2026 against source commit `af97fd3`. No application files changed. Static comparison of factories 676/677 and all six exported helpers found no discrepancy in their represented operations and branches. The full decoded instruction input hash and current source hashes are recorded in `validation/date-units-2026-12-05/probes.json`.

| Function ID | Helper | Recovered behavior matched by source |
|---|---|---|
| 4623 | getTodayKey | Defaults to a new Date; uses local year/month/day, pads month/day with zero, joins with hyphens. Does not use a UTC ISO date. |
| 4624 | formatReadableDate | Parses the supplied date with local `T12:00:00`, then calls the runtime default locale with short month and numeric day/year. |
| 4625 | getWeightUnitLabel | Exact `metric` comparison selects kg; every other value selects lb. |
| 4626 | convertWeightFromLbs | Divides by 2.20462 for metric; otherwise returns the input without rounding. |
| 4627 | parseWeightToLbs | Uses Number coercion, rejects non-finite or trimmed-empty input, optionally multiplies by 2.20462, then rounds pounds to one decimal. The helper does not reject negative/zero values or Number-compatible exponent/hexadecimal strings. |
| 4628 | formatWeightFromLbs | Rejects non-number/non-finite input with an empty string; converts if metric, rounds to one decimal, then stringifies. |

All **48 targeted assertions passed** against the unchanged TypeScript after TypeScript transpilation in an isolated Node VM. The checks cover input rejection, metric conversion, rounding/negative zero, permissive Number inputs, and local dates in UTC, America/Chicago, Asia/Tokyo and Pacific/Honolulu. Dates include year rollover, leap day, and instants around the Chicago spring/fall transitions. These assertions are separate from the 286-test application suite.

This is a static executable/source comparison plus host-runtime probes. It does not execute the original Hermes bundle, certify locale output on iOS, validate dates at every caller, or verify reminder delivery, background refresh, clock changes, storage, coaching or entire-app parity. No new input restrictions were added: caller-level validation remains a separate review.
