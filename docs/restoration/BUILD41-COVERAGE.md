# Build 41 coverage audit

**Current reference correction — December 12, 2026:** The user selected the installed app, verified as **1.3.2 (37)**, and clarified that build 41 never went through. Do not install build 41. Read [CURRENT-APP-REFERENCE.md](CURRENT-APP-REFERENCE.md) before continuing. Build-41 targets and checks below are historical evidence and are superseded for current phone comparison.

Updated December 4, 2026. Target: TestFlight **1.3.5 (41)**. Source compared: recovery commit `3dd94ae`. This report inventories executable evidence and identifies differences; it does not certify complete reconstruction or live-service behavior.

## Latest local verification — December 5

[RECOVERY-READINESS.md](RECOVERY-READINESS.md) supersedes earlier status descriptions below: the backend mismatch has a tested local fix, still undeployed; linked Apple identities retain revocation requirements. Reminder controls are now on Account/Settings and their native persistence/cancellation is verified. Medium-widget rendering and touch-to-open passed in the simulator. The wider semantic comparison and live/physical checks remain open. There are 286 passing tests; this is not a feature-completeness percentage.

## Account follow-up — December 5

The initial seventh gap's client pieces are now restored: verified provider metadata, standard deletion flow, provider dispatch and generic account labels. **275 tests**, mobile TypeScript and cloud iOS export pass. Synthetic rejection paths preserve records and pending edits. The backend contract mismatch is unresolved, so this is not a completed non-Apple deletion feature. See ACCOUNT-DELETION-CONTRACT.md for exact provenance and validation.

Further renderer inspection found a confirmed placement difference: function 6753 constructs `RemindersAndWidgetCard` at offsets 2282021–2282047 inside Account, passing `settings` and `onSaved`. In the current source, TodayScreen renders the available reminder controls and CloudAccountScreen does not. The controls are implemented, but original navigation and layout are not reproduced. This finding is additional to the initial seven; the full semantic review remains open. No native UI verification is claimed for the December 5 changes.

## Implementation follow-up — December 4

Six of the seven supported source gaps identified below have now been addressed in the reconstruction: the exact palette, foreground notification handler, workout-completion sheet/highlight, both Plus previews, and custom-program exercise reordering. The findings below describe comparison commit `3dd94ae`; keep that historical evidence rather than confusing it with the latest source.

The full suite now passes **262 tests** and mobile TypeScript passes. A signed local-only simulator build compiled and installed with all seven prior storage values and photo bytes unchanged. Native UI checks verified both free previews, the teal palette, the retained photo, and a successful workout-summary modal/dismissal with one exercise, one working set and the expected 9×135 versus 8×135 improvement highlight. The original workout and daily logs remain preserved. See `validation/interface-2026-12-04/`.

The recovered highlight compares the **maximum reps × load of an eligible set**, not summed volume; it filters warm-up, bodyweight and form-focus sets, matches workout type exactly and exercise name after trim/lowercase, and uses the first matching historical exercise. Summary working-set counts exclude warm-ups only. Six dedicated tests cover these distinctions. The notification handler's exact four presentation flags are covered by an additional regression that failed before the restoration.

Remaining limits: layouts are reconstructed, not pixel-matched; paid custom-plan reordering has not been UI-tested, and paid account navigation has not been exercised. No Plus bypass was added. Foreground notification presentation is unit-verified, not delivery-tested. **Provider-specific deletion remains unresolved** because the recovered client and deployed server contracts disagree; no deletion or backend deployment occurred. Starter-plan browsing presentation and the wider module-by-module parity review also remain open.

The follow-up [account deletion contract audit](ACCOUNT-DELETION-CONTRACT.md) reproduces the backend mismatch offline, including linked identities, and records the recovered generic account-email fallback. This makes the remaining provider-aware gap concrete without changing or weakening the server contract.

## What is now indexed

The preserved IPA contains 163 ZIP entries, including 109 files, the app executable/resources, exact Hermes bundle and the `com.ayushs36.fitcheckai.ExpoWidgetsTarget` extension. No `.map` source-map file is embedded. Complete archive and extracted resource inventories remain private with the original evidence; see BUILD-CONTENTS.md.

A fresh decoding of the preserved Hermes bundle validated all **16,170 function boundaries/names** and exactly matched the previously decoded instructions. All 16,170 functions are reachable through global function-definition edges when closures, generators and class constructors are included. This is structural reachability, not proof that every function executes.

