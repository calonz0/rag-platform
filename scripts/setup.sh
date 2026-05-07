#!/usr/bin/env bash
# ────────────────────────────────────────────────────────────────
# RAG Platform — One-shot local setup script
# Run from project root: bash scripts/setup.sh
# ────────────────────────────────────────────────────────────────
set -e
BOLD='\033[1m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'

step() { echo -e "\n${BOLD}${GREEN}▶ $1${NC}"; }
warn() { echo -e "${YELLOW}⚠  $1${NC}"; }

step "1 — Checking prerequisites"
command -v node >/dev/null || { echo "Node.js not found. Install from https://nodejs.org"; exit 1; }
command -v docker >/dev/null || { echo "Docker not found. Install from https://docker.com"; exit 1; }
command -v ollama >/dev/null || warn "Ollama not found. Install from https://ollama.ai and run 'ollama serve'"

step "2 — Creating .env files"
[ -f apps/backend/.env ] || cp apps/backend/.env.example apps/backend/.env && echo "  Created apps/backend/.env"
[ -f apps/frontend/.env ] || cp apps/frontend/.env.example apps/frontend/.env && echo "  Created apps/frontend/.env"

step "3 — Installing backend dependencies"
cd apps/backend && npm install && cd ../..

step "4 — Installing frontend dependencies"
cd apps/frontend && npm install && cd ../..

step "5 — Starting Docker services (Postgres, Qdrant, Redis)"
docker compose up -d postgres qdrant redis
echo "  Waiting 10s for services to be healthy…"
sleep 10

step "6 — Running database migrations"
cd apps/backend && node scripts/migrate.js && cd ../..

step "7 — Pulling Ollama models (this may take a while)"
if command -v ollama >/dev/null; then
  ollama pull nomic-embed-text
  ollama pull qwen2.5:7b
else
  warn "Skipping Ollama model pull — Ollama not installed."
  warn "Run manually: ollama pull nomic-embed-text && ollama pull qwen2.5:7b"
fi

step "8 — Ensuring storage directories exist"
mkdir -p storage/uploads storage/processed

echo -e "\n${GREEN}${BOLD}✓ Setup complete!${NC}"
echo ""
echo "  Start backend:  cd apps/backend && npm run dev"
echo "  Start frontend: cd apps/frontend && npm run dev"
echo ""
echo "  Or run everything via Docker: docker compose up"
