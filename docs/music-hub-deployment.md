# Music Hub release safety

The production /ep/ tree is managed separately and must never be deleted or
overwritten by a website build. No audio or personal photographs in Git.
The old destructive automatic deployment is intentionally replaced by build
validation only. Production promotion is manual pending a reviewed deploy
runner with authenticated SSH host verification, a private backup, normalized
public file modes, asset-first activation, media integrity checks, HTTPS
smoke tests, and rollback. Do not use the historical deploy workflow.
Camera tests must use synthetic media, never a real webcam.

## Parallel release boundary

Preserve the complete production /ep/ and /private-rc2/ trees, including
hidden access-control files. Preserve the authentication configuration
outside the document root. Never copy credentials or private release
assets into this public repository.

Before and after any future promotion, compare media manifests and verify
the public Music Hub returns HTTP 200 and the private RC2 entry returns
HTTP 401 without credentials. Verify protected media URLs separately.
Do not enable automatic promotion until these gates and rollback have
been tested in isolation. Coordinate with the RC2 release owner.

The rollback fixture test exercises a simulated smoke-test failure and
checks restoration of original content and file modes. It is not a
production activation implementation: directory renames are used only
inside disposable fixtures, not against the actual hosting document root.

The synthetic camera regression is a validation-only CI gate. It runs
against a loopback static export with a temporary browser profile and
fake media devices; it does not access the production site or real camera.
