const express = require('express');
const router = express.Router();
const { healthCheck: dbCheck } = require('../../infrastructure/database/pool');
const { healthCheck: qdrantCheck } = require('../../infrastructure/vector/qdrantClient');
const { healthCheck: redisCheck } = require('../../infrastructure/queue/redisClient');
const { healthCheck: ollamaCheck } = require('../../modules/ai/embeddingClient');
const { getQueueStats } = require('../../modules/ingestion/ingestionQueue');
const config = require('../../config');

router.get('/status', async (_req, res, next) => {
  try {
    const [db, qdrant, redis, ollama, queue] = await Promise.allSettled([
      dbCheck(), qdrantCheck(), redisCheck(), ollamaCheck(), getQueueStats(),
    ]);

    const fmt = (s) => s.status === 'fulfilled'
      ? { status: 'ok', ...s.value }
      : { status: 'error', error: s.reason?.message };

    res.json({
      api: { status: 'ok', version: '1.0.0', uptime: Math.floor(process.uptime()) },
      database: fmt(db),
      qdrant: fmt(qdrant),
      redis: fmt(redis),
      ollama: fmt(ollama),
      queue: queue.status === 'fulfilled' ? queue.value : { error: queue.reason?.message },
      config: {
        llmModel: config.ollama.llmModel,
        embeddingModel: config.ollama.embeddingModel,
        topKResults: config.rag.topKResults,
        maxChunkSize: config.rag.maxChunkSize,
        chunkOverlap: config.rag.chunkOverlap,
        qdrantCollection: config.qdrant.collection,
      },
    });
  } catch (err) { next(err); }
});

module.exports = router;
