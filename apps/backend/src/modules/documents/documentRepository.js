const db = require('../../infrastructure/database/pool');

async function create({ filename, originalName, fileType, fileSize, filePath, uploadedBy }) {
  const res = await db.query(
    `INSERT INTO documents (filename, original_name, file_type, file_size, file_path, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [filename, originalName, fileType, fileSize, filePath, uploadedBy || null]
  );
  return res.rows[0];
}

async function findById(id) {
  const res = await db.query('SELECT * FROM documents WHERE id = $1', [id]);
  return res.rows[0] || null;
}

async function findAll({ page = 1, limit = 20, status, fileType } = {}) {
  const offset = (page - 1) * limit;
  const conditions = [];
  const vals = [];
  let i = 1;

  if (status) { conditions.push(`status = $${i++}`); vals.push(status); }
  if (fileType) { conditions.push(`file_type = $${i++}`); vals.push(fileType); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const dataVals = [...vals, limit, offset];
  const rows = await db.query(
    `SELECT * FROM documents ${where} ORDER BY created_at DESC LIMIT $${i++} OFFSET $${i}`,
    dataVals
  );
  const count = await db.query(`SELECT COUNT(*) FROM documents ${where}`, vals);
  return {
    documents: rows.rows,
    total: parseInt(count.rows[0].count, 10),
    page,
    limit,
  };
}

async function updateStatus(id, status, extras = {}) {
  const sets = ['status = $2', 'updated_at = NOW()'];
  const params = [id, status];
  let idx = 3;

  if (extras.errorMessage !== undefined) { sets.push(`error_message = $${idx++}`); params.push(extras.errorMessage); }
  if (extras.chunkCount !== undefined) { sets.push(`chunk_count = $${idx++}`); params.push(extras.chunkCount); }

  const res = await db.query(
    `UPDATE documents SET ${sets.join(', ')} WHERE id = $1 RETURNING *`,
    params
  );
  return res.rows[0];
}

async function deleteById(id) {
  await db.query('DELETE FROM documents WHERE id = $1', [id]);
}

async function createChunks(documentId, chunks) {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    const inserted = [];
    for (let i = 0; i < chunks.length; i++) {
      const { content, vectorId, tokenCount } = chunks[i];
      const res = await client.query(
        `INSERT INTO document_chunks (document_id, chunk_index, content, vector_id, token_count)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [documentId, i, content, vectorId || null, tokenCount || null]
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

async function deleteChunksByDocumentId(documentId) {
  await db.query('DELETE FROM document_chunks WHERE document_id = $1', [documentId]);
}

module.exports = {
  create,
  findById,
  findAll,
  updateStatus,
  deleteById,
  createChunks,
  deleteChunksByDocumentId,
};
