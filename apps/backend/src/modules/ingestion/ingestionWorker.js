const { createWorker } = require('../../infrastructure/queue/redisClient');
const documentRepository = require('../documents/documentRepository');
const { parseFile } = require('../documents/documentParser');
const { chunkText } = require('../../utils/chunker');
const { generateEmbeddings } = require('../ai/embeddingClient');
const { upsertVectors, ensureCollection } = require('../../infrastructure/vector/qdrantClient');
const { v4: uuidv4 } = require('uuid');
const { startTimer, elapsed } = require('../../utils/timing');
const logger = require('../../utils/logger');

async function processDocument(job) {
  const { documentId } = job.data;
  const totalTimer = startTimer();
  logger.info(`▶ Processing document ${documentId}`);

  try {
    const doc = await documentRepository.findById(documentId);
    if (!doc) throw new Error(`Document not found: ${documentId}`);

    // 1 — Parse
    await documentRepository.updateStatus(documentId, 'processing');
    const parseTimer = startTimer();
    const text = await parseFile(doc.file_path, doc.file_type);
    logger.info(`  Parsed in ${elapsed(parseTimer)}ms — ${text.length} chars`);

    if (!text || text.trim().length === 0) {
      throw new Error('Document contains no extractable text');
    }

    // 2 — Chunk
    await documentRepository.updateStatus(documentId, 'parsed');
    const chunks = chunkText(text);
    logger.info(`  ${chunks.length} chunks created`);
    if (chunks.length === 0) throw new Error('Chunking produced no output');
    await documentRepository.updateStatus(documentId, 'chunked');

    // 3 — Embed
    const embedTimer = startTimer();
    const embeddings = await generateEmbeddings(chunks);
    logger.info(`  Embedded in ${elapsed(embedTimer)}ms`);
    await documentRepository.updateStatus(documentId, 'embedded');

    // 4 — Upsert to Qdrant
    await ensureCollection();
    const points = embeddings.map((vector, i) => ({
      id: uuidv4(),
      vector,
      payload: {
        document_id: documentId,
        chunk_index: i,
        content: chunks[i],
        filename: doc.original_name,
        file_type: doc.file_type,
      },
    }));
    await upsertVectors(points);
    logger.info(`  ${points.length} vectors stored in Qdrant`);

    // 5 — Save chunks to PostgreSQL
    const chunkData = chunks.map((content, i) => ({
      content,
      vectorId: points[i].id,
      tokenCount: content.split(/\s+/).length,
    }));
    await documentRepository.createChunks(documentId, chunkData);
    await documentRepository.updateStatus(documentId, 'indexed', { chunkCount: chunks.length });

    logger.info(`✓ Document ${documentId} indexed in ${elapsed(totalTimer)}ms`);
  } catch (err) {
    logger.error(`✗ Document ${documentId} failed: ${err.message}`);
    await documentRepository.updateStatus(documentId, 'failed', { errorMessage: err.message });
    throw err;
  }
}

function startWorker() {
  const worker = createWorker(processDocument);
  worker.on('completed', (job) => logger.info(`Job ${job.id} completed`));
  worker.on('failed', (job, err) => logger.error(`Job ${job?.id} failed: ${err.message}`));
  worker.on('error', (err) => logger.error('Worker error:', err.message));
  return worker;
}

module.exports = { startWorker, processDocument };
