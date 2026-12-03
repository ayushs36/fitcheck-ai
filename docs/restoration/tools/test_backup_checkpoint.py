import contextlib
import importlib.util
import io
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('backup_checkpoint', Path(__file__).with_name('backup_checkpoint.py'))
backup = importlib.util.module_from_spec(spec)
spec.loader.exec_module(backup)


class BackupTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.repo = self.root / 'repo'
        subprocess.run(['git', 'init', '-q', '-b', 'codex/test', str(self.repo)], check=True)
        backup.git(self.repo, 'config', 'user.name', 'Synthetic Backup Test')
        backup.git(self.repo, 'config', 'user.email', 'backup@example.invalid')
        (self.repo / 'source.txt').write_text('preserved source\n')
        backup.git(self.repo, 'add', 'source.txt')
        backup.git(self.repo, 'commit', '-qm', 'Synthetic fixture')
        self.dest = self.root / 'backups'

    def run_backup(self, remote=False):
        with contextlib.redirect_stdout(io.StringIO()):
            return backup.checkpoint(self.repo, self.dest, remote)

    def test_restorable_unique_checkpoints(self):
        first, second = self.run_backup(), self.run_backup()
        self.assertNotEqual(first, second)
        manifest = json.loads((first / 'manifest.json').read_text())
        self.assertTrue(manifest['bundleRestoreDrillPassed'])
        for item in manifest['files']:
            self.assertEqual(backup.sha256(first / item['name']), item['sha256'])
        self.assertEqual(backup.git(self.repo, 'status', '--porcelain'), '')

    def test_uncommitted_work_is_not_silently_omitted(self):
        (self.repo / 'source.txt').write_text('unfinished changes')
        with self.assertRaisesRegex(ValueError, 'Uncommitted'):
            self.run_backup()
        self.assertFalse(self.dest.exists())

    def test_untracked_work_is_not_silently_omitted(self):
        (self.repo / 'new.txt').write_text('new feature')
        with self.assertRaisesRegex(ValueError, 'Uncommitted'):
            self.run_backup()

    def test_remote_match_then_unpushed_commit_rejected(self):
        remote = self.root / 'remote.git'
        subprocess.run(['git', 'clone', '-q', '--bare', str(self.repo), str(remote)], check=True)
        backup.git(self.repo, 'remote', 'add', 'origin', str(remote))
        folder = self.run_backup(True)
        self.assertTrue(json.loads((folder / 'manifest.json').read_text())['originMatchedAtCheck'])
        backup.git(self.repo, 'commit', '--allow-empty', '-qm', 'Not pushed')
        with self.assertRaisesRegex(ValueError, 'Origin branch'):
            self.run_backup(True)

    def test_repository_destination_rejected(self):
        with self.assertRaisesRegex(ValueError, 'outside'):
            backup.checkpoint(self.repo, self.repo / 'backups')


if __name__ == '__main__':
    unittest.main()
