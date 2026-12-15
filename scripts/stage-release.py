"""Offline release rehearsal. Never modifies the supplied live tree."""
import hashlib
import pathlib
import shutil
import sys
import tempfile

def manifest(root):
    return {str(p.relative_to(root)): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in root.rglob('*') if p.is_file()}

def rehearse(export, live, destination):
    export, live, destination = map(pathlib.Path.resolve, (export, live, destination))
    if destination.exists() or destination.is_relative_to(live) or destination.is_relative_to(export):
        raise ValueError('destination must be a new independent directory')
    for root in (export, live):
        if any(p.is_symlink() for p in root.rglob('*')):
            raise ValueError('symlinks require manual review')
    allowed = {'music', '_next'}
    for name in ('music', '_next'):
        if not (export / name).is_dir():
            raise ValueError('missing export directory: '+name)
    if not (export / 'music/index.html').is_file():
        raise ValueError('missing music page')
    before = manifest(live)
    shutil.copytree(live, destination)
    for name in sorted(allowed):
        for p in (export / name).rglob('*'):
            target = destination / p.relative_to(export)
            if p.is_dir():
                target.mkdir(parents=True, exist_ok=True)
                target.chmod(0o755)
            elif p.is_file():
                if p.name.startswith('.') or p.suffix.lower() not in {'.js','.css','.txt','.html','.json','.woff','.woff2','.png','.jpg','.svg','.webp','.ico','.map'}:
                    raise ValueError('unexpected export asset: '+str(p.relative_to(export)))
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(p,target)
                target.chmod(0o644)
    after = manifest(destination)
    protected = {k:v for k,v in before.items() if k.split('/')[0] not in allowed}
    assert all(after.get(k)==v for k,v in protected.items()), 'protected content changed'
    assert manifest(live)==before, 'original changed'
    print('REHEARSAL_PASS',len(protected),'protected files')

if __name__ == '__main__':
    if len(sys.argv)!=4:
        raise SystemExit('usage: stage-release.py EXPORT LIVE_COPY NEW_REHEARSAL_DIRECTORY')
    rehearse(*(pathlib.Path(x) for x in sys.argv[1:]))
