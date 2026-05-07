const { generateEmbedding } = require('../ai/embeddingClient');
const { searchVectors } = require('../../infrastructure/vector/qdrantClient');
const config = require('../../config');

async function retrieve(query, topK = config.rag.topKResults) {
  const queryVector = await generateEmbedding(query);
  const results = await searchVectors(queryVector, topK);

  return results.map((r) => ({
    score: r.score,
    documentId: r.payload.document_id,
    chunkIndex: r.payload.chunk_index,
    content: r.payload.content,
    filename: r.payload.filename,
    fileType: r.payload.file_type,
    vectorId: String(r.id),
  }));
}

module.exports = { retrieve };
