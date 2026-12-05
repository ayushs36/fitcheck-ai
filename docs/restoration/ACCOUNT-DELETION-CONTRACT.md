# Build 41 account-deletion contract

Audited December 4, 2026 against reconstructed source `b3517bd` and preserved backend files recovered November 16. This is a source and offline contract audit, not a live deletion test or proof of the backend deployed when TestFlight 1.3.5 (41) shipped.

## New local server fix — December 5

The new local adapter accepts verified Google/email identities as well as Apple. It rejects missing/unsupported/foreign identities and ambiguous or malformed Apple subjects. An Apple identity linked to a Google/email-primary account still requires Apple verification and revocation. The handler chooses this requirement from the authenticated server result, rejects extra provider/user-ID fields and unexpected credentials, rate-limits the verified owner, cleans photos and only then deletes that owner. The client now queries fresh verified identities when choosing its prompt. This is newly authored behavior; the preserved backend files remain unchanged.

The current suite passes **286 tests** and both mobile/backend type checks. The updated offline probe records the new contract beside the untouched original in `validation/completion-2026-12-05/deletion-contract.json`; the older rejection report is retained as historical evidence. Existing Apple tests still pass. Standard-flow tests cover success, target/credential injection, cleanup failure, unsupported/foreign identity and linked-Apple bypass attempts. No backend deployment or real deletion has occurred. Before deployment, reauthenticate to Supabase and compare the then-current deployment to the preserved reference; request approval for the concrete patch. A real account deletion still requires final confirmation.

## Client restoration follow-up — December 5

The provider field, standard flow and dispatch are now reconstructed from the IDs below. Account uses the recovered heading `Your account` (function 6753, object at bytecode offset 2281492) and email fallback `Signed-in account`. The native dispatcher also applies the existing writable cleanup-journal safeguard to the standard path; that preflight is a reconstruction safeguard, not a claim about the original standard flow.

**275 tests passed**, including 13 new tests covering confirmation, identity changes, strict server confirmation, provider provenance, native dispatch and journal failure, and three integrations joining the actual client flow/session/remote adapter to the recovered handler and adapter with synthetic services. Rejected Google-only, email-only and Google-primary/Apple-linked requests preserve records and pending edits, keep the session active and never sign out or invoke server mutations. Mobile TypeScript and cloud iOS Hermes export passed. No native build was installed and no real account was accessed. Evidence: `validation/account-provider-2026-12-05/`.

The backend is unchanged: these additions restore the evidenced client behavior but do not make non-Apple deletion work against the recovered server. The old offline probe remains valid. Provider information is taken from verified app metadata, never editable user metadata; an offline-opened session has no assumed provider. The original primary-provider dispatch is not a complete linked-identity server policy. That policy and live validation remain open.

## Confirmed mobile behavior in the archived build

| Evidence | Recovered behavior |
|---|---|
| Function 6558 → wrapper 9043 → generator 11358 | Standard deletion accepts expected user ID, explicit confirmation and dependency adapter. It rejects missing confirmation/ID, verifies the account matches, calls `deleteRemote({confirmed: true})`, and requires an object with `deleted === true` before returning `deleted`. It does not request an Apple credential. |
| Generator 11358, literal object `1882:175` | The standard request body is exactly `{confirmed: true}`. The generator's completion object `716:117048` contains the return value `deleted`. |
| Account callback 15987 | Branches on `session.provider === 'apple'`. Apple uses `confirmAppleAccountDeletion`; all other values use the standard flow with `createAccountDeletionRemote(getMobileCloudClient(), userId)`. |
| Session generator 13060 | Exposes `user.app_metadata?.provider ?? null`. This is client dispatch information, not authority to delete an account. |
| Account renderer 6753 | Missing email falls back to `Signed-in account`. The reconstruction still falls back to `Apple-linked account` and always displays `Signed in with Apple`; this is another difference within the provider-aware account-screen gap. |

The decoded instruction file has SHA-256 `a9c965b5380496df8220240ee83fb267df22a2fe1e4982c44462ad3577e0a5fb`. The original IPA and the lossless strings, literal objects and functions remain in the private evidence archive. Reproduce inspection with `tools/inspect_functions.py` using IDs 6558, 9043, 11358, 15987, 13060 and 6753. No original TypeScript for this flow was recovered.

## Offline reproduction against both backend copies

`validation/deletion-contract-2026-12-04/probe.json` records ten passing scenario checks across five scenarios, run against both the preserved recovered backend and the current reconstruction. It includes exact source hashes. All accounts, tokens and service responses are synthetic; global `fetch` is disabled and no Supabase client is constructed.

| Synthetic identity and request | Both copies return | Effects after authentication |
|---|---|---|
| Google only; `{confirmed: true}` | 401 `apple_account_required` | None |
| Email only; `{confirmed: true}` | 401 `apple_account_required` | None |
| Google primary with a linked Apple identity; `{confirmed: true}` | 400 `deletion_confirmation_required` | None |
| Apple identity without a code; `{confirmed: true}` | 400 `deletion_confirmation_required` | None |
| Matching Apple identity with a synthetic fresh code | 200 `{deleted: true}` | Synthetic rate-limit claim → code exchange → revocation → empty photo listing → user deletion |

The recovered server adapter verifies the bearer through `getUser`, then requires exactly one matching Apple identity and a nonempty Apple subject. The handler independently requires both that subject and a fresh authorization code. The original and current handler hashes match; the adapter hashes differ because the reconstruction has the already documented photo-pagination safeguard. These results establish an incompatibility between the recovered standard request and these backend files. They do **not** establish that Google/email deletion failed in the historical release or that these files are today's deployed backend.

Run the probe from the repository root:

```sh
node --experimental-strip-types docs/restoration/tools/check_deletion_contract.mjs
```

To compare preserved files as well, add `--reference-dir` followed by the private evidence `backend/delete-account` directory recorded in STATUS.md. The probe prints JSON and writes no app or server data. It intentionally asserts the currently observed limitations; revise the expectations if a separately reviewed contract changes.

## State at a776c87 and remaining server requirements

At audit commit a776c87, the client lacked the standard flow/provider field and always invoked Apple confirmation. The December 5 follow-up restores these client parts. Restoring only the missing client branch would route Google/email requests into the proven backend rejection. Changing only the server to accept a client-supplied provider or account ID would also be incorrect; the authenticated server identity must determine the target and applicable credential requirements.

Before implementing a complete provider-aware flow:

1. Preserve the Apple verification/revocation path and the account identity checks, explicit confirmation, owner-scoped photo cleanup, failure reporting and delayed local-cache cleanup already present.
2. Define how non-Apple and linked-provider accounts are handled using server-verified identities. A Google-primary account linked to Apple demonstrates why the client's primary provider alone cannot determine the server's requirements. Any new policy is newly authored work, not recovered historical source.
3. Add synthetic integration tests for supported providers, linked/ambiguous identities, account switching, missing confirmation, service failures and retained device data. Reconstruct provider-aware labels and the supported client dispatch without implying the live backend has changed.
4. Review the concrete backend/client patch before requesting deployment approval. Current recovery authorization covers local implementation, not production deployment or deletion of a real account. Live validation needs a specifically approved disposable test account and the reviewed backend.

No app source, backend implementation, user account or production service changed during the December 4 contract audit. The 262-test/native-build checkpoint remains `b3517bd`; this offline probe is additional evidence, not a new app build.
