# Native validation — November 19–December 4, 2026

**Current reference correction — December 12, 2026:** The user selected the installed app, verified as **1.3.2 (37)**, and clarified that build 41 never went through. Do not install build 41. Read [CURRENT-APP-REFERENCE.md](CURRENT-APP-REFERENCE.md) before continuing. Build-41 targets and checks below are historical evidence and are superseded for current phone comparison.

The reconstructed app compiles and runs locally on the iPhone 18 Pro simulator (iOS 27.2, build 24B8117), using Xcode 27.2 (27B52). The small Daily Log widget has also been installed and visibly updated. These results do not establish parity with TestFlight 1.3.5 (41).

## Current-video layout reconstruction — December 14

The latest source follows the user's recording with a two-by-two Today check-in grid, the recovered baseline's blue palette, composer-first Training order, Programs/Lifting tools before saved workouts, collapsible Training summary, Plus progress metric/record tiles with in-card CSV, and paid roadmap tiles/date panel. Existing storage and calculation helpers are unchanged. See [VIDEO-LAYOUT-2026-12-14.md](VIDEO-LAYOUT-2026-12-14.md) for provenance, the remaining Programs action-layout difference and explicit limitations.

TypeScript and all **286 tests** pass. A signed local Release build succeeded; all **109** app/source files match its isolated native inputs. All 13 snapshot files matched before launch. Device Hub verified Today grid/order, blue styling, free Training order and opening/closing Training details. All seven stored values, external storage file and synthetic photo remained unchanged after review. Paid cards compiled but were not visually exercised because local QA has no Plus entitlement. Exact visual equivalence, narrow/large-text layouts and live-service acceptance remain open. No phone app or backend was changed.


## December 5 Account reminders and medium widget

A signed local Release product at `products/local-completion-2026-12-05/FitCheckCoach.app` compiled and installed after `snapshots/before-completion-install-2026-12-05` preserved the prior synthetic data. All seven stored values and photo bytes matched before launch. Its 106 source hashes match the current mobile source. Account/Settings displays reminder controls, Today no longer displays them, enabling survived a full simulator restart, and disabling left no pending FitCheck native requests. The enabled native daily calendar request was 20:00 and repeating; actual delivery is unverified.

The small widget rendered 0/4 and touch reopened the previously active Account screen. Resizing the existing widget to medium displayed “Today's check-in,” 0/4 and “4 items left to log.” This is an observed simulator result, not physical-device/TestFlight parity or direct navigation to Today. The medium widget is left installed; reminders are left off. Two saved logs and two workouts remain. See `validation/completion-2026-12-05/local-native-ui.json`, the local build summary and preservation record. No real user data or production account was involved.

## December 4 recovered interface verification

The signed local Release product `products/local-build41-interface-2026-12-04/FitCheckCoach.app` compiled with the unchanged app/widget IDs and local version 1.3.5 (1). Before installation, the complete synthetic data container was copied to `snapshots/before-build41-interface-install-2026-12-04/`. Installation was interrupted at the tool-session level; subsequent inspection confirmed that the installed bundle matched the new product and all seven storage values/photo bytes matched the snapshot before launch. It was then launched for UI verification. No simulator reset was performed.

Observed through Device Hub accessibility/screenshots: restored teal palette, free goal-roadmap preview, training sample-plan preview, and the existing synthetic photo rendering after another container relocation. A second synthetic `Recovery QA Workout` was saved on December 4 with Bench press, 9 reps at 135 lb. The new completion modal showed one exercise, one working set, duration less than one minute, and “Bench press improved on comparable working-set output.” Done returned to Training, which showed two saved workouts and the 9-rep versus 8-rep comparison. Storage inspection confirmed the original workout and daily logs were retained, and photo bytes kept their prior SHA-256.

