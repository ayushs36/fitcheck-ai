# Current-video layout reconstruction — December 14, 2026

The user explicitly requested continued work matching the app's appearance and structure in the supplied recording. This change follows the December 14 [video inventory](VIDEO-REFERENCE-2026-12-14.md), on top of the Today entry point at `979d509`. It is newly authored presentation code, not recovered original TypeScript or a claim of exact build-37 reproduction.

## Changed structure

- Today completion now has a heading/count badge and two rows of icon tiles for weight, calories, protein and steps. Completion still comes from the existing four-field helper. Icons use the already installed Ionicons package. Tiles expose their completion state to accessibility; they are informational because the recording did not establish tile-tap behavior.
- The blue palette is copied from the preserved original Git baseline. That is a source-backed design choice matching the video's blue direction, not a sampled or verified set of build-37 color values. The historical teal build-41 palette remains in Git history.
- Training now renders composer → Programs/free preview → Lifting tools (Plus) → saved workouts → Training summary → Training progress (Plus). The same draft/save/confirmation callbacks and entitlement conditions are retained. The editor's scroll anchor remains on the containing view.
- Programs has the Plus heading/badge, next-session line, weekday schedule, and prominent Start planned workout button. Consistency/progression/day detail is retained under Plan details. Existing selection, editing and custom-plan controls remain available. Choose another plan and Edit plan are not yet the video's exact side-by-side arrangement.
- Lifting tools now uses the Plus heading/badge and the observed description above the existing disclosure. Input validation and calculators are unchanged.
- Training summary replaces the old Training Coach heading and groups the existing detailed metrics/repeat-exercise information under Training details.
- Training progress now has three summary tiles, visible recent records using load × reps (or reps for an unweighted record), Training details and an in-card CSV action. The top three records use the existing utility's order; all records, estimated 1RM, muscle sets and 30/90-day comparisons remain in the detail disclosures. Record selection/math and CSV generation are unchanged.
- The paid goal roadmap now shows current/remaining/target tiles, a planned-date panel and the existing summary. Projection, weekly pace and other detail remain in Roadmap details. The free preview is unchanged.

No stored record, storage schema, account identity, product identifier, dependency version, backend or production app was changed. The unchanged original repository and private video remain preserved. Source changes are restricted to the separate restoration checkout and copied into the existing isolated native QA project for validation.

## Validation and remaining limits

Mobile TypeScript and all **286 existing tests** passed. These validate compilation and existing data/logic behavior; they do not prove native layout equivalence. The reused math/helper files are unchanged. The signed Release simulator build succeeded and passed strict signature verification. All 109 app/source files match the isolated native build input. All 13 snapshotted files matched after installation before launch. After the read-only UI checks, all seven storage values, the external storage file and the synthetic photo remained unchanged; only an OS launch-screen snapshot differed. See [verification.json](validation/video-layout-2026-12-14/verification.json).

Device Hub accessibility and screenshots verified the blue Today screen, four icon tiles and count badge before the daily form; Training renders its composer before the free program preview, saved workouts and Training summary. Training details opened to the existing synthetic metrics and repeat-exercise comparison, then closed successfully. No records were saved, purchases initiated or account data sent. This local-mode simulator has no Plus entitlement, so the planned-workout card, paid Programs, Lifting tools, Training progress and paid roadmap were compiled but not visually exercised.

Exact typography, spacing, colors, large-text/narrow-screen layouts, and paid-account screens still require visual acceptance. The full current-build binary/source is unavailable. The recording is only a 43-second populated-state walkthrough and cannot establish every interaction, edge case, purchase/sync flow or hidden screen. Do not describe this checkpoint as an identical copy of the installed app.
