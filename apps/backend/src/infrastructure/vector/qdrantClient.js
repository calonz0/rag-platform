const { QdrantClient } = require('@qdrant/js-client-rest');
const config = require('../../config');
const logger = require('../../utils/logger');

const client = new QdrantClient({ url: config.qdrant.url });

const COLLECTION = config.qdrant.collection;
const VECTOR_SIZE = 768; // nomic-embed-text dimension

async function ensureCollection() {
  try {
    const { collections } = await client.getCollections();
    const exists = collections.some((c) => c.name === COLLECTION);
    if (!exists) {
      await client.createCollection(COLLECTION, {
        vectors: { size: VECTOR_SIZE, distance: 'Cosine' },
      });
      logger.info(`Qdrant collection '${COLLECTION}' created`);
    }
  } catch (err) {
    logger.error('Failed to ensure Qdrant collection:', err.message);
    throw err;
  }
}

async function upsertVectors(points) {
  return client.upsert(COLLECTION, { points, wait: true });
}

async function searchVectors(vector, topK = 5, filter = null) {
  const params = { vector, limit: topK, with_payload: true, with_vector: false };
  if (filter) params.filter = filter;
  return client.search(COLLECTION, params);
}

async function deleteVectorsByDocumentId(documentId) {
  return client.delete(COLLECTION, {
    filter: { must: [{ key: 'document_id', match: { value: documentId } }] },
    wait: true,
  });
}

async function healthCheck() {
  const info = await client.getCollections();
  return { status: 'ok', collections: info.collections.length, collection: COLLECTION };
}

module.exports = {
  client,
  ensureCollection,
  upsertVectors,
  searchVectors,
  deleteVectorsByDocumentId,
  healthCheck,
  COLLECTION,
};
