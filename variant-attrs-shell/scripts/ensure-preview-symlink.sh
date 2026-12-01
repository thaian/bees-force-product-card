#!/bin/bash
# preview/ and icons/ must point at ../preview (required for local http.server in this folder).
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$DIR"
for name in preview icons; do
  target="../preview"
  if [[ "$name" == "icons" ]]; then
    target="../preview/icons"
  fi
  if [[ -L "$name" && "$(readlink "$name")" == *"preview"* ]]; then
    continue
  fi
  if [[ -e "$name" && ! -L "$name" ]]; then
  echo "Remove $DIR/$name (not a symlink) and re-run." >&2
    exit 1
  fi
  ln -sfn "$target" "$name"
  echo "Linked $name -> $target"
done