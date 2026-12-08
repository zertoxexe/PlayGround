#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

RUNNER_TEMP="${RUNNER_TEMP:-/home/runner/work/_temp}"
OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:-$RUNNER_TEMP/omgithub-web}"
PORT="${PORT:-3000}"
export PORT

mkdir -p "$OPENCODE_WEB_DIR"

run_timed() {
  local label="$1"
  shift
  echo "[timing] $label: starting"
  /usr/bin/time -p "$@"
}

if [[ -f package-lock.json ]]; then
  run_timed "npm ci --no-audit --no-fund" npm ci --no-audit --no-fund
else
  run_timed "npm install --no-audit --no-fund" npm install --no-audit --no-fund
fi

run_timed "npm run build" npm run build

STATIC_DIR="$PROJECT_DIR/dist"
if [[ ! -f "$STATIC_DIR/index.html" ]]; then
  echo "Build defect: $STATIC_DIR/index.html does not exist." >&2
  exit 1
fi

run_timed "write deployment-output.json" /usr/bin/python3 - "$OPENCODE_WEB_DIR/deployment-output.json" "$PROJECT_DIR" "$STATIC_DIR" <<'PY'
import json
import sys

output, project, directory = sys.argv[1:]
with open(output, "w", encoding="utf-8") as handle:
    json.dump({"project": project, "directory": directory}, handle)
PY

echo "[timing] static server on port $PORT: starting"
exec /usr/bin/python3 -m http.server "$PORT" --directory "$STATIC_DIR" --bind 0.0.0.0
