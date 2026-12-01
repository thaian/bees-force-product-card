#!/bin/bash
# Serve from bees-force-new-product-card parent — preview/ via symlink.
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$DIR/.." && pwd)"
PORT="${PORT:-8767}"
SHELL="variant-attrs-shell"
SHELL_URL="http://127.0.0.1:${PORT}/${SHELL}/index.html"
echo "Manifest     →  ${ROOT}/preview/partner-manifest.json"

if ! "$DIR/scripts/ensure-preview-symlink.sh"; then
  echo "Could not link preview/ and icons/ — card chrome will 404." >&2
  exit 1
fi

CSV="$DIR/data/partner-portfolio-produtos.csv"
EMBED="$DIR/data/variant-shell-catalog-embed.js"
if [[ -f "$CSV" ]] && { [[ ! -f "$EMBED" ]] || [[ "$CSV" -nt "$EMBED" ]]; }; then
  echo "Atualizando embed a partir do CSV (pode estar vazio)…"
  python3 "$DIR/scripts/build-catalog-embed.py"
fi

cd "$ROOT"
echo ""
echo "  Shell (agnóstico)  →  ${SHELL_URL}"
echo "  Donizete (ref)     →  http://127.0.0.1:${PORT}/donizete-variant-attrs/index.html"
echo "  Hub preview        →  http://127.0.0.1:${PORT}/preview/index.html"
echo "  Atalho             →  ./open.command"
echo ""
echo "Ctrl+C para parar."
python3 -m http.server "$PORT"