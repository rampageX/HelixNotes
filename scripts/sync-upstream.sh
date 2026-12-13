#!/usr/bin/env bash
# Merge GitLab main into the current local main. Never push or force-update.
set -euo pipefail

if [[ "$(git branch --show-current)" != main ]]; then
  echo "Switch to main before syncing." >&2
  exit 1
fi
if [[ -n "$(git status --porcelain)" ]]; then
  echo "Working tree must be clean." >&2
  exit 1
fi

git fetch --no-tags https://gitlab.com/ArkHost/HelixNotes.git refs/heads/main
upstream="$(git rev-parse FETCH_HEAD)"
if git merge-base --is-ancestor "$upstream" HEAD; then
  echo "Already synchronized."
  exit 0
fi
if ! git merge --no-edit "$upstream"; then
  git merge --abort
  echo "Upstream merge conflict. No changes pushed; resolve manually." >&2
  exit 1
fi
echo "Merged upstream $upstream into $(git rev-parse HEAD)."
