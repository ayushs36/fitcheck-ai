# FitCheck Coach build 41 restoration checkpoint

**Current reference correction — December 12, 2026:** The user selected the installed app, verified as **1.3.2 (37)**, and clarified that build 41 never went through. Do not install build 41. Read [CURRENT-APP-REFERENCE.md](CURRENT-APP-REFERENCE.md) before continuing. Build-41 targets and checks below are historical evidence and are superseded for current phone comparison.

## Current-video layout reconstruction — December 14

The latest source follows the user's recording with a two-by-two Today check-in grid, the recovered baseline's blue palette, composer-first Training order, Programs/Lifting tools before saved workouts, collapsible Training summary, Plus progress metric/record tiles with in-card CSV, and paid roadmap tiles/date panel. Existing storage and calculation helpers are unchanged. See [VIDEO-LAYOUT-2026-12-14.md](VIDEO-LAYOUT-2026-12-14.md) for provenance, the remaining Programs action-layout difference and explicit limitations.

TypeScript and all **286 tests** pass. A signed local Release build succeeded; all **109** app/source files match its isolated native inputs. All 13 snapshot files matched before launch. Device Hub verified Today grid/order, blue styling, free Training order and opening/closing Training details. All seven stored values, external storage file and synthetic photo remained unchanged after review. Paid cards compiled but were not visually exercised because local QA has no Plus entitlement. Exact visual equivalence, narrow/large-text layouts and live-service acceptance remain open. No phone app or backend was changed.


## Today source restoration — December 14

The separate reconstruction now places completion before the daily form and shows the paid Next planned workout entry point with the scheduled name/count and existing Training navigation callback. Selection is supported by current video and archived build-41 function 5849; no draft is automatically replaced. [TODAY-RESTORATION-2026-12-14.md](TODAY-RESTORATION-2026-12-14.md) records the limits and source/bundle hashes. Mobile TypeScript, 24 existing targeted tests and an offline iOS Hermes export (956 modules) pass. Native visual/tap-through acceptance is still pending. The check-in grid, theme, Training/Plus layouts and other gaps remain; no phone install, live account mutation or deployment occurred.

## Current-app recording — December 14

The user's 43.196-second MP4 is privately copied and SHA-256 verified. A 24-frame visual review covers all five tabs; audio and full frame-by-frame playback were not reviewed. [VIDEO-REFERENCE-2026-12-14.md](VIDEO-REFERENCE-2026-12-14.md) maps visible features to source and records eight supported reconstruction differences, including Today ordering/check-in design, the missing Next planned card, Training order and paid-card layouts. The clip contains no build number; separate installed-device/Apple evidence still establishes the current 1.3.2 (37) reference. Newer record counts are recorded privately and need a fresh data export. No app code or real data changed. Unopened workflows and full behavioral parity remain unverified.

Expo follow-up now identifies build 37 as `ab0d0145-1201-4a56-b435-bcd65f212570`, succeeded production iOS App Store, version 1.3.2 (37), SDK 57.0.0, EAS CLI 26.0.0, project `52e56b43-3cc7-4099-81d2-8635b55fcacd`. The page explicitly says artifacts expired November 27, 2026 and “Logs do not exist.” A retained expandable project file inventory was inspected; filenames are not file contents or source recovery. Git is displayed as `eb6e18f*`; do not equate it with an exact clean source snapshot. Earlier “Expo sign-in needed” notes below are superseded by this read-only inspection. The current build-37 executable and original source remain unrecovered.

## App Store recovery follow-up — December 13

The reviewed initial notes at `f1499af` were explicitly approved for public publication, pushed and origin/restore-verified. Further read-only work captured build-37 technical metadata, all nine visible review details, free app pricing/distribution, and all 46 asset records plus full-size PNG renditions (53,426,621 image bytes). PNG integrity, copied hashes and a private ZIP round-trip all passed. The released six screenshots are distinguished from later artwork. See [APP-STORE-CONNECT-FOLLOWUP.md](APP-STORE-CONNECT-FOLLOWUP.md). Raw assets remain private/local. Expo sign-in is needed to investigate build 37's original artifact, and phone workflow checks need the device reconnected. No app code, deployment, store setting or real record changed.

