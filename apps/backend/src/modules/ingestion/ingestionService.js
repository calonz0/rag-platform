const { addJob } = require('./ingestionQueue');
const db = require('../../infrastructure/database/pool');
const logger = require('../../utils/logger');

async function queueDocument(documentId) {
  const job = await addJob(documentId);

  await db.query(
    `INSERT INTO ingestion_jobs (document_id, status, job_id)
     VALUES ($1, 'queued', $2)`,
    [documentId, String(job.id)]
  );

  await db.query(
    `UPDATE documents SET status = 'queued', updated_at = NOW() WHERE id = $1`,
    [documentId]
  );

  logger.info(`Document ${documentId} queued for ingestion`);
  return job;
}

module.exports = { queueDocument };
