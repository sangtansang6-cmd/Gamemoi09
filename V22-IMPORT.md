# V22.0 release import (feature branch only)

Upload **TQ-City-V22.0-Import.zip** to the repository root on branch `feat/v22-0-business-empire`. Do not extract it, rename it or upload to main.

The dedicated Actions workflow checks the pinned archive SHA-256, reconstructs and verifies seven snapshots from V21.5 through V22.0 against the v21.4 baseline, refuses overwrites, runs the V22.0 regression, Vercel build and eight-session HTTP test, and commits only to this feature branch after all checks pass.

Do not use the older Import Tuyen Quang City V20.0.2 workflow: it targets main.

This is a staging branch, not a production release. Any Preview generated before the import commit is not V22.0. Verify the deployment commit and /version.json. Do not merge until Safari/PWA and OAuth P0 checks pass.
