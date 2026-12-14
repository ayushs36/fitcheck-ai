# Restoration checklist and future-chat handoff

**Current reference correction — December 12, 2026:** The user selected the installed app, verified as **1.3.2 (37)**, and clarified that build 41 never went through. Do not install build 41. Read [CURRENT-APP-REFERENCE.md](CURRENT-APP-REFERENCE.md) before continuing. Build-41 targets and checks below are historical evidence and are superseded for current phone comparison.

The original project is `/Users/ayushsharma/Developer/fitcheck-ai`; that preserved baseline remains at `eb6e18f` / 1.1.0. Current development is `/Users/ayushsharma/Developer/fitcheck-coach-restored`, branch `codex/restore-build-41`. Mobile code is in `mobile/`. The current comparison target is installed/released **1.3.2 (37)**. Builds **1.3.5 (41)** and **1.3.7 (45)** are preserved historical evidence, not replacement targets.

**Current authorization:** the user subsequently approved implementation in the separate `codex/restore-build-41` checkout. Continue from `STATUS.md`; do not repeat the initial approval request. Preserve the original checkout, Apple/EAS identifiers and recovery evidence. Publishing `codex/restore-build-41` to the existing public GitHub repository was specifically approved on November 21, along with GitHub CLI setup. Backend deployment and replacement of TestFlight remain unauthorized. The source branch is now published and independently verified; see STATUS.md. The user chose to keep raw recovery archives local for now on November 22; preserve them and do not upload them without new direction.

The user also explicitly approved notifications, photo access, and Daily Log widget installation **on the test simulator using synthetic data only**. Permission-denial paths, Settings grants, and small-widget updates have been checked; see `NATIVE-VALIDATION.md` for coverage. This does not authorize real-user cloud writes or purchases.

Read `STATUS.md` here for the absolute evidence locations, then the recovery README, `build-41/config/`, `backend/`, `web-deployment/recovered-source/`, and `comparison-summary.json` in the preserved recovery directory. Use `build-41/feature-functions/index.json` to locate relevant bytecode. Do not describe the original 1.3.5 TypeScript source as recovered.

The December 12 Apple audit, recorded December 13, is in [APP-STORE-CONNECT-INVENTORY.md](APP-STORE-CONNECT-INVENTORY.md). It is a partial archive with explicit remaining work.

Current execution status and concrete prerequisites are in [RECOVERY-READINESS.md](RECOVERY-READINESS.md). December 5 adds the undeployed deletion-contract fix, Account reminder placement/native checks, medium widget and ten-page public SSR comparison. Earlier gap descriptions below are historical checkpoints.

## Newly confirmed gaps — December 4

[BUILD41-COVERAGE.md](BUILD41-COVERAGE.md) and its 93-module index expand the earlier selected excerpts. The initial seven supported gaps were: provider-specific deletion, foreground notification handling, workout summary/highlight, free goal roadmap preview, Plus training preview, custom-program exercise reorder, and the original palette. Six have since been addressed in local source; native checks verified the previews, summary and palette. Provider-specific deletion is still unresolved; paid reorder UI, cloud navigation, actual notification delivery and exact layout parity remain unverified. The report maps evidence IDs to source and separates client gaps from the undeployed/backend limitations. A corresponding file or function name is not proof of equivalent behavior.

For provider-aware deletion, start with [ACCOUNT-DELETION-CONTRACT.md](ACCOUNT-DELETION-CONTRACT.md). Its ten offline observations establish the recovered client/backend mismatch and linked-identity case; they do not verify historical or current live deletion.

December 5: the missing provider-aware client flow/labels are restored and synthetic rejection preserves account records (275 tests; mobile TypeScript and cloud iOS export passed). The server contract is still unresolved. Native Account review is pending. Another confirmed UI gap is reminder-control placement: archived build 41 puts the card on Account; reconstructed source puts it on Today. Compare settings loading/saving and scheduling before relocating it.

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
| Reminders | Bundle + native config | Permission denial and native daily 20:00 scheduling/cancellation passed; adapter tests also cover conditions, cleanup and concurrency; still verify device delivery, weekly-ready/daily-completion integration, timezone/DST and account cleanup |
| Authentication | Apple baseline + universal auth evidence | Signed startup screen passed December 2 without prior keychain error; still verify Apple/Google/email login, redirect success/cancel, token persistence, sign-out/account switch |
| Cloud data | Schema, migrations, baseline sync | Offline writes, outbox replay, conflicts, tombstones, import confirmation, account isolation |
| Photos | Bucket/policies + backup functions | Local picker/crop and restart passed November 29; December 3 fixed and verified thumbnail recovery after container relocation, preserving image bytes; still verify cloud upload/restore, private ownership, delete; >100-file cleanup now covered by local regression tests, still undeployed |
| Plus purchase | RevenueCat functions + deployed webhook | Existing product/offering, identity matching, purchase/restore, one-time entitlement, failure handling |
| Free/Plus boundaries | Plus cards + deployed support text | Core features remain available, exact paid boundaries, access refresh after restore/sign-out |
| Account deletion | Deployed TypeScript + SQL | Recent authentication, Apple revoke, rate limit, storage cleanup, retries, local cleanup |
| Backup/reset | Baseline source and later bundle | Round-trip all supported records/settings, drafts/photos/programs/cues, version compatibility |
| Mobile website | Four recovered TSX files | Review diffs; export/diff remaining Vercel source before claiming complete web parity |
| Build 45 additions | Separate function/string deltas | Workout history, past edits, discard guards, progress navigation, billing identity; opt in individually |

