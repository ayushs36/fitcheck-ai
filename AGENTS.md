<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->


# FitCheck Coach recovery and development

Before making changes, read `docs/restoration/STATUS.md`, `docs/restoration/RECOVERY-CHECKLIST.md`, `docs/restoration/NATIVE-VALIDATION.md`, and `docs/restoration/BUILD41-COVERAGE.md`. Confirm the working directory, current branch, latest commit, and relevant outstanding checks.

- The permanent development checkout is `/Users/ayushsharma/Developer/fitcheck-coach-restored`, branch `codex/restore-build-41`. Work on the latest commit; do not reset to a checkpoint mentioned in an older chat.
- `/Users/ayushsharma/Developer/fitcheck-ai` is the preserved older GitHub baseline. The earlier restoration checkout in the Codex visualizations directory is also preserved. Do not develop in both copies or overwrite either baseline.
- The mobile app is in `mobile/`; the repository root also contains the original Next.js web app. Read mobile configuration before choosing run/build commands.
- Current reference, corrected by the user on December 12, 2026: the installed app, independently verified as 1.3.2 (37). The user says build 41 never went through. Do not install build 41 or replace the phone app. Read docs/restoration/CURRENT-APP-REFERENCE.md. Archived builds 41/45 and historical reconstruction remain evidence only; complete parity is unverified.
- Preserve Apple bundle identifier `com.ayushs36.fitcheckai`, EAS project ID `52e56b43-3cc7-4099-81d2-8635b55fcacd`, and widget group `group.com.ayushs36.fitcheckai`. Do not create another Expo project or upgrade dependencies as part of recovery.
- Implementation in the separate restoration checkout and simulator-only notification/photo/widget tests with synthetic data are already authorized. Continue within that scope without asking for it again. The user specifically approved publishing `codex/restore-build-41` to the existing public GitHub repository and setting up the official GitHub CLI on November 21; do not ask again for that branch backup. Other remote publishing, backend deployment, real-account data changes, purchases and replacement of TestFlight require the user's specific authorization.
- Keep recovered evidence separate from new fixes. Update the recovery status and relevant validation evidence when behavior or verification changes; state what remains unverified.
- Relevant checks from `mobile/`: `npm run typecheck`, `npm run test:cloud`, and `npm run typecheck:server` for backend changes. Run checks appropriate to the change; documentation-only edits do not need the full test suite.
- Plain `npm start` from `mobile/` runs local mode. The signed native QA products and reproduction commands are in NATIVE-VALIDATION.md. No private `.env` has been recovered here.
- `origin` in this permanent checkout points to GitHub. `recovery-local` points to the preserved prior checkout and is for reference only. The recovery branch was published and independently verified on November 22. Verify subsequent pushes before describing new commits as backed up; raw recovery archives and native products are not part of this source backup. Never push to `recovery-local`.

- Respect the user's instruction to leave their email alone. Do not inspect email apps or mail tabs during recovery work. GitHub authentication is configured; use terminal Git/GitHub CLI for repository operations.

- On November 22, the user chose to keep raw recovery archives local for now. Preserve them and do not repeatedly ask to upload them. This does not change the approved GitHub source-branch backup.

- Preservation workflow: after each authorized development session, review and commit intended source, push the approved recovery branch, verify the remote, and run `python3 docs/restoration/tools/backup_checkpoint.py --check-origin` from the repository root. Report dirty/unpushed failures rather than claiming backup success. Never auto-stage secrets or raw evidence. See docs/restoration/BACKUP-AND-RECOVERY.md and BUILD-CONTENTS.md. This is not a background backup service.
