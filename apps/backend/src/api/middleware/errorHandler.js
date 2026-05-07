const logger = require('../../utils/logger');

function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (status >= 500) {
    logger.error(`[${status}] ${req.method} ${req.url}: ${message}`, { stack: err.stack });
  } else {
    logger.warn(`[${status}] ${req.method} ${req.url}: ${message}`);
  }

  res.status(status).json({
    error: {
      message,
      status,
      ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
    },
  });
}

module.exports = errorHandler;
