# App Store Connect recovery inventory

**December 13 follow-up:** [APP-STORE-CONNECT-FOLLOWUP.md](APP-STORE-CONNECT-FOLLOWUP.md) supersedes the pending build-metadata, review-detail, app-pricing and asset-file items below. Build-37 metadata, all nine visible submission details and app distribution/pricing were inspected. All 46 asset records and full-size PNG renditions are now preserved privately, including the six screenshots assigned to released 1.3.2. Historical observations below remain as recorded; no complete app-source or behavioral-equivalence claim is made.

Observed in the authenticated App Store Connect interface on December 12, 2026; recorded December 13. This is a read-only, partial inventory, not an export of all Apple records or original application source. On December 13 the session returned to sign-in before build-detail inspection could finish. No listing, price, permission, submission or release was changed.

## Which version is current

| Record | Verified state | Meaning for recovery |
|---|---|---|
| Released iOS version 1.3.2 | Ready for Distribution; linked binary 1.3.2, build 37 | Matches the installed phone app and the user's selected reference |
| Draft store version 1.3.8 | Prepare for Submission; linked binary 1.3.5, build 41 | A draft listing and an uploaded binary do not establish a release |
| TestFlight 1.3.5 (41), 1.3.4 (40), 1.3.3 (39), 1.3.2 (37) | Ready to Submit in the observed TestFlight list | TestFlight status is distinct from production distribution status |
| Archived EAS 1.3.7 (45) | Preserved separately in existing recovery evidence | Not shown in the observed TestFlight version list; no Apple distribution status established |

The user clarified that build 41 never went through. Use **installed/released 1.3.2 (37)** for current-app comparison. Do not replace the phone app. Preserve the historical reconstruction, archived builds and branch name without treating them as proof of build-37 equivalence.