The reviewed first-party selection contains **93 module factories and 1,595 associated functions**, including generated wrappers and anonymous callbacks. The other **14,575 functions** remain preserved in the full original index/disassembly and are primarily runtime/dependency code. This selection is based on app-specific module bodies, exports, names and constants; it does not prove there is no unidentified app logic elsewhere. Counts are not feature counts or percentages of recovered functionality.

- `build41-module-map.json`: reviewed module-to-source navigation, including known gaps.
- `validation/coverage-2026-12-04/module-index.json`: every selected function ID, name and disassembly line range, plus direct string IDs and input hashes.
- `tools/build41_coverage.py`: reproducible closure/generator/class traversal; validates IDs, module roots, disjoint membership and mapped source-file existence.
- `tools/decode_hermes98.py`: regenerate decoded instructions from the preserved bundle. Run the index tool with `BUILD_DIR INSTRUCTIONS_JSON OUTPUT_JSON`. Originals are read-only inputs.

The earlier 60 selected function excerpts remain useful, but they were never the complete app. This audit found features outside that selection. Identical function names or a mapped source file do not establish matching implementation.

## Coverage by area at comparison commit 3dd94ae

| Area | Build evidence and corresponding source | Current state |
|---|---|---|
| Startup/navigation/design | Factories 579, 580, 656; App, BottomTabs, colors | Startup and five tabs tested; exact palette differs; general visual parity unverified |
| Local account/onboarding | 657, 681; account and onboarding screens | Synthetic setup/relaunch tested; all original edge cases not compared |
| Local storage/drafts/backups | 661–662, 669–671, 759 | Source mapping complete; backup validation/rollback are new safeguards; drafts/photos excluded from JSON exports |
| Today/daily completion | 679, 821–824 | Log save, four-field completion, draft/widget updates tested selectively |
| Goals/phases/protein | 672, 674–677, 680 | Source present; exact calculations/date/unit edge cases need semantic comparison |
| Progress/charts/history/coaching | 682–693, 754–758 | Source present; Plus preview missing; charts/reviews are not fully parity-tested |
| Photos | 694, 706–707 | Local picker/storage/restart/update relocation tested; real cloud upload/restore unverified |
| Reminders/widget | 760–761, 825–826 | Daily native schedule/cancel and small-widget update tested; foreground handler missing; delivery/timezones/medium layout remain unverified |
| Training/composer/analytics | 935–942, 944–949 | Core logging tested; exact save summary/highlight and Plus preview differ; complete workout edge cases unverified |
| Programs | 934, 943 | Exact template data recovered; reconstructed CRUD/planning present; custom exercise reordering missing |
| Authentication/account session | 950, 957, 965, 1003, 1012–1014, 1018 | Signed startup tested; completed Apple/Google/email auth, callback/session/offline behavior unverified |
| Sync/import/conflicts | 968–973, 1004–1008, 1010 | Baseline/reconstructed source and synthetic tests; real-account conflict/isolation tests pending |
| Billing/Plus | 974, 1011 | Reconstructed billing and gates; offering/purchase/restore not validated against an App Store sandbox |
| Account deletion | 966–968, 1003, 1009 | Build has Apple and standard flows; current reconstruction only selects Apple; recovered server is Apple-only; no destructive live test performed |
| Native configuration/assets | IPA/config inventories and embedded widget | Original IDs retained; Xcode 27 scene compatibility is newly authored; exact historic native project/lockfile unavailable |
| Backend/website | Separate deployed evidence, not inside mobile Hermes | Eight deployed function TS files and four website page TSX files preserved; they are not proven historical build-41 server/web source |

## Confirmed reconstruction gaps

These are directly supported differences, not guesses about what changed between GitHub 1.1.0 and version 1.3.7.

1. **Provider-specific account deletion.** Build function 6558 (`runStandardAccountDeletion`), generator 11358, and account-screen callback 15987 show a distinct standard flow. Callback 15987 reads `session.provider`, branches on `apple`, and calls either Apple confirmation or the standard flow with a verified remote adapter. Current `accountDeletionFlow.ts` has only the Apple flow; `CloudAccountScreen.tsx` always invokes it, and `session.ts` does not expose the recovered provider field. The recovered deployed handler independently requires an Apple subject and authorization code. Therefore adding the client function alone cannot establish working Google/email deletion. Resolve the client/server contract, preserve authenticated identity and explicit confirmation, test with synthetic adapters first, and obtain deployment authorization before changing the live backend. No claim is made that the standard flow succeeded in the historical production backend.

