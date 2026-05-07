// ─── Document ────────────────────────────────────────────────────────────────
export type DocumentStatus =
  | 'uploaded' | 'queued' | 'processing' | 'parsed'
  | 'chunked' | 'embedded' | 'indexed' | 'failed' | 'archived';

export interface Document {
  id: string;
  filename: string;
  original_name: string;
  file_type: string;
  file_size: number;
  file_path: string;
  status: DocumentStatus;
  version: number;
  parent_id: string | null;
  chunk_count: number;
  error_message: string | null;
  metadata: Record<string, unknown>;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentChunk {
  id: string;
  document_id: string;
  chunk_index: number;
  content: string;
  token_count: number | null;
  vector_id: string | null;
  created_at: string;
}

// ─── Chat ─────────────────────────────────────────────────────────────────────
export type ChatMode =
  | 'general' | 'customer_service' | 'technical_support'
  | 'sales' | 'warranty' | 'compatibility';

export interface ChatSession {
  id: string;
  title: string;
  mode: ChatMode;
  user_id: string | null;
  message_count: number;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model_name: string | null;
  retrieval_ms: number | null;
  generation_ms: number | null;
  total_ms: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
  sources?: MessageSource[];
}

export interface MessageSource {
  id: string;
  message_id: string;
  document_id: string | null;
  chunk_id: string | null;
  chunk_content: string | null;
  relevance_score: number | null;
  filename: string | null;
  chunk_index: number | null;
  created_at: string;
}

// ─── API Response shapes ─────────────────────────────────────────────────────
export interface TimingMetrics {
  retrievalMs: number;
  generationMs: number;
  totalMs: number;
}

export interface FormattedSource {
  index: number;
  documentId: string;
  filename: string;
  fileType: string;
  chunkIndex: number;
  chunkContent: string;
  relevanceScore: number;
}

export interface ChatResponse {
  messageId: string;
  answer: string;
  sources: FormattedSource[];
  timing: TimingMetrics;
  model: string;
}

// ─── Admin ───────────────────────────────────────────────────────────────────
export interface ServiceStatus {
  status: 'ok' | 'error' | 'unknown';
  error?: string;
  [key: string]: unknown;
}

export interface AdminStatus {
  api: ServiceStatus;
  database: ServiceStatus;
  qdrant: ServiceStatus;
  redis: ServiceStatus;
  ollama: ServiceStatus;
  queue: { waiting: number; active: number; completed: number; failed: number; delayed: number };
  config: {
    llmModel: string;
    embeddingModel: string;
    topKResults: number;
    maxChunkSize: number;
    chunkOverlap: number;
    qdrantCollection: string;
  };
}