## App Store records preserved — December 13

The authenticated December 12 audit confirms **released 1.3.2 (37)** and **draft 1.3.8 linked to 1.3.5 (41)**. [APP-STORE-CONNECT-INVENTORY.md](APP-STORE-CONNECT-INVENTORY.md) preserves the verified identity, listing, privacy, Plus product, selected history and precise outstanding work. [APP-STORE-LISTING-1.3.2.md](APP-STORE-LISTING-1.3.2.md) retains the English description and release notes. Prices.zip is hash/ZIP-verified in private local backup storage. The latest phone JSON passes schema/duplicate validation and retains previous record IDs. No app code, dependencies, live settings, release or phone data changed. Apple sign-in is required to finish the remaining online inventory.

Historical checkpoint follows: updated December 5, 2026. This is reconstructed development source, **not a verified reproduction of TestFlight**.

## Calendar and unit comparison — December 5

[DATE-UNIT-COMPARISON.md](DATE-UNIT-COMPARISON.md) records a static comparison of all six helpers in build-41 factories 676/677. No discrepancy was found; 48 targeted host-runtime assertions passed. Application source is unchanged. This does not verify whole-app timezone behavior or notification delivery.

## Local contract fix, reminders and web comparison — December 5

See [RECOVERY-READINESS.md](RECOVERY-READINESS.md) for the current completion matrix and required service/device access. **286 tests**, mobile/backend TypeScript and the Next production build passed. Google/email deletion is now supported in the local backend; linked Apple identities still require code verification/revocation, and the client selects its prompt using freshly verified identities. This is new undeployed behavior. Reminder controls now live on Account/Settings with fresh-settings merging and unmount guards. Native UI verified enable/restart/disable; a repeating 20:00 native request was observed then removed. Small/medium widgets render, and widget touch reopens the app's prior screen. The signed local product preserved every prior stored value/photo at install; source hashes match all 106 mobile files.

Ten archived public web pages match rebuilt server-rendered text/links; four recovered source hashes match. Full deployed source still requires Vercel login, and hydration/layout/server behavior is not proven. Physical device, live services, remaining semantic parity and private off-Mac backup remain open. No account deletion, purchase or deployment occurred. Evidence: `validation/completion-2026-12-05/`.

## Account-provider restoration — December 5

The missing build-41 client provider field, standard deletion flow, Apple/non-Apple dispatch, and generic account labels are restored. **275 tests passed**, mobile TypeScript passed, and the cloud-enabled iOS Hermes export passed (953 modules). Synthetic integration tests verify that Google/email and linked-Apple backend rejection retains account records and pending edits. The existing writable cleanup-journal preflight now also guards standard deletion. The server remains unchanged and incompatible with the standard request; no real account, deletion or production request was used. This is client restoration, not working live non-Apple deletion. The December 4 simulator product predates these client changes; no new native UI result is claimed. See ACCOUNT-DELETION-CONTRACT.md and `validation/account-provider-2026-12-05/`.

The same renderer audit confirmed another interface difference: build 41 places RemindersAndWidgetCard on Account (function 6753), while this reconstruction places it on Today. Controls exist, but navigation/layout parity is unresolved. Keep this in the remaining work rather than calling the initial seven gaps exhaustive.

## Build coverage audit — December 4

