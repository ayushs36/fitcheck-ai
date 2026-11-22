# Restoration checklist and future-chat handoff

The original project is `/Users/ayushsharma/Developer/fitcheck-ai`; that preserved baseline remains at `eb6e18f` / 1.1.0. Current development is `/Users/ayushsharma/Developer/fitcheck-coach-restored`, branch `codex/restore-build-41`. Mobile code is in `mobile/`. The parity target is TestFlight **1.3.5 (41)**. Build **1.3.7 (45)** is separate evidence, not an automatically selected replacement.

**Current authorization:** the user subsequently approved implementation in the separate `codex/restore-build-41` checkout. Continue from `STATUS.md`; do not repeat the initial approval request. Preserve the original checkout, Apple/EAS identifiers and recovery evidence. Publishing `codex/restore-build-41` to the existing public GitHub repository was specifically approved on November 21, along with GitHub CLI setup. Backend deployment and replacement of TestFlight remain unauthorized. See STATUS.md for whether publication actually succeeded.

The user also explicitly approved notifications, photo access, and Daily Log widget installation **on the test simulator using synthetic data only**. Permission-denial paths, Settings grants, and small-widget updates have been checked; see `NATIVE-VALIDATION.md` for coverage. This does not authorize real-user cloud writes or purchases.

Read `STATUS.md` here for the absolute evidence locations, then the recovery README, `build-41/config/`, `backend/`, `web-deployment/recovered-source/`, and `comparison-summary.json` in the preserved recovery directory. Use `feature-functions/index.json` to locate relevant bytecode. Do not describe the original 1.3.5 TypeScript source as recovered.

## Areas requiring parity verification

| Area | Saved evidence | Verification before declaring restored |
|---|---|---|
| Core logs and drafts | Git source, compiled bundles | Blank/zero values, edit/delete, dates/timezones, draft recovery |
| Trends/goals/reviews | Git utilities, bundle functions/text | Rolling vs completed-week calculations, phases, targets, body measurements |
| Programs | Exact JSON/CSV and named functions | Five templates, custom validation, saving/selection, scheduled day, draft creation, adherence/progression |
| Workout logging | Git baseline and later bundle | Sets/RIR/warm-ups/bodyweight/form focus, rest timing, save/summary, repeat exercise targets |
| Exercise assistance | Recovered alternatives and cue functions | Normalization, fallback muscle group, excluding current exercise, persisted user cues |
| Lifting tools | Selected disassembly | Unit rounding, empty/invalid input, bar weight, plate availability, warm-up deduplication |
| Progress/CSV | Bundle functions and literals | Estimated 1RM, rep/volume records, comparable sets, CSV escaping/ordering |
| Daily completion | Four-field function + widget JavaScript | Completion updates, day rollover, deep link, small/medium widget layout |
| Reminders | Bundle + native config | Permission denial, selected times/days, changes/cancellation, timezone behavior |
| Authentication | Apple baseline + universal auth evidence | Apple/Google/email, redirect success/cancel, token persistence, sign-out/account switch |
| Cloud data | Schema, migrations, baseline sync | Offline writes, outbox replay, conflicts, tombstones, import confirmation, account isolation |
| Photos | Bucket/policies + backup functions | Durable files, upload/restore, private ownership, delete; >100-file cleanup now covered by local regression tests, still undeployed |
| Plus purchase | RevenueCat functions + deployed webhook | Existing product/offering, identity matching, purchase/restore, one-time entitlement, failure handling |
| Free/Plus boundaries | Plus cards + deployed support text | Core features remain available, exact paid boundaries, access refresh after restore/sign-out |
| Account deletion | Deployed TypeScript + SQL | Recent authentication, Apple revoke, rate limit, storage cleanup, retries, local cleanup |
| Backup/reset | Baseline source and later bundle | Round-trip all supported records/settings, drafts/photos/programs/cues, version compatibility |
| Mobile website | Four recovered TSX files | Review diffs; export/diff remaining Vercel source before claiming complete web parity |
| Build 45 additions | Separate function/string deltas | Workout history, past edits, discard guards, progress navigation, billing identity; opt in individually |

## Suggested next-chat instruction

> Work in /Users/ayushsharma/Developer/fitcheck-coach-restored. Read AGENTS.md, docs/restoration/STATUS.md, RECOVERY-CHECKLIST.md and NATIVE-VALIDATION.md, plus the recovery README at the evidence path recorded in STATUS.md. Confirm the current branch and latest commit. Continue from the saved evidence; do not repeat account login or downloads already completed. The repository at ~/Developer/fitcheck-ai remains version 1.1.0. TestFlight 1.3.5 (41) is the parity target; 1.3.7 (45) is separate. Distinguish original deployed source, decoded data and reconstructed code. Implementation in the separate restoration checkout is already approved. Read STATUS.md, retain provenance, continue the outstanding checks, and do not deploy or replace the live app. Preserve bundle ID com.ayushs36.fitcheckai and EAS project ID 52e56b43-3cc7-4099-81d2-8635b55fcacd.

The archived IPAs and bytecode capture executable behavior that screenshots cannot show. Remaining unknowns are explicitly tracked above rather than left to memory.