The full suite passes **262 tests**, mobile TypeScript passes, and code-signature verification passed. Six tests exercise recovered highlight/count rules; a seventh new test verifies foreground notification-handler flags. UI layouts are reconstructed. No actual foreground notification was delivered, and no paid-access bypass was introduced to test custom-plan reorder controls. Cloud membership navigation, custom-plan reorder UI, physical devices and complete TestFlight parity remain pending. Public synthetic evidence and build/source hashes are in `validation/interface-2026-12-04/`; screenshots were inspected in the chat without exporting new screenshot files. The older cloud QA product remains unchanged.

## December 3 native reminder and photo preservation checks

The signed local Release build at `products/local-reminders-2026-12-03/FitCheckCoach.app` compiled and passed code-signature verification. Its source matched commit `0ad0ed0`. The earlier December 2 build attempt was interrupted and is not counted as a successful build. On the existing synthetic simulator, Enable reminders produced one repeating native calendar request, `fitcheck-daily-log`, at hour 20 / minute 0. Turn off reminders removed it; preferences remain off. Weekly readiness was absent in this fixture, and actual delivery remains untested.

Installing the reminder product changed the iOS data-container path. All seven stored values and the photo bytes survived unchanged, but the progress-photo URI still referenced the missing old container. The UI showed a blank thumbnail. A new migration now checks the current private directory for the exact saved filename before trying to read the old URI. It retains owner-prefixed filenames rather than guessing from the photo ID, and does not replace missing records or infer files from remote/temporary URLs. This fixes a demonstrated reconstruction issue; it is not a claim about original TestFlight behavior.

Eight tests exercise the actual file adapter with a mocked Expo filesystem boundary. Three failed before the fix; all eight pass afterward. The complete suite passes **255 tests**, and mobile TypeScript passes. A second signed Release product at `products/local-photo-relocation-2026-12-03/FitCheckCoach.app` compiled, passed signature verification, installed and visibly restored the existing synthetic app-icon photo without re-import. The same thumbnail rendered after termination and relaunch. Its SHA-256 remained `01a500b670a45d0360058c515e9808d73b24a1a00cb6439d1d91f93f778db3d9`. Only the photo metadata storage value changed; the other six raw stored values stayed identical. Photo ID/date were preserved, and its URI now points into the current container. Two saved logs and one workout remain stored.

Before each install, complete synthetic data-container snapshots were retained in the native copy under `snapshots/before-reminder-install-2026-12-03/` and `snapshots/before-photo-relocation-install-2026-12-03/`. Native build logs/products stay local. Public verification summaries and synthetic regression logs are under `validation/native-2026-12-03/`. Device Hub screenshots were inspected in the chat; no additional screenshot files were exported. The newest product includes both fixes, remains local-only version **1.3.5 (1)**, and does not change EAS build numbering or TestFlight. Physical-device updates, real account photos and cloud restoration remain unverified.

## December 2 reminder adapter regression

After the native observations below, a deterministic test of the actual reminder adapter reproduced an error-path race: one rejected cancellation caused `Promise.all` to reject while the other cancellation was still running. A retry could then schedule a new reminder before the earlier cancellation finished, allowing that old operation to erase the new request. The adapter now waits for all cancellations to settle and then reports a failure. The queue stays usable for later retries.

Six of seven new adapter tests passed before the fix; the cancellation-race regression failed. All seven pass after the fix, the full suite passes **247 tests**, and mobile TypeScript passes. The tests replace only the Expo notification boundary and exercise the real adapter and planning utilities. They also cover native trigger mapping, completed/reviewed suppression, permission denial, preference changes, in-flight account cleanup and scheduling failure recovery.

Evidence: `validation/reminders-2026-12-02/`. This is a new reconstruction safeguard, not recovered build-41 source. The December 3 local QA products now contain this source change; the older cloud QA product does not. Device delivery and timezone/DST remain unverified. No production deployment was performed. If a native cancellation never settles, the queue still waits; no timeout that could permit overlapping operations was introduced.

