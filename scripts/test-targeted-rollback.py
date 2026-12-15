"""Disposable fixture only: asset-first file replacement and rollback."""
import pathlib
import tempfile
import shutil
import hashlib
import os

def snapshot(root):
    return {str(p.relative_to(root)): (hashlib.sha256(p.read_bytes()).hexdigest(), p.stat().st_mode & 0o777)
            for p in root.rglob('*') if p.is_file()}

with tempfile.TemporaryDirectory() as tmp:
    root = pathlib.Path(tmp)
    live, backup, export = [root / n for n in ('live', 'backup', 'export')]
    for tree, entries in ((live, {'music/index.html': b'old page', '_next/old.js': b'old asset', 'ep/track.mp3': b'public', 'private-rc2/.htaccess': b'auth', 'private-rc2/track.mp3': b'private'}), (export, {'music/index.html': b'new page', '_next/new.js': b'new asset'})):
        for name, data in entries.items():
            p = tree / name
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(data)
    before = snapshot(live)
    journal = []
    backup.mkdir(mode=0o700)
    for rel in ('_next/new.js', 'music/index.html'):
        dest = live / rel
        saved = backup / rel
        existed = dest.exists()
        if existed:
            saved.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(dest, saved)
        journal.append((rel, existed))
        with tempfile.NamedTemporaryFile(dir=dest.parent, delete=False) as staged:
            staged.write((export / rel).read_bytes())
            staged_path = pathlib.Path(staged.name)
        staged_path.chmod(0o644)
        os.replace(staged_path, dest)
    assert (live / 'music/index.html').read_bytes() == b'new page'
    assert (live / '_next/old.js').read_bytes() == b'old asset'
    assert all(snapshot(live)[k] == v for k,v in before.items() if not k.startswith(('music/', '_next/')))
    print('TARGETED_ACTIVATION_PASS')
    for rel, existed in reversed(journal):
        dest = live / rel
        if existed:
            shutil.copy2(backup / rel, dest)
        else:
            dest.unlink()
    assert snapshot(live) == before
    print('TARGETED_ROLLBACK_PASS')
