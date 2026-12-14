# App Store Connect follow-up — December 13, 2026

Read-only authenticated UI observation. No release, submission, price, distribution option or asset was changed. The earlier reviewed notes at commit f1499af were explicitly approved for public GitHub publication and pushed; a subsequent checkpoint verified origin and restored a Git bundle successfully. Raw images and detailed manifests are preserved privately; this sanitized follow-up records the new evidence and its limits.

## Build 37 technical metadata

Source: https://appstoreconnect.apple.com/apps/6810485632/testflight/ios/5ec0d86e-49a0-430b-bed2-b12bdaf814ce/metadata

- App: FitCheck Coach; binary state Validated; short version 1.3.2; bundle version 37.
- Uploaded October 28, 2026, 1:22 AM as displayed. Original filename: `6deae3ba-7f1c-4548-957f-cd123870ce0c.ipa`.
- Build SDK and build platform: `23F81a`; compressed size 31.2 MB; includes symbols Yes. This does not recover original source or the IPA itself.
- Bundle identifier: `com.ayushs36.fitcheckai`; arm64 architecture and required capability; device family iPhone; English localization.
- Minimum iOS 16.4, minimum macOS/LS system 12.0, minimum visionOS 1.0.
- On-demand resources, non-exempt encryption, SiriKit, Watch-only, iMessage/stickers, hidden app icon and Newsstand: No. Prerendered icon: Yes.
- App entitlements: Apple sign-in Default, production APNs, beta reports active, get-task-allow false, shared group `group.com.ayushs36.fitcheckai`.
- Embedded extension: `com.ayushs36.fitcheckai.ExpoWidgetsTarget`, same shared group, beta reports active, get-task-allow false. App and extension share the same Apple team identifier.
- Test Information: What to Test blank, an internal testing group; tester identities are excluded. No testers or groups changed and no build expired.

## App distribution and price

Source: https://appstoreconnect.apple.com/apps/6810485632/distribution/pricing

- Base country United States (USD). Current base-app price $0.00. All 175 country price rows displayed zero. This is separate from the approved one-time Plus purchase.
- 175 countries/regions available; the expanded list explicitly included China mainland.
- Public App Store distribution selected; education volume discount unchecked; tax category App Store software.
- Apple Silicon Mac availability enabled, Automatic macOS 12.0. The UI listed 1.3.2 and 1.3.8 as compatible while also saying developer verification was not completed. No compatibility claim beyond the displayed configuration or runtime test was made.
- Apple Vision Pro availability enabled, with versions 1.3.2 and 1.3.8 listed as compatible. This is not proof of testing on Vision Pro.
- The released version used manual release, kept the existing rating, and had Game Center off. Its release-date control labeled local time CST; this does not retroactively establish the timezone of every historic timestamp.

## Nine visible review submissions inspected

Source prefix: https://appstoreconnect.apple.com/apps/6810485632/distribution/reviewsubmissions/details/

| Submission ID | Submitted as displayed | Items and outcome |
|---|---|---|
| 413db54b-7d0a-4912-9715-5846a2dd0515 | Oct 28, 2026 1:26 AM | 1.3.2 (37) and FitCheck Coach Plus, both Approved; Review Completed; last updated by Apple |
| 78c3ec4e-d00c-4336-a8dc-fd8fdee03531 | Oct 27, 2026 11:39 PM | 1.3.2 (37) and Plus, both Removed; last updated by developer |
| 8ffde759-e934-4eed-a3f7-48711f7adbc3 | Oct 27, 2026 12:52 PM | iOS 1.3.0 Approved; Review Completed |
| 0afc8033-21f7-450b-9050-aab849ddb0d8 | Oct 17, 2026 4:04 PM | iOS 1.2.2 Approved; Review Completed |
| d8730a4a-6dbc-4789-a577-38e40ccd5856 | Oct 16, 2026 2:28 AM | iOS 1.2 Approved; Review Completed |
| e52e696f-da35-46d3-a861-755f503a07f7 | Oct 13, 2026 5:07 PM | iOS 1.1 Approved; Review Completed |
| 934f5eac-50e5-42a7-9f95-113d66390986 | Oct 1, 2026 8:59 PM | iOS 1.0 Approved; Review Completed |
| 2234365d-eba7-41e4-8c50-11342f4cce3a | Sep 24, 2026 9:00 PM | iOS 1.0 Removed; last updated by developer |
| c30d3589-9b1b-45b5-8b00-9321f75dcbd1 | Sep 20, 2026 2:35 PM | iOS 1.0 Removed; last updated by developer |

