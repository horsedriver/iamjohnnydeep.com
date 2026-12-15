"""Rehearse activation/rollback on disposable fixtures only."""
import os
import pathlib
import tempfile
import subprocess
import sys
import hashlib

def snapshot(root):
    return {str(p.relative_to(root)): (hashlib.sha256(p.read_bytes()).hexdigest(), p.stat().st_mode & 0o777)
            for p in root.rglob('*') if p.is_file()}

with tempfile.TemporaryDirectory() as tmp:
    root = pathlib.Path(tmp)
    live, export, candidate, backup = [root / n for n in ('live', 'export', 'candidate', 'backup')]
    for tree, files in ((live, {'music/index.html': b'old', '_next/old.js': b'old js', 'ep/ihr/track.mp3': b'public', 'private-rc2/.htaccess': b'auth', 'private-rc2/track.mp3': b'private'}), (export, {'music/index.html': b'new', '_next/new.js': b'new js'})):
        for name, data in files.items():
            p = tree / name
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(data)
    before = snapshot(live)
    subprocess.run([sys.executable, 'scripts/stage-release.py', str(export), str(live), str(candidate)], check=True)
    os.rename(live, backup)
    try:
        os.rename(candidate, live)
        assert (live / 'music/index.html').read_bytes() == b'new'
        assert (live / 'private-rc2/.htaccess').read_bytes() == b'auth'
        raise RuntimeError('simulated smoke test failure')
    except RuntimeError as err:
        assert str(err) == 'simulated smoke test failure'
        os.rename(live, root / 'rejected')
        os.rename(backup, live)
    assert snapshot(live) == before
    assert (root / 'rejected/music/index.html').read_bytes() == b'new'
    print('FIXTURE_ROLLBACK_PASS: original content and file modes restored')
