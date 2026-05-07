# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-05-06

### Added
- Initial release of RAG Knowledge Assistant
- Document ingestion pipeline (PDF, DOCX, XLSX, CSV, TXT)
- Local embedding via Ollama `nomic-embed-text`
- Local LLM inference via Ollama `qwen2.5:7b`
- Vector storage in Qdrant
- Metadata & chat storage in PostgreSQL
- Async ingestion queue with Redis + BullMQ
- React frontend with Dashboard, Documents, Chat, Sessions, Admin, Settings pages
- Chat modes: General, Customer Service, Technical Support, Sales, Warranty, Compatibility
- Timing metrics per response (retrieval_ms, generation_ms, total_ms)
- Source panel showing chunk excerpts and relevance scores
- Session persistence with auto-titling
- Docker Compose for Postgres, Qdrant, Redis, Backend, Frontend
- Database migrations
- Versioned API at `/api/v1`