No message bodies or attachment links were displayed on these detail pages. This does not prove there were never other review communications or that records outside the overview's 180-day window were recovered.

## Asset inventory and recovered released screenshots

All **46 distinct asset rows** were read by scrolling the virtualized list. The private `asset-index.tsv` retains each ID, name, modification date and observed status. All rows were App Screenshots for iPhone with Face ID (large display); additional supported placement was collapsed in list view. There were 12 Approved rows and 34 Add for Review rows. Seven rows were modified November 7, 21 October 29, six October 14, six October 12 and six September 20.

The released English Media Manager explicitly showed these six existing assets:

1. 01-Your-Fitness.png
2. 02-Track-Every-Set.png
3. 03-Weight-Trends.png
4. 04-Understand-Progress.png
5. 05-Nutrition-and-Activity.png
6. 06-Progress-History.png

Source: https://appstoreconnect.apple.com/apps/6810485632/distribution/ios/version/deliverable/media-manager/iphone

The approved 01-Your-Fitness detail lists usage in versions 1.3.2, 1.3.0, 1.2.2, 1.2 and 1.1. The 1.3.2 usage was last modified October 27. Its native asset dimensions are 1242 × 2688. All six full-size Apple-served PNG renditions were downloaded using the browser's observed-asset export capability, then copied and hash-verified privately. They are not proven byte-identical to the developer's originally uploaded PNG files; the CDN serves image renditions.

The initial six 400×800 preview downloads failed. Loading individual detail pages exposed working 1242×2688 resources. A failure manifest is retained; the successful full-size download manifests identify exact URLs and hashes. The later November artwork remains separate from the released set; no association of draft artwork with build 37 is inferred.

## Remaining work

- Asset-file preservation completed later in this session: all 46 indexed assets have a full-size PNG rendition in all-assets/, each linked to its asset ID, status, modification date, source URL and verified SHA-256. All PNG dimensions, chunk CRCs, decompression and copied bytes passed verification. The 46 files total 53,426,621 bytes and have 46 distinct SHA-256 hashes. Original uploaded-file byte identity remains unproven.
- Inspect any additional version/localization/media assignments and unexamined age-rating/privacy questionnaires as needed; do not equate the inventory with a full Apple account archive.
- Find a retained original build-37 IPA or equivalent executable evidence if available, using the verified filename/build identity; the metadata page alone does not supply original TypeScript.
- Reconnect/unlock the phone for remaining Training/program/tools and Today/Overview comparisons. Device Hub currently reports it unavailable.
- Recover original progress-photo bytes separately from JSON records. Keep current phone app and real data intact.
- Verify isolated authentication/sync/billing workflows and behavior equivalence. Historical build-41 reconstruction is preserved but not certified equivalent to build 37.
- Private raw evidence remains local by user choice. Source GitHub backups do not protect these files against loss of this Mac.

Expo follow-up: the existing project build-list URL redirected to sign-in. Authentication is needed before inspecting any retained build-37 artifact; no Expo project or build was created. A local search of the preserved evidence metadata did not locate the verified original build-37 filename.

## Private archive location

`/Users/ayushsharma/Developer/fitcheck-recovery-backups/private-app-store-connect-2026-12-13/followup/` contains the full asset index, image files and manifests. The surrounding directory contains a ZIP archive and its verification manifest. Raw images, private price/proceeds files and personal phone records are not part of the public source branch.