Read [BUILD41-COVERAGE.md](BUILD41-COVERAGE.md) before further reconstruction. A fresh decode validates all 16,170 functions; a reviewed map now indexes 93 app module factories and their 1,595 associated functions, including anonymous callbacks/generators/classes. This is structural coverage, not semantic parity. Seven confirmed gaps include provider-specific non-Apple deletion, foreground notification handling, workout summary/highlight, free goal preview, training preview, custom-plan exercise reordering and exact colors. The recovered deployed backend still independently requires Apple authentication. No app behavior or live service changed during this audit. All other functions remain preserved; additional unidentified behavior is not ruled out.

## Account deletion contract audit — December 4

[ACCOUNT-DELETION-CONTRACT.md](ACCOUNT-DELETION-CONTRACT.md) records the exact recovered standard request and provider dispatch. An offline probe reproduced five scenarios against both preserved and reconstructed backend files: Google/email requests are rejected, a Google-primary account linked to Apple still requires a code, and a matching Apple control succeeds using synthetic services. All ten checks passed without network access. The provider-aware account labels also remain incomplete. No app/backend implementation or live data changed; deployment remains unauthorized.

## Preservation checkpoint — December 2

The original build-41/build-45 IPA hashes and ZIP integrity passed, and extracted JavaScript bundles match the IPAs. All 454 recovery files were copied and hash-verified under `/Users/ayushsharma/Developer/fitcheck-recovery-backups/evidence-2026-12-02/`, outside Codex working folders. Originals remain preserved. Time Machine has no configured destination; raw evidence remains local by user choice. See [BACKUP-AND-RECOVERY.md](BACKUP-AND-RECOVERY.md) for the new verified source-checkpoint command and restoration procedure, and [BUILD-CONTENTS.md](BUILD-CONTENTS.md) for the exact recovered contents and limits. Five synthetic backup-tool tests pass; no app behavior changed.

## Where development now lives

