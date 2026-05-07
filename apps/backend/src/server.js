require('dotenv').config();
const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { pool } = require('./infrastructure/database/pool');
const { startWorker } = require('./modules/ingestion/ingestionWorker');

async function start() {
  try {
    await pool.query('SELECT 1');
    logger.info('PostgreSQL connected');

    startWorker();
    logger.info('BullMQ ingestion worker started');

    const server = app.listen(config.port, () => {
      logger.info(`RAG API running on http://localhost:${config.port} [${config.nodeEnv}]`);
    });

    const shutdown = async (signal) => {
      logger.info(`${signal} received — graceful shutdown`);
      server.close(() => {
        pool.end();
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
