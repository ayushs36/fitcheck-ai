# Current installed app reference — December 12, 2026

## Reference correction

The user clarified that build 41 never went through and that the installed app is the most current app reference. Apple devicectl independently reports FitCheck Coach 1.3.2, bundle build 37, bundle identifier com.ayushs36.fitcheckai. Use this installed app for subsequent feature and behavior comparisons. Do not install build 41 or overwrite the phone app with reconstructed source.

The existing reconstruction and archived build-41/build-45 artifacts remain preserved as evidence. The branch name codex/restore-build-41 remains unchanged for continuity. Historical build-41 comparisons describe those artifacts only. They do not establish equivalence to the current installed app. No version strings or app code were changed for this correction.

## Directly observed on the physical phone

- Today has a four-field check-in for weight, calories, protein and steps, saved status, current goal choices and an expandable measurements section. A partial saved day is supported.
- Progress has Overview, Charts and History tabs. Overview shows rolling seven-day pace, goal timeline, direction-sensitive coaching, weekly focus accept/dismiss controls, report sharing, review history and progress photos.
- Tapping a photo opens a full-size viewer with its date and a close control. No export control was visible in that viewer. A private screenshot was saved and byte-verified. This is a visual reference, not the original image file or proof of cloud restoration.
- Charts show weight points and calorie/step bars, latest-entry labels, seven-day averages, target references, latest 14 logged days and a comparison against the target. The UI explains that charts use logged days and references depend on the current phase. Chart calculations and individual point interactions are not yet independently verified.
- History groups saved days by month. View expands a month to cards with goal, recorded values, missing-field labels, workout name/absence and Edit. No personal record was edited.
- Goals exposes Cut/Maintain/Bulk, Imperial/Metric, starting/target weight, weekly pace, optional new-phase checkbox, calorie/protein/step targets and Save Goal Setup. Guidance and goal-phase history show initial and current targets separately, baseline/recent averages and phase outcomes. Controls were inspected without saving changes.
- Account shows an existing signed-in session, sync status, active one-time Plus entitlement, restore-purchases control, optional reminders, widget instructions, account export, support/privacy links, sign-out and account deletion controls. An active entitlement display does not verify a new purchase or restore transaction.
- Plus descriptions list scheduled/custom programs, records, volume, muscle balance, 30/90-day comparisons, roadmap detail, warm-up help, plates, cues, swaps and CSV export. These descriptions still require workflow-level checks.

## Preservation and limits

A fresh account export and its manifest are saved in the private recovery backup folder outside this repository. All previous exported record IDs were retained. Personal records, identity details and screenshots are excluded from public source control. Mac AirDrop reception was restored to No One after the transfer.

The app private container is reported inaccessible by devicectl. Original missing TypeScript has not been recovered from the phone. No phone app installation, purchase, sign-out, account deletion, reminder enablement or cloud data edit was performed in this inspection.

## Continue here

1. Complete read-only Training/program/tools and remaining Today/Overview inspection on installed build 37.
2. Compare observed workflows against the reconstruction, identifying supported differences without assuming archived builds are the current app.
3. Preserve the original progress-photo bytes through an available app or authenticated backend export if possible. The screenshot is insufficient to certify full image recovery.
4. Exercise mutation, authentication, sync, notification and billing edge cases on an isolated authorized test account/simulator. Keep real phone data intact.
5. Continue verified GitHub source checkpoints and private local evidence backups. An off-Mac private raw-evidence backup remains unselected by the user.

## App Store Connect verification — December 12, recorded December 13

App Store Connect independently confirms released version **1.3.2 (37), Ready for Distribution**. Draft store version **1.3.8, Prepare for Submission**, links to binary **1.3.5 (41)**. The latter is not evidence that build 41 was released. See [APP-STORE-CONNECT-INVENTORY.md](APP-STORE-CONNECT-INVENTORY.md) and the preserved [English listing/release notes](APP-STORE-LISTING-1.3.2.md).

Verified records include app identifiers, release/draft linkage, selected history, seven published privacy data types and the approved one-time Plus product. Asset Library lists 46 assets; only six filenames and one detail page were inspected, and original images were not downloaded. Build-37 technical details, individual review messages, remaining assets/localizations and app-level pricing/distribution are still incomplete. The session returned to sign-in on December 13.

The December 12 private record export passed the reconstructed validator on December 13: all 138 logs, 65 workouts and settings validated; all December 11 record IDs remain present. The validation manifest is kept beside the private export, outside public Git. This does not recover photo bytes or drafts, perform an import, or prove full app parity.

December 13 connection check: Device Hub reports the physical iPhone currently unavailable and asks for a nearby/USB connection. No additional phone feature checks were completed that day. Reconnect and unlock the same phone to resume read-only Training/program/tools inspection.

### Additional verification — December 13

[APP-STORE-CONNECT-FOLLOWUP.md](APP-STORE-CONNECT-FOLLOWUP.md) closes the earlier build-metadata, review-detail, app-level pricing/distribution and asset-file gaps: all 46 screenshot renditions are privately preserved and integrity-verified, with the six released screenshots identified separately. All nine visible review details were inspected; build 37 and Plus were approved together. No message bodies or attachment links were displayed in those detail views. Full questionnaire/localization coverage, original build-37 executable/source recovery and behavioral comparison remain separate work. Expo's project build list currently needs sign-in. The phone remains unavailable to Device Hub.

### User-supplied recording — December 14

See [VIDEO-REFERENCE-2026-12-14.md](VIDEO-REFERENCE-2026-12-14.md) for a timestamped five-tab visual inventory and eight source-supported reconstruction differences. The recording adds direct evidence for the Today Next planned entry point, workout composer controls, active-program schedule, Training summary/progress and CSV entry point. Program/lifting/training detail workflows remain unopened. The MP4 is privately hash-verified; personal data is excluded from Git. Newer visible record counts require a fresh account export. The clip itself does not show a version/build number. No app behavior was changed.
