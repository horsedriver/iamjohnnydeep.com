# Music Hub release safety

The production /ep/ tree is managed separately and must never be deleted or
overwritten by a website build. No audio or personal photographs in Git.
The old destructive automatic deployment is intentionally replaced by build
validation only. Production promotion is manual pending a reviewed deploy
runner with authenticated SSH host verification, a private backup, normalized
public file modes, asset-first activation, media integrity checks, HTTPS
smoke tests, and rollback. Do not use the historical deploy workflow.
Camera tests must use synthetic media, never a real webcam.