2. **Foreground notifications.** Factory 761 registers a notification handler; function 5689 / generator 11127 returns `shouldShowBanner: true`, `shouldShowList: true`, `shouldPlaySound: false`, `shouldSetBadge: false`. The current native adapter schedules requests but does not install this handler. Scheduling/cancellation tests do not cover foreground presentation. Restore the exact handler behavior and verify it separately from OS delivery timing.

3. **Workout-completion sheet and highlight.** Factory 941 / function 6466 renders a Modal summary with duration, exercise count, working-set count and highlight. Function 6455 computes a comparable-working-set highlight and is used by Training. Current Training uses an alert showing duration; it has no `WorkoutSummarySheet` or equivalent highlight calculation. Restore the summary and carefully reproduce comparable-set rules before asserting equivalence.

4. **Free Plus goal preview.** Factory 758 / function 5678 exposes current trend, remaining weight/weekly pace and a Plus call to action. Current Progress only renders the paid roadmap for `hasPlus`; the preview is absent. This is a presentation/gating gap; it does not justify granting paid access.

5. **Plus training preview.** Factory 942 / function 6467 contains a sample-plan preview and membership action. Current Training uses a simpler generic Plus card. Both advertise Plus, but layout/content are not the same recovered interface.

6. **Custom-plan exercise reordering.** Factory 943, renderer 11319, includes Move up / Move down actions. Current `TrainingProgramsCard.tsx` supports adding/removing/editing exercises but has no reorder controls. The ordinary workout composer has its own reordering and must not be confused with the custom-plan editor. Starter-plan selection and browsing presentation also differ; core template data is preserved.

7. **Exact color palette.** Factory 656 contains the original palette. Current source retains baseline colors. Nine of eleven values differ: background, muted surface, text, muted text, border, primary, primary-soft, success and warning. Surface white and danger match. The exact recovered values are recorded in `findings.json`; restore deliberately with a visual check. This finding does not establish complete layout parity.

The above list is a confirmed minimum. Module indexing is complete for the reviewed selection; a branch-by-branch semantic comparison of every listed function has not been completed. Use the index to investigate additional behaviors rather than treating the seven findings as an exhaustive bug list.

## Backend and FitCheck AI website limits

The saved backend contains five delete-account TypeScript files, three RevenueCat webhook TypeScript files, migrations and database function/policy evidence. Its provenance dates describe the recovery observation, not necessarily the mobile release date. Local pagination hardening remains undeployed. No server secrets were recovered.

Vercel evidence records a CLI deployment labeled with Git `eb6e18f`, but the four recovered mobile-facing pages differ from that Git baseline. The deployment viewer did not expose mobile source; `.vercelignore` excludes `mobile/`. Public web HTML/chunks are retained, including demo pages, but the complete deployed web source has not been compared or exported. Do not infer that a deployment's Git label identifies every uncommitted file uploaded through the CLI.

## Completion criteria and next work

1. Restore the seven supported gaps in isolated source, with tests appropriate to each change and local simulator review. Keep newly authored safeguards distinct from historical behavior.
2. Compare important branches in every module family: dates/units, empty and corrupt records, saved/draft transitions, program limits, coaching/phase boundaries, photo ownership, reminders, exports and billing gates. Record function IDs and tests for each finding; do not use string-match counts as correctness evidence.
3. Validate authentication, sync, billing and cloud photos with approved test identities and sandbox services; resolve the deletion contract before any deployment. Current authorization does not cover production writes or purchases.
4. Compare the reconstructed UI and native behavior against TestFlight 1.3.5 (41) on a physical device. Widget links/medium layout/day rollover and notification delivery/timezone/DST remain open.
5. Complete the deployed-web source comparison separately. Exact original TypeScript, old-Mac chats, historical lockfile and uncommitted history remain unrecovered. Executable reconstruction cannot restore those original authoring artifacts.
6. Continue commit/push/remote verification and a restore-tested local checkpoint after each session. Raw recovery artifacts remain local by the user's choice. A future private off-Mac copy is still needed to protect those artifacts against this Mac failing.

This handoff gives future development a durable evidence inventory and explicit remaining work. It must not be summarized as “all features restored” or “identical to TestFlight.”
