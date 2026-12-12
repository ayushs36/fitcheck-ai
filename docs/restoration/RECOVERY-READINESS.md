# Recovery readiness — December 5, 2026

**Current reference correction — December 12, 2026:** The user selected the installed app, verified as **1.3.2 (37)**, and clarified that build 41 never went through. Do not install build 41. Read [CURRENT-APP-REFERENCE.md](CURRENT-APP-REFERENCE.md) before continuing. Build-41 targets and checks below are historical evidence and are superseded for current phone comparison.

Target: TestFlight 1.3.5 (41). Development checkout: `/Users/ayushsharma/Developer/fitcheck-coach-restored`. This is a reconstruction with documented new safeguards, not the original missing TypeScript or a certified TestFlight clone.

## Completed locally in this checkpoint

- **286 tests passed**, mobile and backend TypeScript passed, and the Next.js production build passed. Logs are in `validation/completion-2026-12-05/`.
- Fixed the deletion contract locally: authenticated Google/email identities can send `{confirmed: true}`. An Apple-linked identity still requires a fresh matching Apple code and successful revocation. Server-verified identities determine the target and credential requirement; client provider/user-ID fields cannot override it. Unknown, anonymous, foreign and ambiguous Apple identities fail closed. Rate limiting, photo cleanup and delayed device-cache cleanup remain in place. This is a new fix, not recovered historical server code. **Not deployed.**
- The client checks fresh verified linked identities before selecting its prompt, rather than relying only on the primary-provider label. Failed/rejected requests cannot be reported as deletion success.
- Moved reminder controls from Today to Account/Settings. Saves merge only reminders into current settings, preserving updated goals/programs. Scheduling uses current date, saved log/draft and weekly-review state; unreadable data prevents saving. Unmounted account controls do not schedule a late update.
- A signed local iOS Release product was installed on the existing synthetic simulator after a full data snapshot. All seven prior stored values and image bytes matched before launch. Its 106 mobile source files match the tested checkout.
- Account reminder enabling and persistence through simulator restart were observed. The native daily request was a repeating 20:00 calendar trigger. Disabling from Account left no pending FitCheck requests. Two saved daily logs and two workouts remain.
- The small widget rendered 0/4; its touch action reopened the previously active Account screen. The medium widget rendered “Today's check-in,” 0/4 and “4 items left to log.” This verifies app opening, not navigation directly to Today. Midnight/background refresh, actual delivery and timezone/DST remain unverified.
- All **10 preserved public website pages** match the fresh build's normalized server-rendered body text and links. All **four recovered page source files** match their recorded hashes. This does not compare CSS/hydrated interactions, private routes, unpublished source or server-side AI execution. The Vercel deployment source viewer now requires login.

The signed cloud-enabled simulator product also built and installed successfully, with all 106 mobile source hashes matching this checkpoint. Google sign-in was initiated but remained busy at the last observation; no credentials were entered and no successful live session or sync was verified. A simulator-log diagnostic did not execute because automatic approval review could not complete due to a usage limit. Evidence: `cloud-build-summary.json`, `cloud-install-preservation.json`, and `cloud-sign-in-status.json` in the validation folder.

## Remaining work and exact prerequisites

| Work | Current limit | Next concrete step |
|---|---|---|
| Live deletion backend | New server/client contract is local only | Reauthenticate to Supabase, compare current deployed files/config with the saved reference, review the tested patch and authorize deployment before using a disposable account. Never delete the designated account without final confirmation. |
| Sign-in/sync/photos | Synthetic tests and signed startup exist; no completed live login yet | Finish sign-in on the separate cloud QA simulator with the user-designated test identity. Preserve existing cloud records; use clearly labeled synthetic entries for the authorized workflow. |
| Purchases/restores | RevenueCat code is restored; no App Store sandbox transaction verified | Use a configured sandbox tester and offering, with transaction-specific authorization. No entitlement bypass or production purchase is part of this checkpoint. |
| Physical TestFlight comparison | Xcode's device inventory showed only this Mac and simulators | Connect/unlock the iPhone with TestFlight 1.3.5 (41) and trust this Mac. Preserve that installation; do not overwrite it with the reconstruction. |
| Remaining semantic parity | 93 factories/1,595 associated functions indexed; not all branches compared | Continue function-level review of goals/coaching, dates/units, drafts, program validation, exports and paid UI. Passing tests and matching strings are not coverage percentages. |
| Remaining website source | Public SSR matches; full Vercel source inaccessible without login | Reauthenticate to the existing deployment viewer and compare remaining source; do not infer hidden source from matching HTML. |
| Off-Mac raw archive | Local evidence/checkpoints preserved; destination undecided | Keep private artifacts local until the user selects a private cloud destination or drive. Do not upload raw builds to the public source repository. |

The user requested all remaining work, identified a test account, and asked how to connect an iPhone. The USB/unlock/Trust steps were explained. Their “idk” answer did not select a private backup destination. No real account has been deleted, no purchase made, and no backend or TestFlight replacement deployed in this checkpoint.
