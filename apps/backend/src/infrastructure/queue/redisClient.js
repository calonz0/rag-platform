const { Queue, Worker } = require('bullmq');
const IORedis = require('ioredis');
const config = require('../../config');
const logger = require('../../utils/logger');

const connection = new IORedis(config.redis.url, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: false,
});

connection.on('error', (err) => logger.error('Redis error:', err.message));
connection.on('connect', () => logger.info('Redis connected'));

const QUEUE_NAME = 'document-ingestion';

function createQueue() {
  return new Queue(QUEUE_NAME, { connection });
}

function createWorker(processor) {
  return new Worker(QUEUE_NAME, processor, { connection, concurrency: 2 });
}

async function healthCheck() {
  const ping = await connection.ping();
  return { status: ping === 'PONG' ? 'ok' : 'error', ping };
}

module.exports = { connection, createQueue, createWorker, QUEUE_NAME, healthCheck };
