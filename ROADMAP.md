# Roadmap

## v1.1 — Authentication & Multi-user
- [ ] JWT-based authentication middleware
- [ ] User registration and login
- [ ] Per-user session isolation
- [ ] Role-based access (admin, employee)

## v1.2 — Advanced RAG
- [ ] Hybrid search (semantic + BM25 keyword)
- [ ] Re-ranking (cross-encoder)
- [ ] Metadata filters in Qdrant (filter by document type, date)
- [ ] Configurable chunk strategy (sentence-level, paragraph-level)

## v1.3 — Document Management
- [ ] Document version history with diff view
- [ ] Bulk upload via ZIP
- [ ] Document categories / tags
- [ ] Scheduled re-indexing for updated files

## v1.4 — Performance & Observability
- [ ] Prometheus metrics endpoint
- [ ] Grafana dashboard for ingestion and query performance
- [ ] Query caching for repeated questions
- [ ] Streaming LLM responses (SSE)

## v1.5 — Model Management
- [ ] In-app model switcher (switch LLM without restarting)
- [ ] Support for multiple embedding models
- [ ] Automatic model pull on first run

## v2.0 — Multi-tenancy
- [ ] Multiple knowledge bases per department
- [ ] Qdrant collection per department
- [ ] Admin panel for collection management
