import pathlib, tempfile, subprocess, sys
with tempfile.TemporaryDirectory() as tmp:
    root=pathlib.Path(tmp)
    live=root/'live'; export=root/'export'; dest=root/'candidate'
    for name,content in {'ep/ihr/track.mp3':b'audio','private-rc2/.htaccess':b'auth','private-rc2/track.mp3':b'private','music/index.html':b'old','opava/index.html':b'other'}.items():
        p=live/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(content)
    for name,content in {'music/index.html':b'new','_next/chunk.js':b'js','ep/ihr/track.mp3':b'overwrite','private-rc2/.htaccess':b'bad'}.items():
        p=export/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(content);p.chmod(0o600)
    cmd=[sys.executable,'scripts/stage-release.py',str(export),str(live)]
    subprocess.run(cmd+[str(dest)],check=True)
    assert (dest/'music/index.html').read_bytes()==b'new'
    assert (dest/'_next/chunk.js').stat().st_mode & 0o777==0o644
    assert (dest/'private-rc2/.htaccess').read_bytes()==b'auth'
    assert (dest/'ep/ihr/track.mp3').read_bytes()==b'audio'
    assert (live/'music/index.html').read_bytes()==b'old'
    assert subprocess.run(cmd+[str(live/'unsafe')],capture_output=True).returncode!=0
    (export/'music/bad').symlink_to(live/'music/index.html')
    assert subprocess.run(cmd+[str(root/'bad')],capture_output=True).returncode!=0
    print('ISOLATED_TESTS_PASS')