## December 2 cloud startup and recorded reminder checks

The signed cloud QA app was launched on the existing empty cloud simulator and its screen was verified through accessibility and a screenshot. Apple, Google and email-link controls rendered, and the earlier SecureStore/keychain error was absent. All 161 installed files matched the preserved November 21 signed product, including its JavaScript bundle. No credentials were entered, sign-in link requested, or account created. This verifies signed startup only; credential persistence and completed authentication/sync remain pending.

The November 29 reminder check is now recorded in the repository: Enable reminders created one native repeating calendar request named `fitcheck-daily-log`, at hour 20/minute 0, with the expected title/body. No weekly request was present for the insufficient-data profile. Turn off reminders returned the UI to Enable reminders and left the native pending-request collection empty. These were read-only inspections of the synthetic simulator's notification archive after UI actions. Actual delivery, weekly-ready scheduling, completion suppression, timezone/DST and account cleanup remain unverified. Reminders were left disabled.

The small widget rendered 0/4 and its gallery listed two sizes. Tap-to-open and changing to the medium layout did not produce a verified result amid intermittent Device Hub input failures; neither is marked passed. Source inspection shows that `dailyLogWidgetNative.ts` only calls `updateSnapshot`, which the pinned Expo implementation turns into one entry at the current time. There is no future midnight reset entry. This establishes a missing scheduled reset in this reconstruction, not an observed rollover failure or a claim about TestFlight. Unattended rollover remains a priority check; no widget behavior was changed.

Evidence is in `validation/native-2026-12-02/`; reminder JSON records retain their November 29 observation date. No source/dependency changes or production deployment occurred. Existing test results remain unchanged; no full suite was rerun for these documentation-only updates.

## November 29 successful restore and photo import

The existing signed local-mode product from November 22 was tested without code changes, dependency changes or rebuilding. Before testing, the full synthetic QA app data container was preserved at `snapshots/before-restore-ui-2026-11-29` in the native validation copy. The November 23 fixture was checked against current storage: it retained every original log/workout and the exact settings/profile, adding one synthetic daily log.

- The backup was pasted into Account, the confirmation displayed two logs and one workout, and the app displayed “Backup restored on this device.” Read-only storage inspection verified all four collections against the fixture, one distinct recovery snapshot containing the exact prior raw values, unchanged photo metadata, an absent training draft before and after, and no removed original keys.
- After terminating and relaunching the app, Account still showed two daily logs and one workout. Today displayed the November 19 and November 23 entries. The snapshot and full local container remain preserved; no reset was performed.
- In Progress, the native photo picker selected the previously imported app-icon fixture. The crop/Choose step completed and the thumbnail rendered. The image was stored under `Documents/fitcheck-progress-photos/` (1,338,692 bytes), rather than only the picker cache. After another app restart, the same thumbnail and November 29 label rendered.

Machine-readable evidence is in `validation/native-2026-11-29/`. Only synthetic simulator data was used. These checks cover successful local restore and one local photo-import/relaunch path; rollback UI, historical backup compatibility, cloud photo transfer, account changes and TestFlight parity remain unverified. The 240-test result remains the November 22 run; documentation-only changes did not require rerunning it.

Device Hub input was intermittent. Accessible-element clicks brought offscreen fields into view; native paste preserved valid JSON. A short coordinate press on the visible picker thumbnail and Choose control completed selection. No manual user paste was required on this retry. Do not mark future UI actions passed merely because the input API returned successfully.

## November 22 restore-safety build

The local restore now validates the entire record collection, preserves and verifies a raw pre-restore snapshot, and verifies replacement writes. Failed writes attempt verified rollback; incomplete rollback reports a recovery requirement rather than success. The Settings UI preserves pasted text on failure and explains the export/reset limits. This is newly authored preservation behavior.

