require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  database: {
    url: process.env.DATABASE_URL || 'postgresql://raguser:ragpass@localhost:5432/ragplatform',
  },

  qdrant: {
    url: process.env.QDRANT_URL || 'http://localhost:6333',
    collection: process.env.QDRANT_COLLECTION || 'rag_documents',
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  ollama: {
    url: process.env.OLLAMA_URL || 'http://localhost:11434',
    llmModel: process.env.LLM_MODEL || 'qwen2.5:7b',
    embeddingModel: process.env.EMBEDDING_MODEL || 'nomic-embed-text',
  },

  storage: {
    uploadDir: process.env.UPLOAD_DIR || './storage/uploads',
    processedDir: process.env.PROCESSED_DIR || './storage/processed',
  },

  rag: {
    maxChunkSize: parseInt(process.env.MAX_CHUNK_SIZE || '512', 10),
    chunkOverlap: parseInt(process.env.CHUNK_OVERLAP || '64', 10),
    topKResults: parseInt(process.env.TOP_K_RESULTS || '5', 10),
  },

  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  },
};
