# Backup and recovery

Updated December 2, 2026. No backup strategy guarantees that an app can never be deleted. The objective is to retain verified source and build evidence so it can be restored after loss.

## Current copies

| Material | Where it is | Survives loss of this Mac? |
|---|---|---|
| Current committed development source | GitHub branch `codex/restore-build-41` in `ayushs36/fitcheck-ai`, plus the permanent checkout | Yes, for commits pushed and verified |
| Original build 41 and 45 IPAs, full disassembly, assets, config, backend/web evidence | `/Users/ayushsharma/Developer/fitcheck-recovery-backups/evidence-2026-12-02/` and the preserved original Codex evidence directory | No independently controlled off-Mac backup verified |
| Source ZIP and Git bundle checkpoints | `/Users/ayushsharma/Developer/fitcheck-recovery-backups/source-checkpoints/`; older checkpoints also remain in the original evidence base | Local copies alone do not |
| Secrets, signing credentials, user fitness records, photos, Codex chats | Not included in the source checkpoints | Not established by this workflow |

Time Machine reported no configured destinations on December 2. The user chose to retain raw evidence locally; it has not been uploaded to the public GitHub repository. A future external-drive or private cloud backup of the recovery folder is the remaining protection against losing these raw artifacts with this Mac. A second folder on this disk protects against some accidental folder removal, not hardware failure.

## Finish every development session

1. Work in `/Users/ayushsharma/Developer/fitcheck-coach-restored`. Save editor buffers, review `git status` and the diff, and run the checks relevant to the changes.
2. Commit intended source and update the recovery status. Review new files before staging; never commit private environment files, credentials, raw IPAs or user data to the public repository.
3. Push the specifically approved recovery branch and verify its remote commit. Do not force-push or overwrite `main` as a backup step.
4. From the permanent repository root, run:

```sh
python3 docs/restoration/tools/backup_checkpoint.py --check-origin
```

The command creates a unique private local directory containing `source.zip`, `source.bundle`, and `manifest.json`. It verifies ZIP integrity, verifies the Git bundle, clones the bundle into a temporary directory, compares the restored commit and tree, and runs `git fsck --full`. The manifest records SHA-256 checksums. It never removes older backups or sends files anywhere; `--check-origin` only reads the remote branch. Existing checkpoints are not overwritten.

The command refuses dirty/untracked source and a mismatched remote. It deliberately does not silently treat uncommitted work as backed up. Ignored files and unsaved editor buffers are excluded; review them separately. Only the current branch and its reachable history are included. This is an on-demand tool and a development-session rule, not an installed background backup service.

## Restore source on another Mac

Preferred, into a new directory:

```sh
git clone --branch codex/restore-build-41 --single-branch https://github.com/ayushs36/fitcheck-ai.git fitcheck-coach-restored
```

Or use a verified local checkpoint: compare `source.bundle` SHA-256 with `manifest.json`, then run `git clone --branch codex/restore-build-41 /absolute/path/source.bundle fitcheck-coach-restored`. Compare `git rev-parse HEAD` and `HEAD^{tree}` with the manifest and run `git fsck --full`. Keep the old copy untouched until verification succeeds. Read AGENTS.md and the recovery status before installing dependencies or generating native files. Update the clone's `origin` to the existing GitHub repository only when resuming approved publishing.

The ZIP contains committed files for inspection without Git. It is not the raw IPA archive. The Git bundle retains current-branch history. Neither includes private environment variables, provisioning credentials, dependencies, application data, or the missing old-Mac chat history.

## Preserve future production builds

Before a separately approved EAS build, save and push the exact clean source commit and create a verified checkpoint. Record the commit, Expo/app version, EAS build ID, runtime/dependency lockfiles and any OTA update ID used. Retain the resulting IPA and build metadata in private backup storage; hash them and associate them with that commit. This makes a future build traceable to source instead of relying on an IPA to reconstruct TypeScript. This instruction does not authorize a build, submission, OTA release or deployment.

## Build contents and app data are different

See BUILD-CONTENTS.md for the recovered executable evidence. Original TypeScript, comments, historical lockfile and complete development history were not recovered from the IPAs. Reconstructed feature parity remains a separate test task.

Source/build backups do not preserve an iPhone user's local records. The current in-app JSON export includes saved logs, workouts and settings, but excludes drafts and photo bytes. Do not uninstall/reset a real app or assume a TestFlight replacement is safe for its data without a separately verified data backup.