All 240 mobile/backend tests and the mobile TypeScript check passed. The isolated native copy received the three changed source files and compiled a signed local-only Release build. `codesign --verify --deep --strict` passed. The preserved product is `products/local-restore-2026-11-22/FitCheckCoach.app`, version 1.3.5 (local build 1). It was subsequently installed on the existing local QA simulator and launched (process 8621). Today showed November 22 with the November 19 log retained; Account showed one saved log and one workout and rendered the updated backup/reset descriptions. Malformed backup text displayed the Invalid backup alert. A read-only check of the synthetic app storage confirmed one log, one workout and no pre-restore snapshot keys. Native typing introduced smart quotes, so this UI check covers malformed JSON, not syntactically valid JSON with invalid record fields; automated tests cover that case. Successful restore was pending at this checkpoint and passed on November 29 as recorded above; rollback UI and manual JSON keyboard behavior remain pending. No simulator records, real account or production service were restored/reset. Evidence is in `validation/local-restore-2026-11-22/`.

## November 21 checkpoint

The unsigned cloud build's screen was eventually observed: Apple, Google and email controls rendered, but startup reported `SecureStore` / `KeyChainException: A required entitlement is not present`. A successful process launch had not revealed this error. The cloud app was rebuilt with Xcode's simulator signing settings below, installed and launched. The product is preserved at `products/cloud-simulator-signed/` in the native validation copy. Device Hub then returned window errors/timeouts, so removal of the on-screen keychain error and actual authentication remain unverified. No credentials were entered or sign-in email requested.

Source review also reproduced a photo data-loss path: `loadProgressPhotos` returned an empty array for malformed JSON or a non-array payload, and silently filtered invalid entries. `ProgressPhotosCard` saves the loaded collection after file migration, which could overwrite those unreadable records. The loader now rejects the entire unreadable collection. The card's existing failed-load handling blocks adding photos and preserves the original metadata. Valid local records, remote-only references, a missing storage key and an explicitly empty array continue to load. No automatic repair or deletion is performed.

The new malformed-metadata regression failed before the change. Afterward, all **225 mobile/backend tests passed** and mobile TypeScript passed. Four new tests cover missing/empty collections, valid round trips, malformed/partially invalid records and storage read failures. This is a new preservation safeguard, not a claim about the original TestFlight implementation. Full photo picker/crop/persistence testing is still pending. The isolated native copy was updated with this one source change, and its signed cloud-enabled Release build passed. That product is preserved at `products/cloud-photo-guard-2026-11-21/`; it has not been UI-tested. On a later retry, the preserved folder without a `.app` suffix failed installation. An identical 161-file copy at `products/cloud-photo-guard-installable-2026-11-21/FitCheckCoach.app` installed successfully and launched (process 99883). Every file hash matched the preserved product, including the JavaScript bundle. Device Hub briefly displayed the iOS boot screen, then screenshot access failed with `cgWindowNotFound`; this launch therefore does not verify the sign-in screen or keychain error resolution. Evidence and build hashes are under `validation/native-2026-11-21/`.

## Functional checks added November 20

Using the local-only synthetic profile, the following were observed in the simulator UI and, where applicable, confirmed in its stored records:

