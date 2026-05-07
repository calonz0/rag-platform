# 08 — Versioning Strategy

## API Versioning

All API routes are prefixed with `/api/v1/`. When breaking changes are needed:

1. Create `src/api/v2/` with the new routes
2. Register under `/api/v2/` in `src/api/index.js`
3. Keep `/api/v1/` running until all clients migrate
4. Document changes in CHANGELOG.md

## Document Versioning

Documents support versioning via the `parent_id` and `version` columns:

- When a document is re-uploaded as a new version, set `parent_id = original_id` and `version = parent.version + 1`
- Old versions remain in the DB and can be queried
- v1.0 uses the reprocess endpoint to refresh the same record (not true versioning)
- True multi-version support is a v1.3 roadmap item

## Database Migrations

Migrations are numbered and idempotent (`IF NOT EXISTS`):

```
src/infrastructure/database/migrations/
  001_initial.sql     ← all v1.0 tables
  002_add_tags.sql    ← future: document tags
  003_add_users.sql   ← future: auth
```

Run all migrations in order with `node scripts/migrate.js`.

## Semver

This project follows [Semantic Versioning](https://semver.org/):

- `MAJOR` — breaking API changes
- `MINOR` — new features, backward compatible
- `PATCH` — bug fixes
