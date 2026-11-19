# Native validation — November 19, 2026

The reconstructed app now compiles and runs locally on the iPhone 18 Pro simulator (iOS 27.2, build 24B8117), using Xcode 27.2 (27B52). The widget extension compiles and installs with the app; widget display and updates have not yet been exercised.

## What passed

An XCTest created the local-only synthetic profile `Recovery QA` / `recovery-qa@example.invalid`, completed onboarding, visited Today, Training, Progress, Goals and Settings, and relaunched the app to verify the profile and onboarding persisted. Result: **1 UI test, 0 failures**. This does not test log saving, paid features, authentication, sync, photos, reminders or feature parity with TestFlight. The earlier 221 JavaScript/backend tests are a separate November 18 result.

Evidence is in `validation/native-2026-11-19/`: test log, nine screenshots, native dependency lock, test sources, prebuild logs and machine-readable summary. Full compiler logs and Xcode result bundles remain in the native validation copy below. The first failed run is preserved there too.

## Compatibility issue found and fixed

The original IPAs report `DTXcode=2660`, `DTSDKName=iphoneos26.5` and no `UIApplicationSceneManifest`. Generating from the pinned Expo template with Xcode 27.2 compiled successfully, but launch failed in `UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`. The simulator log explicitly reported that scene lifecycle is required with the new SDK. [Apple's migration documentation](https://developer.apple.com/documentation/uikit/transitioning-to-the-uikit-scene-based-life-cycle) confirms that requirement.

Pinned Expo 57.0.31 already contains `ExpoAppSceneDelegate` and `ExpoReactNativeFactoryProvider`. The new `mobile/plugins/withSceneLifecycle.js` config plugin enables that implementation: it registers a single scene, adds protocol conformance to AppDelegate, and lets Expo create the scene window and start React Native. Existing app delegate linking methods remain intact. Expo's scene delegate forwards URLs, cold-start link launch options and lifecycle callbacks. Actual provider login and widget deep links still need testing.

The plugin was tested against the old generated AppDelegate/Info.plist and reproduced the native files used by the successful test. A repeat prebuild left both files unchanged. It fails explicitly if the generated startup block or delegate has an unfamiliar shape. This is newly authored compatibility code, not recovered build-41 source.

## Locations and versions

- Development source: sibling `fitcheck-restoration-build-41`, branch `codex/restore-build-41`.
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
  -derivedDataPath DerivedData CODE_SIGNING_ALLOWED=NO build
```

The product is `DerivedData/Build/Products/Release-iphonesimulator/FitCheckCoach.app`. It embeds its JavaScript bundle and does not require Metro. Install/launch only on the test simulator with `xcrun simctl install` and `xcrun simctl launch`. The local profile from the successful test remains in that simulator. The onboarding test expects a fresh app data container; do not erase an existing device or account just to rerun it.

If native regeneration is needed, use the validation copy and `expo prebuild --platform ios --no-install --no-clean --skip-dependency-update react,react-native`. For CocoaPods, source `native-toolchain-env.sh` from that copy's root and run `pod install` inside `mobile/ios`. Do not run production EAS build/submit commands for local validation.

Original checkout, recovery evidence, Apple/EAS identifiers and TestFlight remain preserved. No cloud account was created, no real user data was written, and nothing was pushed, deployed or submitted.
