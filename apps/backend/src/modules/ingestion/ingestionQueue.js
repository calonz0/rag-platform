const { createQueue } = require('../../infrastructure/queue/redisClient');
const logger = require('../../utils/logger');

let queue = null;

function getQueue() {
  if (!queue) {
    queue = createQueue();
    logger.info('Ingestion queue initialised');
  }
  return queue;
}

async function addJob(documentId, opts = {}) {
  const q = getQueue();
  const job = await q.add(
    'process-document',
    { documentId },
    {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: 50,
      removeOnFail: 100,
      ...opts,
    }
  );
  logger.info(`Ingestion job enqueued — doc: ${documentId}, jobId: ${job.id}`);
  return job;
}

async function getQueueStats() {
  const q = getQueue();
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    q.getWaitingCount(),
    q.getActiveCount(),
    q.getCompletedCount(),
    q.getFailedCount(),
    q.getDelayedCount(),
  ]);
  return { waiting, active, completed, failed, delayed };
}

module.exports = { getQueue, addJob, getQueueStats };