- Saved November 19 daily log: 180 lb, 2,400 calories, 150 g protein and 8,000 steps. The screen reported 4/4 and the saved record contained those values.
- Saved `Recovery QA Workout` with Bench press, 8 reps at 135 lb. Empty sets were omitted. Training reported one weighted set and 1,080 lb volume. Workout duration was 244 seconds.
- Progress displayed one recent weigh-in and a 180 lb average, with insufficient-data guidance for week-to-week comparisons.
- The saved log and local profile survived app reinstallation. On November 20, Today opened with a new empty form and retained November 19 in recent history. This verifies reopening on a new date, not unattended midnight refresh.
- Denying photo access produced the actionable “Photos unavailable” message and re-enabled Add photo. Denying notifications produced “Reminders are off” and left Enable reminders available.
- After the user's explicit simulator-only approval, notification permission was enabled through iOS Settings. Full photo access was enabled and the native picker displayed the imported app icon as a synthetic fixture. Photo selection/persistence and actual reminder scheduling remain separate pending checks.
- The small Daily Log widget rendered 0/4, then visibly updated to 1/4 after entering an unsaved 179 lb weight. The shared app-group timeline contained the matching count and “3 items left to log.” Draft values currently affect the widget; compare this behavior with TestFlight before changing it. The partial November 20 form was not verified saved.
- A cloud-enabled Release simulator build compiled successfully using the recovered public production environment. It installed and launched on the empty cloud QA simulator, and the process remained running with no AsyncStorage records. Its sign-in screen and authentication behavior remain visually unverified because Device Hub window access failed. A read-only public Supabase settings request reported Apple, Google and email providers enabled; this does not verify redirect configuration or a completed login.

Evidence is under `validation/native-2026-11-20/`: synthetic storage snapshots, public provider settings, photo-permission record, simulated entitlements, build-log hashes and a summary. No real account, purchase, cloud upload or production write was used. The earlier 221 tests were not rerun for these documentation-only additions.

The computer-control tool intermittently returned `noWindowsAvailable` for coordinate clicks/scrolling, including the native photo picker. Accessible buttons remained usable. Photo import completion, reminder scheduling/delivery, medium widget rendering, widget tap-to-open, full completion styling, background rollover and live services must not be marked passed from these partial checks.

## Simulator signing needed for widget sharing

The initial `CODE_SIGNING_ALLOWED=NO` build launched but did not have a real shared app-group container. Its preferences alone were insufficient evidence of widget communication. Manually applying the iOS entitlement plist with `codesign` produced an app that installed but failed to launch (`NSPOSIXErrorDomain 163`). That unsuccessful artifact is preserved only for diagnostics.

Rebuilding through Xcode with `CODE_SIGNING_ALLOWED=YES CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO` succeeded. Xcode generated `*-Simulated.xcent` files and embedded simulator entitlements correctly. The app launched, and `simctl get_app_container` resolved the existing group `group.com.ayushs36.fitcheckai`. The widget then rendered and updated. No Apple certificate, provisioning profile, bundle ID change or new Expo project was needed.

For widget-capable local validation, use the build command below with the signing settings replaced by:

```sh
CODE_SIGNING_ALLOWED=YES CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO build
```

Products are preserved in the native copy's `products/`: `local/FitCheckCoach.app` (initial unsigned), `local-signed/FitCheckCoach.app` (failed manual-signing experiment), `local-simulator-signed/` (successful Xcode-signed app directory), and `cloud/FitCheckCoach.app` (cloud-enabled unsigned build). Prefer the successful Xcode-signed product for local widget tests. The separate empty cloud QA simulator is `0E7AED14-9673-40EA-8D06-FC140B4DABA2`.

## What passed

An XCTest created the local-only synthetic profile `Recovery QA` / `recovery-qa@example.invalid`, completed onboarding, visited Today, Training, Progress, Goals and Settings, and relaunched the app to verify the profile and onboarding persisted. Result: **1 UI test, 0 failures**. This does not test log saving, paid features, authentication, sync, photos, reminders or feature parity with TestFlight. The earlier 221 JavaScript/backend tests are a separate November 18 result.

Evidence is in `validation/native-2026-11-19/`: test log, nine screenshots, native dependency lock, test sources, prebuild logs and machine-readable summary. Full compiler logs and Xcode result bundles remain in the native validation copy below. The first failed run is preserved there too.

## Compatibility issue found and fixed

