#!/usr/bin/env bash
# Index a source tree into FalkorDB with Auryn. No LLM, no embeddings.
# Usage: scripts/auryn_index.sh [--deep] [SOURCE_DIR] [GRAPH_NAME]
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

DEEP=off
if [[ "${1:-}" == "--deep" ]]; then DEEP=inline; shift; fi
SOURCE="${1:-$ROOT/sample-repo}"
GRAPH="${2:-sample_code}"
[[ -d "$SOURCE" ]] || { echo "ERROR: $SOURCE does not exist" >&2; exit 1; }

# Read only the port: sourcing .env would hand the API key to this process.
PORT="$(sed -n 's/^FALKORDB_PORT=//p' "$ROOT/.env" 2>/dev/null || true)"
PORT="${PORT:-16390}"
NODE_DIR="$(dirname "$(command -v node)")"

# Clean environment: Auryn state stays in the project, no downloads, no telemetry.
exec env -i \
  HOME="$ROOT/.auryn-home" AURYN_HOME="$ROOT/.auryn-home/.auryn" \
  AURYN_CACHE_HOME="$ROOT/.auryn-home/cache" \
  PATH="$ROOT/.venv/bin:$NODE_DIR:/usr/bin:/bin" LANG=en_US.UTF-8 \
  AURYN_EMBED=0 AURYN_EMBED_MODE=off AURYN_USAGE_STATS=0 AURYN_AUTO_INSTALL=0 \
  AURYN_INGEST_DEPS=0 HF_HUB_OFFLINE=1 \
  AURYN_SCIP_TYPESCRIPT="$ROOT/node_modules/.bin/scip-typescript" \
  "$ROOT/.venv/bin/auryn" ingest --host 127.0.0.1 --port "$PORT" --graph-name "$GRAPH" \
  dir "$SOURCE" --trigger manual --deep "$DEEP" \
  --exclude-dir node_modules --exclude-dir dist
