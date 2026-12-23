#!/usr/bin/env bash
# Checks that need no LLM and no API key. Needs the FalkorDB container running.
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PY="$ROOT/.venv/bin/python"
AURYN="$ROOT/.venv/bin/auryn"
FAILED=0

check() {
  local label="$1"; shift
  local out
  if out="$("$@" 2>&1)"; then
    echo "PASS  $label"; echo "$out" | tail -n 4 | sed 's/^/      /'
  else
    echo "FAIL  $label"; echo "$out" | tail -n 20 | sed 's/^/      /'; FAILED=1
  fi
}

# No API key reaches these checks.
py() { env -u ANTHROPIC_API_KEY -u ANTHROPIC_AUTH_TOKEN -u ANTHROPIC_BASE_URL -u ANTHROPIC_API_BASE ANTHROPIC_API_KEY= "$PY" "$ROOT/scripts/smoke_checks.py" "$@"; }

index_and_count() { # $1 = graph, rest = auryn_index.sh flags
  local graph="$1"; shift
  "$PY" -c "
from falkordb import FalkorDB
import sys
g = FalkorDB(host='127.0.0.1', port=int(sys.argv[2]))
if sys.argv[1] in g.list_graphs(): g.select_graph(sys.argv[1]).delete()
" "$graph" "${PORT}" || return 1
  "$ROOT/scripts/auryn_index.sh" "$@" "$ROOT/fixtures/smoke" "$graph" || return 1
  py count "$graph"
}

PORT="$(sed -n 's/^FALKORDB_PORT=//p' "$ROOT/.env" 2>/dev/null)"; PORT="${PORT:-16390}"

check "database ping and Cypher round trip" py db
check "graphrag_sdk import" py sdk
check "LLM request has no sampling parameters (local stub)" py payload
check "auryn CLI" env HOME="$ROOT/.auryn-home" AURYN_HOME="$ROOT/.auryn-home/.auryn" "$AURYN" ingest dir --help
check "auryn fast index of fixtures/smoke" index_and_count smoke_code
check "auryn deep index of fixtures/smoke" index_and_count smoke_code_deep --deep

exit $FAILED
