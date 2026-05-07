const { Pool } = require('pg');
const config = require('../../config');
const logger = require('../../utils/logger');

const pool = new Pool({
  connectionString: config.database.url,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  logger.error('PostgreSQL pool unexpected error:', err);
});

async function query(text, params) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (duration > 2000) {
    logger.warn('Slow query', { duration, query: text.substring(0, 80) });
  }
  return res;
}

async function getClient() {
  return pool.connect();
}

async function healthCheck() {
  const res = await pool.query('SELECT NOW() as time');
  return { status: 'ok', time: res.rows[0].time };
}

module.exports = { query, getClient, pool, healthCheck };
