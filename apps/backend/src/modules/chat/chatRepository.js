const db = require('../../infrastructure/database/pool');

async function saveMessage({ sessionId, role, content, modelName, retrievalMs, generationMs, totalMs, metadata }) {
  const res = await db.query(
    `INSERT INTO chat_messages
       (session_id, role, content, model_name, retrieval_ms, generation_ms, total_ms, metadata)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [sessionId, role, content, modelName || null, retrievalMs || null, generationMs || null, totalMs || null, JSON.stringify(metadata || {})]
  );
  return res.rows[0];
}

async function saveSources(messageId, sources) {
  if (!sources || !sources.length) return [];
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    const inserted = [];
    for (const src of sources) {
      const res = await client.query(
        `INSERT INTO message_sources
           (message_id, document_id, chunk_content, relevance_score, filename, chunk_index)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [messageId, src.documentId || null, src.chunkContent || null, src.relevanceScore || null, src.filename || null, src.chunkIndex ?? null]
      );
      inserted.push(res.rows[0]);
    }
    await client.query('COMMIT');
    return inserted;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { saveMessage, saveSources };
