# 07 — Deployment Guide

## Local Development

```bash
# 1. Start infrastructure
docker compose up -d postgres qdrant redis

# 2. Start Ollama on host
ollama serve &

# 3. Pull models
ollama pull nomic-embed-text
ollama pull qwen2.5:7b

# 4. Migrate database
cd apps/backend && node scripts/migrate.js

# 5. Start backend
npm run dev

# 6. Start frontend (new terminal)
cd apps/frontend && npm run dev
```

## Docker Compose (Recommended for Production)

```bash
# Copy and configure env
cp apps/backend/.env.example apps/backend/.env
# Edit as needed, especially OLLAMA_URL

# Build and start all services
docker compose up -d --build

# Run migration inside container
docker compose exec backend node scripts/migrate.js

# Check logs
docker compose logs -f backend
docker compose logs -f frontend
```

**Note**: Ollama is intentionally NOT in docker-compose.yml because it requires GPU access. Run it on the host and configure `OLLAMA_URL`.

### Linux hosts (Ollama on same machine as Docker)

On Linux, `host.docker.internal` may not resolve. Set:
```bash
# In docker-compose.yml backend environment:
OLLAMA_URL=http://172.17.0.1:11434
# Or use host networking for the backend container
```

### Updating OLLAMA_URL in docker-compose.yml

```yaml
# For Linux where host.docker.internal doesn't work:
environment:
  OLLAMA_URL: http://172.17.0.1:11434
```

## Ports

| Service | Port | Notes |
|---------|------|-------|
| Frontend | 5173 (dev) / 80 (docker) | React SPA |
| Backend API | 3001 | Express server |
| PostgreSQL | 5432 | |
| Qdrant HTTP | 6333 | REST API |
| Qdrant gRPC | 6334 | |
| Redis | 6379 | |
| Ollama | 11434 | Host-native |

## Storage Volumes

Files are stored in `storage/uploads/` and `storage/processed/`. These are bind-mounted in Docker so data persists across container restarts. Back these up along with PostgreSQL data.

## Database Backup

```bash
# Backup
docker compose exec postgres pg_dump -U raguser ragplatform > backup.sql

# Restore
docker compose exec -T postgres psql -U raguser ragplatform < backup.sql
```