The original IPAs report `DTXcode=2660`, `DTSDKName=iphoneos26.5` and no `UIApplicationSceneManifest`. Generating from the pinned Expo template with Xcode 27.2 compiled successfully, but launch failed in `UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`. The simulator log explicitly reported that scene lifecycle is required with the new SDK. [Apple's migration documentation](https://developer.apple.com/documentation/uikit/transitioning-to-the-uikit-scene-based-life-cycle) confirms that requirement.

Pinned Expo 57.0.31 already contains `ExpoAppSceneDelegate` and `ExpoReactNativeFactoryProvider`. The new `mobile/plugins/withSceneLifecycle.js` config plugin enables that implementation: it registers a single scene, adds protocol conformance to AppDelegate, and lets Expo create the scene window and start React Native. Existing app delegate linking methods remain intact. Expo's scene delegate forwards URLs, cold-start link launch options and lifecycle callbacks. Actual provider login and widget deep links still need testing.

The plugin was tested against the old generated AppDelegate/Info.plist and reproduced the native files used by the successful test. A repeat prebuild left both files unchanged. It fails explicitly if the generated startup block or delegate has an unfamiliar shape. This is newly authored compatibility code, not recovered build-41 source.

## Locations and versions

- Current development source: `/Users/ayushsharma/Developer/fitcheck-coach-restored`, branch `codex/restore-build-41`. Earlier validation used the preserved `fitcheck-restoration-build-41` checkout.
- Isolated native copy: `/Users/ayushsharma/.codex/visualizations/2026/11/12/01a1ce04-1cac-7281-8e30-9eac6f688672/fitcheck-ios-validation-2026-11-19`.
- Native Xcode workspace: `mobile/ios/FitCheckCoach.xcworkspace` within that copy.
- Simulator: `E25A659F-AAE4-4B24-9164-2EDDFC5A8637`.
- CocoaPods 1.16.2, installed under sibling `fitcheck-native-tooling` using official Homebrew portable Ruby 4.0.10. Ruby archive SHA-256: `832729e175b3c0864c8417ebc2bdcf1509e3856a08bd866c8bb0de806da6964e`. No system Ruby replacement or Homebrew installation was needed.
- Native installation resolved 101 pods. The saved Podfile.lock records this reconstruction; it is not the missing historical native lockfile.
- The generated simulator app reports **1.3.5 (1)**. Build 1 is only a local default because production build numbering is EAS-managed. It is not a replacement TestFlight build 41; remote numbering was untouched.

## Reproduce in the existing native copy

From its root, compile without enabling cloud accounts:

```sh
EXPO_PUBLIC_ACCOUNT_SYNC_ENABLED=false EXPO_NO_TELEMETRY=1 xcodebuild \
  -workspace mobile/ios/FitCheckCoach.xcworkspace -scheme FitCheckCoach \
  -configuration Release -sdk iphonesimulator \
  -destination 'platform=iOS Simulator,id=E25A659F-AAE4-4B24-9164-2EDDFC5A8637' \
  -derivedDataPath DerivedData CODE_SIGNING_ALLOWED=YES CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO build
```

The product is `DerivedData/Build/Products/Release-iphonesimulator/FitCheckCoach.app`. It embeds its JavaScript bundle and does not require Metro. Install/launch only on the test simulator with `xcrun simctl install` and `xcrun simctl launch`. The local profile from the successful test remains in that simulator. The onboarding test expects a fresh app data container; do not erase an existing device or account just to rerun it.

If native regeneration is needed, use the validation copy and `expo prebuild --platform ios --no-install --no-clean --skip-dependency-update react,react-native`. For CocoaPods, source `native-toolchain-env.sh` from that copy's root and run `pod install` inside `mobile/ios`. Do not run production EAS build/submit commands for local validation.

Original checkout, recovery evidence, Apple/EAS identifiers and TestFlight remain preserved. No cloud account was created, no real user data was written, and no native build was deployed or submitted. The reconstructed source branch has separately been published to GitHub with user approval; see STATUS.md.

November 22 control note: native Raise on the known Device Hub window restored action access after intermittent `noWindowsAvailable` failures during the malformed-backup check. Scope any retry to Device Hub only; do not inspect other apps or email.
