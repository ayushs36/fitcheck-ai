# Recovered build contents

Verified December 2, 2026. Primary target: **1.3.5 (41)**. Build **1.3.7 (45)** is separate retained evidence. The recovery copy lives at `/Users/ayushsharma/Developer/fitcheck-recovery-backups/evidence-2026-12-02/fitcheck-recovery-2026-11-16/`. The original evidence and archive remain untouched.

Both original IPAs passed ZIP integrity and their recorded SHA-256 checks. Their embedded JavaScript bundles exactly matched the extracted bundles. All 454 files copied to the recovery folder matched their original hashes. The full per-file manifest is private in its parent folder; a non-sensitive summary is in `validation/preservation-2026-12-02/evidence-integrity.json`.

| Contents | Build-41 evidence path | What it preserves |
|---|---|---|
| Original installable artifact | `build-41/application-acf7d3c4-adae-4e28-a174-898efb956890.ipa` | Compiled iOS app, bundle identity/version, embedded resources; installation still depends on signing/distribution rules |
| Complete extracted executable JS | `build-41/extracted/` | Exact Hermes bytes from the IPA |
| Full disassembly and function navigation | `build-41/hermes-disassembly.txt`, `function-index.tsv`, `functions.json` | 16,170 indexed functions, including framework/dependency code; this is not an app feature count |
| Selected feature excerpts | `build-41/feature-functions/index.json` | 60 selected functions/closures used during reconstruction; not the whole executable |
| Strings and literal data | `strings-lossless.json`, `literal-objects.json`, `literal-arrays.json` within `build-41/` | Decoded text/constants for deeper behavior investigation |
| Training templates and substitutions | `program-templates.recovered.json`, `exercise-alternatives.recovered.json` | Exact decoded static data used in the reconstruction |
| Widget | `DailyLogWidget.embedded.js`, `widget-provenance.json` | Embedded widget implementation and its provenance |
| Configuration and resources | `build-41/config/`, `archive-files.json`, `extracted/` | Recovered manifests/configuration and resource inventory |
| Backend | `backend/` | Recovered deployed functions, schema/policies and migration records as of recovery, not proven historical build-41 backend |
| FitCheck AI website | `web-deployment/` | Public assets and four recovered TSX page files; complete web source parity remains unproven |

Build 45 independently has 16,278 indexed functions and 68 selected excerpts. Differences between these counts do not establish specific added features. Follow the recorded build-specific evidence before porting behavior.

## What remains to recover or reconstruct

The IPA does not supply the original complete TypeScript project, comments, exact historical transitive dependency lockfile or old-Mac Codex chats. A working reconstruction exists in the permanent development repository, with known limitations in STATUS.md and RECOVERY-CHECKLIST.md. Do not label it the recovered original source.

For a missing behavior, start with the build-41 string/function index, inspect the full disassembly and related closures, map the evidence to the current implementation, then create focused tests and compare with TestFlight. Keep any newly authored fixes distinct from decoded behavior. Preserve unknowns instead of inventing missing features. Full disassembly and static data mean this investigation does not depend only on screenshots or memory.

## Expanded executable navigation — December 4

See [BUILD41-COVERAGE.md](BUILD41-COVERAGE.md) for the new 93-module / 1,595-function app selection, including anonymous and generated functions, and seven directly supported reconstruction gaps. All 16,170 functions were freshly decoded and validated against the preserved bundle. This supplements the original 60 selected excerpts; it is not a completeness or semantic-parity certificate.
