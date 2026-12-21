#!/usr/bin/env bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
PYTHON=/opt/homebrew/bin/python3.13

# ── colours ──────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
log()  { echo -e "${CYAN}[start]${NC} $*"; }
ok()   { echo -e "${GREEN}[ok]${NC}    $*"; }
warn() { echo -e "${YELLOW}[warn]${NC}  $*"; }

# ── cleanup on Ctrl-C ────────────────────────────────────────────────────────
PIDS=()
cleanup() {
  echo ""
  warn "Shutting down all services..."
  for pid in "${PIDS[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  exit 0
}
trap cleanup SIGINT SIGTERM

# ── helper: ensure venv + install deps ───────────────────────────────────────
setup_venv() {
  local dir=$1
  if [ ! -f "$dir/.venv/bin/python3" ]; then
    log "Creating venv in $dir"
    $PYTHON -m venv "$dir/.venv"
  fi
  "$dir/.venv/bin/pip" install -q -r "$dir/requirements.txt"
}

# ── 1. Flight Service (port 8002) ─────────────────────────────────────────────
log "Setting up flight-service..."
setup_venv "$ROOT/flight-service"
"$ROOT/flight-service/.venv/bin/uvicorn" main:app --app-dir "$ROOT/flight-service" --port 8002 --log-level warning &
PIDS+=($!)
ok "flight-service started (pid ${PIDS[-1]}) → http://localhost:8002"

# ── 2. MCP Server (stdio, spawned by ai-agent — just validate here) ───────────
log "Setting up mcp-server..."
setup_venv "$ROOT/mcp-server"
ok "mcp-server venv ready (spawned on-demand by ai-agent)"

# ── 3. AI Agent (port 8001) ───────────────────────────────────────────────────
log "Setting up ai-agent..."
setup_venv "$ROOT/ai-agent"
cd "$ROOT/ai-agent"
"$ROOT/ai-agent/.venv/bin/python3" -m uvicorn app.main:app --port 8001 --log-level warning &
PIDS+=($!)
ok "ai-agent started (pid ${PIDS[-1]}) → http://localhost:8001"
cd "$ROOT"

# ── 4. .NET Backend (port 5000) ───────────────────────────────────────────────
log "Building & starting .NET backend..."
cd "$ROOT/backend"
dotnet build -c Release -v quiet 2>/dev/null
ASPNETCORE_URLS=http://localhost:5000 dotnet run --project src/FlightBooking.Api -c Release --no-build &
PIDS+=($!)
ok "backend started (pid ${PIDS[-1]}) → http://localhost:5000"
cd "$ROOT"

# ── 5. Frontend (port 5173) ───────────────────────────────────────────────────
log "Setting up frontend..."
cd "$ROOT/frontend"
if [ ! -d node_modules ]; then
  npm install -q
fi
npm run dev -- --port 5173 &
PIDS+=($!)
ok "frontend started (pid ${PIDS[-1]}) → http://localhost:5173"
cd "$ROOT"

# ── Ready ─────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  All services running. Press Ctrl+C to stop everything.${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "  Frontend  → ${CYAN}http://localhost:5173${NC}"
echo -e "  Backend   → ${CYAN}http://localhost:5000/swagger${NC}"
echo -e "  AI Agent  → ${CYAN}http://localhost:8001/health${NC}"
echo -e "  Flights   → ${CYAN}http://localhost:8002/health${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

wait
