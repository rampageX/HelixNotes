# rampageX HelixNotes fork

Upstream: https://gitlab.com/ArkHost/HelixNotes (main). License: AGPL-3.0-or-later.

Local change: embedded SVG data images in Markdown, supporting percent-encoded UTF-8 and Base64 in rich text and live preview without making SVG data links navigable.

## Upstream synchronization

The **Sync GitLab upstream** workflow runs daily at 02:17 UTC and can also be run manually. It merges upstream main into a candidate based on current main, runs frontend checks, unit tests, build and live-preview browser tests, and pushes only a successful fast-forward. Merge conflicts, failed tests or a concurrent change to main stop synchronization. It never force-pushes and does not overwrite tags or releases. It does not automatically publish new binaries.

For local use, on a clean main checkout run `bash scripts/sync-upstream.sh`. Review and test the result before pushing. The script itself does not push.

## Releases

Use **Release Windows x64** on main with a new `vX.Y.Z-rampage.N` tag. The ZIP contains the standalone Windows x64 executable and original license; GitHub provides matching source archives. The application retains the upstream internal version and updater settings. Use fork Releases for updates, not the upstream updater (which can replace the fork with an official build).
