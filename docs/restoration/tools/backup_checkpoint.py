#!/usr/bin/env python3
"""Create a verified, local-only backup of a clean committed Git branch.

Never commits, pushes, deletes old backups, or includes ignored/untracked files.
"""
import argparse
import datetime
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import uuid
import zipfile


def git(repo, *args):
    return subprocess.check_output(['git', '-C', str(repo), *args], stderr=subprocess.PIPE).decode().strip()


def sha256(path):
    digest = hashlib.sha256()
    with path.open('rb') as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def checkpoint(repo, destination, check_origin=False):
    repo = Path(git(repo, 'rev-parse', '--show-toplevel')).resolve()
    destination = destination.expanduser().resolve()
    if destination == repo or repo in destination.parents:
        raise ValueError('Choose a backup destination outside the source repository.')
    if git(repo, 'status', '--porcelain', '--untracked-files=all'):
        raise ValueError('Uncommitted or untracked files exist. Review and commit intended source first; nothing was backed up.')
    branch = git(repo, 'symbolic-ref', '--short', 'HEAD')
    commit = git(repo, 'rev-parse', 'HEAD')
    tree = git(repo, 'rev-parse', 'HEAD^{tree}')
    remote_match = None
    if check_origin:
        remote = git(repo, 'ls-remote', '--exit-code', 'origin', 'refs/heads/' + branch).split()
        remote_match = bool(remote and remote[0] == commit)
        if not remote_match:
            raise ValueError('Origin branch does not match HEAD. Review and push the approved source before claiming remote backup.')
    destination.mkdir(parents=True, exist_ok=True, mode=0o700)
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    folder = destination / ('source-' + stamp + '-' + commit[:8] + '-' + uuid.uuid4().hex[:8])
    folder.mkdir(mode=0o700)
    archive, bundle = folder / 'source.zip', folder / 'source.bundle'
    # Pin both outputs to the captured commit. Keep a partial folder if a later check fails.
    git(repo, 'archive', '--format=zip', '--prefix=fitcheck-coach-restored/', '-o', str(archive), commit)
    git(repo, 'bundle', 'create', str(bundle), 'refs/heads/' + branch)
    git(repo, 'bundle', 'verify', str(bundle))
    with zipfile.ZipFile(archive) as zipped:
        if zipped.testzip() is not None:
            raise ValueError('ZIP integrity verification failed.')
    with tempfile.TemporaryDirectory(prefix='fitcheck-restore-drill-') as temporary:
        restored = Path(temporary) / 'restored'
        subprocess.run(['git', 'clone', '--quiet', '--branch', branch, str(bundle), str(restored)], check=True, capture_output=True)
        if git(restored, 'rev-parse', 'HEAD') != commit or git(restored, 'rev-parse', 'HEAD^{tree}') != tree:
            raise ValueError('Restore drill did not reproduce the captured commit/tree.')
        git(restored, 'fsck', '--full')
    if git(repo, 'rev-parse', 'HEAD') != commit or git(repo, 'status', '--porcelain', '--untracked-files=all'):
        raise ValueError('Source changed during backup. Partial outputs retained; rerun at a stable checkpoint.')
    manifest = {
        'createdAtUtc': stamp, 'branch': branch, 'commit': commit, 'tree': tree,
        'originMatchedAtCheck': remote_match, 'bundleRestoreDrillPassed': True,
        'zipIntegrityPassed': True,
        'scope': 'Committed current branch and its reachable history only. Excludes ignored/untracked files, secrets, raw builds, app data and other branches.',
        'files': [{'name': path.name, 'bytes': path.stat().st_size, 'sha256': sha256(path)} for path in (archive, bundle)],
    }
    with (folder / 'manifest.json').open('x') as handle:
        json.dump(manifest, handle, indent=2)
        handle.write('\n')
    print(str(folder))
    return folder


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo', type=Path, default=Path.cwd())
    parser.add_argument('--destination', type=Path, default=Path.home() / 'Developer/fitcheck-recovery-backups/source-checkpoints')
    parser.add_argument('--check-origin', action='store_true', help='Read origin and require the current branch to match HEAD; never pushes.')
    args = parser.parse_args()
    os.umask(0o077)
    try:
        checkpoint(args.repo, args.destination, args.check_origin)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        # Avoid echoing remote error output which could contain credentials or private URLs.
        message = str(error) if isinstance(error, ValueError) else type(error).__name__ + ': backup did not complete'
        parser.exit(1, message + '\n')


if __name__ == '__main__':
    main()
