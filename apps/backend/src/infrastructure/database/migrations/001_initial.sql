-- RAG Platform Initial Migration
-- Run once to set up all tables

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email      VARCHAR(255) UNIQUE NOT NULL,
    name       VARCHAR(255) NOT NULL,
    role       VARCHAR(50)  DEFAULT 'employee',
    created_at TIMESTAMPTZ  DEFAULT NOW(),
    updated_at TIMESTAMPTZ  DEFAULT NOW()
);

-- ============================================================
-- DOCUMENTS  (supports versioning via parent_id)
-- ============================================================
CREATE TABLE IF NOT EXISTS documents (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename      VARCHAR(500) NOT NULL,
    original_name VARCHAR(500) NOT NULL,
    file_type     VARCHAR(50)  NOT NULL,
    file_size     BIGINT       NOT NULL,
    file_path     VARCHAR(1000) NOT NULL,
    status        VARCHAR(50)  DEFAULT 'uploaded',
    version       INTEGER      DEFAULT 1,
    parent_id     UUID         REFERENCES documents(id),
    chunk_count   INTEGER      DEFAULT 0,
    error_message TEXT,
    metadata      JSONB        DEFAULT '{}',
    uploaded_by   UUID         REFERENCES users(id),
    created_at    TIMESTAMPTZ  DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- ============================================================
-- DOCUMENT CHUNKS
-- ============================================================
CREATE TABLE IF NOT EXISTS document_chunks (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID    NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    content     TEXT    NOT NULL,
    token_count INTEGER,
    vector_id   VARCHAR(255),
    metadata    JSONB   DEFAULT '{}',
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CHAT SESSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_sessions (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title         VARCHAR(500),
    mode          VARCHAR(100) DEFAULT 'general',
    user_id       UUID         REFERENCES users(id),
    message_count INTEGER      DEFAULT 0,
    created_at    TIMESTAMPTZ  DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- ============================================================
-- CHAT MESSAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_messages (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id    UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role          VARCHAR(20)  NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content       TEXT         NOT NULL,
    model_name    VARCHAR(100),
    retrieval_ms  INTEGER,
    generation_ms INTEGER,
    total_ms      INTEGER,
    metadata      JSONB        DEFAULT '{}',
    created_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- ============================================================
-- MESSAGE SOURCES  (retrieved chunks used in each answer)
-- ============================================================
CREATE TABLE IF NOT EXISTS message_sources (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id      UUID  NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
    document_id     UUID  REFERENCES documents(id),
    chunk_id        UUID  REFERENCES document_chunks(id),
    chunk_content   TEXT,
    relevance_score FLOAT,
    filename        VARCHAR(500),
    chunk_index     INTEGER,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INGESTION JOBS
-- ============================================================
CREATE TABLE IF NOT EXISTS ingestion_jobs (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id  UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    status       VARCHAR(50) DEFAULT 'pending',
    queue_name   VARCHAR(100) DEFAULT 'document-ingestion',
    job_id       VARCHAR(255),
    started_at   TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error_message TEXT,
    metadata     JSONB DEFAULT '{}',
    created_at   TIMESTAMPTZ DEFAULT NOW(),
    updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_documents_status     ON documents(status);
CREATE INDEX IF NOT EXISTS idx_documents_file_type  ON documents(file_type);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_document_chunks_doc ON document_chunks(document_id);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user    ON chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_updated ON chat_sessions(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at ASC);

CREATE INDEX IF NOT EXISTS idx_message_sources_msg ON message_sources(message_id);

CREATE INDEX IF NOT EXISTS idx_ingestion_jobs_doc    ON ingestion_jobs(document_id);
CREATE INDEX IF NOT EXISTS idx_ingestion_jobs_status ON ingestion_jobs(status);
