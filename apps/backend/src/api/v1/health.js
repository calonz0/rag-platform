const express = require('express');
const router = express.Router();
const { healthCheck: dbCheck } = require('../../infrastructure/database/pool');
const { healthCheck: qdrantCheck } = require('../../infrastructure/vector/qdrantClient');
const { healthCheck: redisCheck } = require('../../infrastructure/queue/redisClient');
const { healthCheck: ollamaCheck } = require('../../modules/ai/embeddingClient');

router.get('/', async (_req, res, next) => {
  try {
    const [db, qdrant, redis, ollama] = await Promise.allSettled([
      dbCheck(), qdrantCheck(), redisCheck(), ollamaCheck(),
    ]);

    const fmt = (s) => s.status === 'fulfilled'
      ? { status: 'ok', ...s.value }
      : { status: 'error', error: s.reason?.message };

    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: { database: fmt(db), qdrant: fmt(qdrant), redis: fmt(redis), ollama: fmt(ollama) },
    });
  } catch (err) { next(err); }
});

module.exports = router;
