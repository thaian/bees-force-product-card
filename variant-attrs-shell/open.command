#!/bin/bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${PORT:-8767}"
URL="http://127.0.0.1:${PORT}/variant-attrs-shell/index.html"

if command -v lsof >/dev/null 2>&1 && lsof -nP -iTCP:"${PORT}" -sTCP:LISTEN >/dev/null 2>&1; then
  open "$URL"
  exit 0
fi

( sleep 0.6 && open "$URL" ) &
exec "$DIR/serve.command"