## Suggested next-chat instruction

> Work in /Users/ayushsharma/Developer/fitcheck-coach-restored. Read AGENTS.md, docs/restoration/STATUS.md, RECOVERY-CHECKLIST.md and NATIVE-VALIDATION.md, plus the recovery README at the evidence path recorded in STATUS.md. Confirm the current branch and latest commit. Continue from the saved evidence; do not repeat account login or downloads already completed. The repository at ~/Developer/fitcheck-ai remains version 1.1.0. Installed/released 1.3.2 (37) is the current comparison target; builds 41 and 45 are historical evidence. Read CURRENT-APP-REFERENCE.md and APP-STORE-CONNECT-INVENTORY.md. Do not replace the phone app. Distinguish original deployed source, decoded data and reconstructed code. Implementation in the separate restoration checkout is already approved. Read STATUS.md, retain provenance, continue the outstanding checks, and do not deploy or replace the live app. Preserve bundle ID com.ayushs36.fitcheckai and EAS project ID 52e56b43-3cc7-4099-81d2-8635b55fcacd.

The archived IPAs and bytecode capture executable behavior that screenshots cannot show. Remaining unknowns are explicitly tracked above rather than left to memory.

## Source audit of in-app backup/reset — November 22

This describes the reconstructed checkout, not verified TestFlight behavior. No user data was exported, restored or reset during this source review.

| Data | Current JSON record export |
|---|---|
| Saved daily logs and workouts | Included by both local and account adapters |
| Goals/phases/reviews, programs, exercise cues and reminders | Included inside the complete settings object; unknown settings fields are retained |
| Local profile | Included in local mode; account export deliberately returns a null legacy profile |
| Unfinished Today/workout drafts | Not included |
| Progress-photo metadata and image bytes | Not included; private photo backup is a separate workflow |
| Cloud pending operations, conflicts and tombstones | Not a full workspace backup; account export contains visible fitness records |

Evidence: `mobile/src/storage/mobileStorage.ts` (`loadMobileDataBackup`, `restoreMobileDataBackup`, `clearMobileData`), `mobile/src/cloud/screenStorage.ts`, `mobile/src/cloud/accountData.ts` (`exportRecords`), and `mobile/src/screens/SettingsScreen.tsx` (`parseBackupText`).

Remaining preservation issues before treating export/reset as a recovery mechanism:

- Local pasted-backup parsing and the storage entry point now validate records/profile before any write. A verified raw snapshot precedes replacement; errors or incomplete writes trigger rollback and read-back checks. Ten synthetic regression tests pass, including program/cue/reminder preservation. Successful synthetic local restore and restart persistence passed in the native UI on November 29; rollback UI and real historical backup compatibility still need verification.
- Local reset removes active logs, workouts, settings, account and Today draft, but leaves the workout draft, photo records/files, and the new pre-restore recovery snapshots. Its confirmation and descriptive text now state these limits. A complete data-erasure flow remains separate work; do not exercise reset on real data.
- Account-mode bulk replacement/reset methods intentionally reject legacy operations. Verify the account-specific controls separately.
- Do not assume a successful JSON export means drafts or photos can be restored on another device. A future complete backup format needs explicit versioning, validation and ownership rules.

### Pre-restore recovery snapshots

The newly authored local restore helper stores snapshots under `fitcheck-mobile:before-restore:v1:<timestamp>` (with a collision suffix when necessary). Each JSON value contains `version: 1`, `createdAt` and `entries`: the four exact prior storage-key/string-or-null pairs for logs, workouts, settings and the local profile. Original malformed strings are preserved verbatim. Snapshots are verified before replacement, retained after success/failure, and never overwrite earlier snapshots. They are local recovery aids, not off-device backups, and contain personal data.

If rollback fails or the process dies during restore, preserve the whole app container first. Locate these keys through the device's supported data-export/developer recovery mechanism, inspect the intended snapshot and account context, and seek confirmation before applying old data. Do not blindly replay every snapshot or upload them to the public repository. The app does not yet provide snapshot selection/recovery UI, automatically resume interrupted imports, or coordinate every other screen's writes as one transaction. A process crash can leave partial current records despite the preserved snapshot.

## Current visual acceptance reference — December 14

Read [VIDEO-REFERENCE-2026-12-14.md](VIDEO-REFERENCE-2026-12-14.md) before UI reconstruction. It records confirmed differences against the user-supplied current-app video, including a missing Today scheduled-workout entry point. Keep this current-app comparison separate from historical build-41 bytecode parity. The private recording and newer record-count observations are not a complete data export or proof of completed billing/sync/notification workflows.