Sources: [released version](https://appstoreconnect.apple.com/apps/6810485632/distribution/ios/version/deliverable), [draft version](https://appstoreconnect.apple.com/apps/6810485632/distribution/ios/version/inflight), [TestFlight](https://appstoreconnect.apple.com/teams/5b4faa46-ce88-4d3d-963b-3d8bfee9ce3d/apps/6810485632/testflight). These are authenticated, mutable pages; this document records the observation date.

The released version linked to [build 37](https://appstoreconnect.apple.com/apps/6810485632/testflight/ios/5ec0d86e-49a0-430b-bed2-b12bdaf814ce/metadata); the draft linked to [build 41](https://appstoreconnect.apple.com/apps/6810485632/testflight/ios/83f11f09-d9bc-431f-872b-b3f917301747/metadata). Build-37 technical metadata was not successfully captured before the session expired.

## App identity and configuration

- Name: FitCheck Coach. Subtitle: Fitness Progress Tracker.
- Apple app ID: `6810485632`. Bundle ID: `com.ayushs36.fitcheckai`. SKU: `EX1789006735275`.
- Primary language: English (U.S.). Primary category: Health & Fitness; no secondary category observed.
- Apple Standard License. Content-rights declaration says the app does not contain, show or access third-party content.
- Production and sandbox server-notification URLs were configured to the same RevenueCat endpoint. The private URL/token is deliberately excluded from this public inventory. This does not verify delivery or webhook processing.
- Age-rating summary: 9+ in 172 regions, Vietnam 12+, Brazil 10+, Korea ALL. The older-than-OS-26 summary showed global 4+ with regional exceptions. Individual questionnaire answers were not archived.
- Draft 1.3.8: manual release selected, phased release off, Game Center off, promotional text and What's New empty. No submission was performed.

Source: [App Information](https://appstoreconnect.apple.com/apps/6810485632/distribution/info). Existing EAS project ID remains `52e56b43-3cc7-4099-81d2-8635b55fcacd`; that identifier comes from the preserved project configuration, not this Apple page.

## Released English listing

Keywords: `fitness,weight,tracker,progress,calories,protein,steps,workout,strength,goals`.

- [Support](https://fitcheck-ai-psi.vercel.app/mobile-support)
- [Marketing](https://fitcheck-ai-psi.vercel.app/fitcheck-coach)
- Copyright: 2026 Ayush Sharma.

The description presents daily weight, calories, protein and steps, workout/exercise recording, seven-day moving averages, weight charts, nutrition/activity consistency, strength progression and target-weight progress. It identifies the app as general fitness information rather than medical advice. Exact observed English description and release notes are retained in `APP-STORE-LISTING-1.3.2.md`.

The 1.3.2 release notes explicitly announce optional one-time FitCheck Coach Plus; structured programs/custom plan editing; progression guidance, workout cues and lifting tools; records, volume, muscle balance and 30/90-day comparisons; detailed goal roadmap; training CSV export; Google/email sign-in; and design/reliability improvements. Core logging, charts, history and goals remain free according to those notes. This is release-documentation evidence, not a completed behavioral test of every item.

Review notes describe deterministic guidance from goal, targets, weight trend and logging consistency; Today, Training, Progress, Goals and Account; Apple/Google/email sign-in; Supabase private sync and account deletion; Apple purchases; Vercel support/privacy pages; and optional Plus. They state that the mobile app uses no OpenAI/other AI service and has no advertising/tracking or public social feed. These are submitted declarations, not independent verification of all runtime behavior. No review-account password was provided. Private reviewer contact fields are excluded.

## Published privacy disclosures

The privacy page showed published disclosures, labeled two months old:

| Data type | Declared purpose | Linked to identity |
|---|---|---|
| Name | App Functionality | Yes |
| Email Address | App Functionality | Yes |
| Fitness | App Functionality | Yes |
| Photos or Videos | App Functionality | Yes |
| Other User Content | App Functionality | Yes |
| User ID | App Functionality | Yes |
| Purchase History | Analytics and App Functionality | Yes |

Privacy-policy URL: https://fitcheck-ai-psi.vercel.app/mobile-privacy. User privacy-choices URL was blank. Product-preview groups were Contact Info, Purchases, Health & Fitness, User Content and Identifiers. The full questionnaire and tracking answers were not separately exported; do not infer them solely from this summary.

Source: [App Privacy](https://appstoreconnect.apple.com/apps/6810485632/distribution/privacy).

## Approved Plus purchase

| Field | Observed value |
|---|---|
| Reference/display name | FitCheck Coach Plus |
| Product ID | `com.ayushs36.fitcheckai.plus` |
| Apple purchase ID | `6826496829` |
| Type/status | Non-Consumable / Approved |
| Availability | All countries/regions selected |
| Base storefront/current price | United States, USD 19.99 |
| Family Sharing | Not enabled; Turn On control displayed |
| Tax category | Match parent app |
| English description | Unlock programs, progress insights, training CSV export |

Review notes identify a one-time purchase that unlocks programs, custom-plan editing, detailed training insights, goal-roadmap detail and CSV export; core tracking remains free; purchase is found in Account after sign-in. A review screenshot was present but was not downloaded. Optional promotional image was empty.

The pricing download `Prices.zip` was retrieved through the page and is preserved privately, with a checksum and ZIP integrity verification. It contains price/proceeds data and is excluded from public Git. Configuration approval does not establish a completed sandbox purchase/restore or correct RevenueCat account mapping.

Source: [Plus purchase](https://appstoreconnect.apple.com/apps/6810485632/distribution/iaps/6826496829).

## History observed

Times below are copied as displayed by Apple; the interface timezone was not established. Do not convert them to UTC or infer causation from ordering.

| Version | Selected observed events |
|---|---|
| 1.3.8 | Prepare for Submission, October 29, 2026, 12:07 AM |
| 1.3.2 | Ready for Distribution / Processing October 28, 7:58 PM; Pending Developer Release 7:49 PM; In Review 7:42 PM; Waiting/Ready for Review 1:26 AM; Prepare 1:25 AM; Developer Rejected 1:15 AM; prior Waiting/Ready October 27, 11:39 PM |
| 1.3.0 | Ready for Distribution October 27, 7:06 PM; Pending Developer Release 5:40 PM; In Review 5:39 PM |
| 1.2.2 | Ready for Distribution October 18, 3:30 PM; Pending Developer Release 3:27 PM; In Review 1:16 PM |
| 1.1 | Ready for Distribution October 14, 4:02 PM; Pending Developer Release 3:47 PM; In Review 1:24 PM |

The App Review overview showed completed reviews for 1.3.2, 1.3.0, 1.2.2, 1.2, 1.1 and 1.0, plus removed submissions. Individual review messages and attachments were not opened/archived. History expansion for 1.2 and 1.0 did not expose additional rows in this audit.

TestFlight uploads observed: build 41 October 29 at 1:34 AM; build 40 October 29 at 1:06 AM; build 39 October 29 at 12:08 AM; build 37 October 28 at 1:22 AM. These are Apple upload timestamps as displayed, not source commit dates.

## Screenshot/asset inventory is incomplete

Asset Library reported **46 assets**. Six visible entries, modified November 7, 2026, were:

- `01-Fitness-Progress.png` (19)
- `02-See-The-Signal.png` (20)
- `03-Goal-Route.png` (21)
- `04-Train-With-Context.png` (22)
- `05-Nutrition-Activity.png` (24)
- `06-FitCheck-Coach-Plus.png` (23)

These showed Add for Review and the large Face ID iPhone display category. The opened Fitness Progress asset detail showed Prepare for Submission, 1242 × 2688, original filename `01-Fitness-Progress.png`, and no prior usage. Its preview remained loading; no original image bytes were recovered from that page. These November assets are not evidence that they belonged to released build 37. The other 40 assets, localization assignments, previews and version-specific screenshots remain unarchived.

## Remaining recovery work

1. Renew the Apple session to inspect build-37 technical metadata, review messages/attachments, remaining assets, version-specific screenshots/localizations and app-level distribution/pricing. Do not submit or edit anything.
2. Continue read-only physical build-37 Training/program/tools and remaining Today/Overview checks. Compare each observed workflow with reconstructed source and keep unsupported equivalence claims open.
3. Preserve original progress-photo bytes separately from the JSON record export and screenshot reference. JSON excludes photo bytes and unfinished drafts.
4. Validate authentication, sync, billing and destructive edge cases only in an authorized isolated test environment. An existing signed-in account and active Plus display are not end-to-end tests.
5. Keep approved source commits pushed and verify local Git-bundle restore checkpoints. Private raw evidence remains local by the user's choice and is not protected against loss of this Mac by GitHub source backups.

Apple notices also mentioned age-rating location/dating answers due January 15, 2027 and China-related assessment/AIGC items due January 31, 2027. These were dashboard notices, not an assessment of applicability; China distribution and the full questionnaires were not checked.
