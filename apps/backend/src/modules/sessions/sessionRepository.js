const db = require('../../infrastructure/database/pool');

async function create({ title, mode, userId } = {}) {
  const res = await db.query(
    `INSERT INTO chat_sessions (title, mode, user_id) VALUES ($1, $2, $3) RETURNING *`,
    [title || 'New Conversation', mode || 'general', userId || null]
  );
  return res.rows[0];
}

async function findById(id) {
  const res = await db.query('SELECT * FROM chat_sessions WHERE id = $1', [id]);
  return res.rows[0] || null;
}

async function findAll({ page = 1, limit = 20 } = {}) {
  const offset = (page - 1) * limit;
  const rows = await db.query(
    'SELECT * FROM chat_sessions ORDER BY updated_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  const count = await db.query('SELECT COUNT(*) FROM chat_sessions');
  return { sessions: rows.rows, total: parseInt(count.rows[0].count, 10), page, limit };
}

async function updateTitle(id, title) {
  const res = await db.query(
    'UPDATE chat_sessions SET title = $2, updated_at = NOW() WHERE id = $1 RETURNING *',
    [id, title]
  );
  return res.rows[0];
}

async function incrementMessageCount(id) {
  await db.query(
    'UPDATE chat_sessions SET message_count = message_count + 1, updated_at = NOW() WHERE id = $1',
    [id]
  );
}

async function deleteById(id) {
  await db.query('DELETE FROM chat_sessions WHERE id = $1', [id]);
}

async function getMessages(sessionId) {
  const res = await db.query(
    `SELECT m.*,
       COALESCE(json_agg(s.*) FILTER (WHERE s.id IS NOT NULL), '[]') AS sources
     FROM chat_messages m
     LEFT JOIN message_sources s ON s.message_id = m.id
     WHERE m.session_id = $1
     GROUP BY m.id
     ORDER BY m.created_at ASC`,
    [sessionId]
  );
  return res.rows;
}

module.exports = { create, findById, findAll, updateTitle, incrementMessageCount, deleteById, getMessages };
