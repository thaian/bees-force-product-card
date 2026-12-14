#!/bin/bash
# Serve from bees-force-new-product-card (parent) so hub tabs can load
# preview/data/*.csv and ../donizete-variant-attrs/data/*.csv.
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$DIR/.." && pwd)"
PORT="${PORT:-8765}"
HUB="http://127.0.0.1:${PORT}/preview/index.html"

cd "$ROOT"
echo "BEES Force product card hub → ${HUB}"
echo "Donizete PED → http://127.0.0.1:${PORT}/donizete-variant-attrs/index.html"
echo "Partner deep link example → ${HUB}?partner=donizete"
echo "Press Ctrl+C to stop."
python3 -m http.server "$PORT"