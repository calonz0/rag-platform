const fs = require('fs');
const path = require('path');
const config = require('../../config');
const logger = require('../../utils/logger');

function ensureDirs() {
  [config.storage.uploadDir, config.storage.processedDir].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      logger.info(`Created storage directory: ${dir}`);
    }
  });
}

function getUploadPath(filename) {
  return path.resolve(config.storage.uploadDir, filename);
}

function getProcessedPath(filename) {
  return path.resolve(config.storage.processedDir, filename);
}

function deleteFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      logger.info(`Deleted file: ${filePath}`);
    }
  } catch (err) {
    logger.warn(`Could not delete file ${filePath}:`, err.message);
  }
}

module.exports = { ensureDirs, getUploadPath, getProcessedPath, deleteFile };