- Permanent development checkout: `/Users/ayushsharma/Developer/fitcheck-coach-restored`
- Earlier restoration checkout: `/Users/ayushsharma/.codex/visualizations/2026/11/12/01a1ce04-1cac-7281-8e30-9eac6f688672/fitcheck-restoration-build-41`, preserved as a prior checkpoint. Continue development only in the permanent checkout.
- Branch: `codex/restore-build-41`
- Original checkout: `/Users/ayushsharma/Developer/fitcheck-ai`, still clean at `eb6e18f1507da70389a6a3e1a92d6afe056745ed`.
- Recovery evidence: `/Users/ayushsharma/.codex/visualizations/2026/11/12/01a1ce04-1cac-7281-8e30-9eac6f688672/fitcheck-recovery-2026-11-16`. Its README and original recovery ZIP remain unchanged.
- In this permanent checkout, `origin` points to `https://github.com/ayushs36/fitcheck-ai.git`; `recovery-local` points to the earlier restoration checkout. Do not push to `recovery-local`. The prior checkout still has a local origin and must not be pushed. The user-approved recovery branch is now published at [codex/restore-build-41](https://github.com/ayushs36/fitcheck-ai/tree/codex/restore-build-41). A fresh GitHub clone on November 22 matched local commit `ab1b33b508b268e0974baf5ca71fc62f8722ac65` and its complete file tree, and passed `git fsck --full`. This is the verified source checkpoint; follow subsequent commits on the same branch. GitHub `main` remains `eb6e18f`. No TestFlight submission or backend deployment was performed. Raw recovery archives and native QA products are separate local artifacts and have not been backed up off this Mac. On November 22 the user explicitly chose to keep the raw recovery archive local for now; do not upload it or repeat that question without new direction. The original 76 MiB archive passed checksum and ZIP integrity verification again.

The user approved restoring build 41 in a separate development copy after the recovery audit. Continue that implementation without asking again. Publishing this recovery branch to the existing repository is now specifically approved. Cloud schema changes, backend deployment and production releases remain outside this checkpoint.

## Target and provenance

Target: TestFlight **1.3.5 (41)**, EAS build `acf7d3c4-adae-4e28-a174-898efb956890`. Build **1.3.7 (45)** is separate evidence and was not selected as the restoration target.

The complete original mobile TypeScript source and historical lockfile were not recovered. Baseline source is GitHub 1.1.0. This copy combines that source with:

1. Exact decoded build-41 training templates and exercise alternative maps.
2. Reconstructed TypeScript for functions whose bytecode, full strings, literals, and closure IDs were recovered. Comments identify function IDs. Interface layout is reconstructed; visual parity is unverified.
3. The embedded widget layout translated back into TSX.
4. Deployed Supabase function files and two migration records recovered during the audit. They were copied verbatim initially; the local delete-account storage adapter now includes the explicitly documented pagination safeguard below. Original recovered files remain in the evidence directory. These are deployed source as of recovery, not proven historical build-41 backend source.
5. Four verbatim Vercel page files. `restored-web-provenance.json` records their hashes and recovery paths. The deployed source used `src/app`; this baseline uses `app`, so the recovered pages were placed in the existing App Router tree. Full web deployment parity is not established.

Build-41 package metadata reported package version **1.3.3**, Expo app version **1.3.5**, and SDK **57**. Those distinctions are preserved. Native build numbering remains EAS-managed; this is not a newly generated build 41.

## Implemented in this copy

- Five training templates, custom program creation/editing, active-plan selection, scheduled workout drafts, adherence scorecards, and progression guidance.
- Exercise cues, alternate exercises, warm-up loads, per-side plate calculation, and CSV training export.
- Recent exercise records, estimated 1RM, working-set counts by muscle, rolling volume and 30/90-day comparisons.
- Optional goal end dates, preservation in phase targets, and Plus goal-roadmap presentation.
- Four-field daily completion, small/medium widget layout and snapshot updates, optional daily/weekly notifications using recovered identifiers and eligibility rules.
- Apple sign-in retained; Google/browser and email-link code-exchange flows connected to the account root.
- RevenueCat offering/customer loading, purchase/restore controls, and Plus feature gating. Product titles/prices come from the offering; no price or SKU was invented.
- Durable local progress-photo files, migration of readable temporary files, private cloud upload/restore/delete, and preservation of remote-path metadata.
- Recovered account-deletion photo cleanup, RevenueCat webhook, progress-photo and entitlement migrations. **No backend deployment occurred.**
- Restored `/fitcheck-coach`, `/mobile-privacy`, `/mobile-support`, and `/mobile-terms` web pages.

Core existing logging, charts, goals, account isolation, offline record sync, conflicts, and history remain based on the recovered Git source. Their full build-41 behavior still needs comparison; passing the baseline tests does not establish feature completeness.

## Deliberate reconstruction safeguards

These are implementation decisions, not claims about the missing original source:

- Explicit PKCE auth configuration because the recovered Google/email functions exchange authorization codes; the baseline SDK default is implicit flow.
- Billing operations serialized and bound to an active account. Late customer results are rejected after sign-out/account switching.
- Photo remote paths and identity checked against the current account; restored file names include the owner. Photos larger than the recovered bucket's 8 MiB limit are rejected before upload.
- Native notification updates serialized; account closure clears schedules and the widget count. Failed cancellation batches now wait for all native operations to settle, preventing a late old cancellation from erasing a newer reminder.
- Unreadable photo metadata now stops loading rather than being converted to an empty or filtered collection that Progress would persist over the original. Missing metadata and valid empty collections still work. This preserves damaged records for recovery; it does not repair them automatically.
- Program replacement asks before discarding an existing workout draft. Metric program loads convert to display units before entering the baseline workout composer.
- Custom program UI rejects zero starting loads because the recovered saved-record validator requires a positive value, although the recovered constructor accepts zero.
- TypeScript server checks map Deno's `npm:@supabase/supabase-js` import to the installed package declarations.
- Local record restore now validates every imported record and local profile, rejects duplicate daily-log dates/IDs and workout IDs, and preserves complete valid settings. Before replacement it writes and verifies a distinct raw recovery snapshot. Failed or incomplete writes trigger rollback and verification; failed rollback retains the snapshot and reports incomplete recovery. Overlapping restores are rejected. This is a new safeguard, not recovered TestFlight behavior.
- Account-deletion photo cleanup now drains batches of 100 from offset zero until the listing is empty. Missing listing data, invalid object names, storage failures and repeated undeleted paths stop cleanup. The existing handler preserves the account and reports incomplete deletion on failure. This is a newly authored local fix; no deployed function was changed.

## Dependency and configuration state

The previous temporary node_modules symlink has been removed. This copy has independent root and mobile dependencies. The original checkout's dependencies were not changed.

- Mobile direct dependencies are pinned to the version numbers named by the recovered build manifest, with range prefixes removed. This reconstructs a dependency graph; it does not prove those exact transitive versions were installed for build 41.
- `build41-package-manifest.json` preserves the recovered manifest. `baseline-mobile-package-lock.json` preserves the original 1.1.0 lockfile.
- Root web dependencies were installed with `npm ci` from the existing lockfile.
- No dependency upgrades or new Expo project were performed. Native prebuild and CocoaPods installation were completed only in the separate `fitcheck-ios-validation-2026-11-19` copy. The restoration checkout retains managed Expo source.
- Preserved bundle ID: `com.ayushs36.fitcheckai`; EAS project: `52e56b43-3cc7-4099-81d2-8635b55fcacd`; URL scheme: `fitcheckai`; widget app group: `group.com.ayushs36.fitcheckai`.
- `eas.json` retains recovered public production configuration. No private Supabase, Apple, OpenAI, or RevenueCat server secrets were recovered into this checkout.
- No local `.env` was created. Plain `npm start` defaults to local mode. The cloud bundle check passed the public production environment only to the bundling process; it did not launch the app or contact account/billing services.

## Validation completed

- December 4 interface follow-up: **262 tests passed, 0 failed**, mobile TypeScript passed, and a signed local Release simulator build compiled/installed. Restored the exact build-41 palette and foreground notification handler, workout summary/highlight, free goal/training previews, and custom-program exercise reordering. Native UI verified both previews, the palette, retained photo, and summary/dismissal with the expected improvement highlight. All prior records survived installation; the added synthetic workout is recorded separately. Custom-program reorder UI, cloud Plus navigation, notification delivery and exact layout parity remain unverified. Provider-specific deletion remains a client/server recovery gap. See `validation/interface-2026-12-04/` and BUILD41-COVERAGE.md.

- December 3: **255 tests passed, 0 failed**, and mobile TypeScript passed. A signed local-mode Release simulator build now contains the reminder cancellation safeguard; daily 20:00 scheduling and cancellation passed again. Installing that build exposed a stale absolute progress-photo URI after iOS moved the app container. The new photo migration rebinds an existing private file by its exact filename, preserving cloud-owner prefixes and image bytes. Three of eight targeted regressions failed before the fix; all eight now pass. A second signed build restored the original synthetic thumbnail, including after restart. Only photo metadata changed; the other six stored values and image hash remained identical. This is a newly authored recovery safeguard, not recovered historical behavior. Evidence: `validation/native-2026-12-03/`.

- December 2 reminder queue fix: **247 tests passed, 0 failed**, and mobile TypeScript passed. Seven new adapter tests exercise native trigger mapping, permission handling, conditional suppression, account cleanup and overlapping operations. A reproduced cancellation-failure race is fixed by waiting for every native cancellation to settle before advancing the queue. This is newly authored code; the December 3 signed simulator products below now include it. Device delivery and timezone/DST checks remain pending. See `validation/reminders-2026-12-02/`.

- December 2: signed cloud startup now visibly renders Apple/Google/email controls without the earlier keychain error; installed files match the preserved product. No login was attempted. November 29 native daily-reminder scheduling (20:00) and cancellation are recorded; actual delivery remains untested. Medium widget, tap-to-open and midnight refresh remain unverified. See `validation/native-2026-12-02/`.

- November 29 simulator checks: successful local backup restore was confirmed in the UI and storage, including an exact raw pre-restore snapshot and persistence after restart. A synthetic app-icon progress photo completed native picker/crop selection, was saved under Documents, and rendered after restart. No application code changed. Evidence: `validation/native-2026-11-29/`. These results do not verify cloud photo backup or complete TestFlight parity.

- November 22 restore-safety checkpoint: **240 tests passed, 0 failed**, mobile TypeScript passed, and a signed local-mode iOS Release simulator build compiled and passed code-signature verification. Ten new synthetic tests cover malformed/duplicate records, enhanced settings, snapshot failures, interrupted writes, rollback failures and concurrent restores. The product was subsequently installed on the existing synthetic QA simulator. Today and Account rendered, the prior log/workout remained available, and malformed JSON was visibly rejected before replacement. A complete successful synthetic restore was subsequently UI-tested on November 29. See `validation/local-restore-2026-11-22/` and NATIVE-VALIDATION.md.

- Latest local backend checkpoint: **230 tests passed, 0 failed**, and mobile/backend TypeScript checks passed. Five new regression tests cover multi-page cleanup (250 synthetic photos), owner isolation, later-page failures, stalled deletion and invalid listings. Four failed against the previous adapter and pass with the fix. See `validation/backend-2026-11-21/`. No live storage requests or deletions were made.
- Mobile TypeScript: passed.
- Supabase TypeScript, including restored RevenueCat handler/server: passed.
- Mobile/backend tests: **221 passed, 0 failed**.
- After the photo-metadata preservation fix: **225 passed, 0 failed**, including four new storage regression tests; mobile TypeScript passed again. The new regression failed before the fix and passed afterward. The cloud-enabled signed native build including this fix also compiled successfully. Logs and build hashes are under `validation/native-2026-11-21/`.
- Local-mode iOS Hermes export: passed before the final photo/reminder additions.
- Final cloud-enabled iOS Hermes export: passed, 948 modules, output hash recorded in `validation/summary.json`.
- Web TypeScript: passed.
- Next.js production build: passed after allowing its existing Google Fonts downloads. The first restricted-network attempt failed only on font downloads.
- Public Expo config resolved successfully with the original project/bundle identifiers.
- Native iOS app and widget extension compiled with Xcode 27.2 after the documented scene-lifecycle compatibility fix.
- A simulator XCTest passed local profile creation, onboarding, all five main screens, and persisted relaunch (1 test, 0 failures). Nine screenshots and the native Podfile.lock are saved under `validation/native-2026-11-19/`.
- The Expo scene plugin reproduces the tested native files and leaves them unchanged on repeat generation.
- Native functional checks passed daily-log/workout saving, persistence across reinstall, new-date opening, and permission-denial handling. The small widget installed and visibly updated from 0/4 to 1/4 using a real shared app-group container after Xcode simulator signing. Notification/photo permissions were granted only on the synthetic test simulator. See `NATIVE-VALIDATION.md` and `validation/native-2026-11-20/` for exact coverage and pending checks.
- A cloud-enabled native simulator build compiled, installed and started a process on the separate empty cloud QA simulator. Its screen could not be verified because Device Hub window access failed. Public Supabase settings reported Apple/Google/email enabled; completed authentication is still unverified.
- Subsequent inspection of the unsigned cloud build showed the Apple/Google/email sign-in screen and a SecureStore missing-entitlement error. Rebuilding with Xcode simulator signing succeeded and the signed app launched. The signed screen/error resolution was initially unverified because Device Hub timed out; the December 2 check above now confirms startup without the visible error. Use signed simulator builds for cloud and widget checks; unsigned launch alone was insufficient validation.
- Git whitespace checks passed. Original checkout remains clean.
- GitHub source backup was independently cloned and verified; see `validation/github-backup-2026-11-22.json`. Official GitHub CLI 2.105.0 is installed at `/Users/ayushsharma/.local/bin/gh`, authenticated as `ayushs36`. Its download checksum was verified. Do not print authentication tokens or repeat setup unless authentication actually fails.

These checks verify type safety, selected calculations, error/ownership paths, bundling, and the specific native behaviors listed above. They do not verify every feature, medium-widget rendering/background refresh, StoreKit transactions, notification delivery and remaining schedule conditions, cloud photo backup, live authentication, real user sync, or TestFlight parity. No actual purchases, user-photo uploads, account deletions, or production database writes were made during validation.

## New-Mac native compatibility fix

The recovered build-41 and build-45 IPAs both report SDK `iphoneos26.5` and have no scene manifest. The new Mac has Xcode 27.2. The first simulator build compiled but crashed before rendering because UIKit now requires scene lifecycle for apps built with the new SDK. This is a verified compatibility difference, not a newly discovered historical app feature.

`mobile/plugins/withSceneLifecycle.js` uses the scene delegate and React Native factory protocol already present in pinned Expo 57.0.31. It declares the single app scene and moves window creation/React Native startup to Expo's scene delegate, which forwards lifecycle and link callbacks. No dependency, bundle ID, EAS ID, or remote build number changed. This compatibility code is newly authored and is not presented as recovered source. Live authentication redirects and physical-device behavior remain unverified.

## Required next work before replacing the app

1. Xcode 27.2 and iOS 27.2 simulators are installed; a local-mode simulator build and navigation smoke test passed. Next test the cloud-enabled development build and a physical iPhone. See `NATIVE-VALIDATION.md` for paths, the discovered SDK compatibility issue, and reproduction commands.
2. Compare against TestFlight 1.3.5 (41), using the recovered bytecode inventory as the checklist so hidden behavior is not forgotten. Verify every row in `RECOVERY-CHECKLIST.md`.
3. Verify live Google/email providers and `fitcheckai://auth/callback` allowlisting. Test cold/warm callback links, cancellations, expired links, sign-out and two-account isolation.
4. Verify RevenueCat's current offering, entitlement `plus`, App Store configuration, sandbox purchase/restore, cancellation, offline access and account changes. No synthetic Plus bypass was added.
5. Resolve the recovered backend's **Apple-only account-deletion restriction** before claiming Google/email accounts have working deletion. The restored UI still uses the existing Apple reauthentication deletion flow. The recovered deployed photo cleanup lists at most 100 files. The local adapter now fixes this with tested pagination, but the fix has not been deployed; staging/live verification and deployment require separate approval.
6. Test photo restoration, denied permissions, missing files, interrupted uploads and account changes. The recovered restoration window lists 100 remote objects and displays 12. JSON record exports do not include image bytes. The metadata loader now rejects unreadable records without overwriting them; damaged-data repair remains a separate recovery task.
7. Test widget first installation, small/medium layout and day rollover. The pinned widget plugin does not declare `ios.initialLayout` in its current option type even though the recovered config contains it; it has been preserved, and first-run widget behavior must be checked natively. Snapshot updates alone do not prove background midnight refresh.
8. Verify reminder permission denial, daily completion suppression, weekly decision suppression, timezone/DST and sign-out cleanup.
9. Review visual differences, assets and remaining web source before claiming complete reconstruction. Additional functionality may remain in the compiled bundle beyond the reconstructed features listed here.
10. The permanent development workspace and verified GitHub source backup are established. The user has deferred private off-Mac backup of the raw recovery archive; preserve the local evidence and revisit only on new direction. Review the export/reset limits in RECOVERY-CHECKLIST.md. After device parity review, plan an explicitly approved development/TestFlight build. Do not deploy or increment remote versions merely to test these sources.
