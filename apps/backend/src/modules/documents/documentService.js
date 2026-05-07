const path = require('path');
const documentRepository = require('./documentRepository');
const ingestionService = require('../ingestion/ingestionService');
const { deleteVectorsByDocumentId } = require('../../infrastructure/vector/qdrantClient');
const { deleteFile } = require('../../infrastructure/storage/fileStorage');
const logger = require('../../utils/logger');

async function uploadDocument(file) {
  const fileType = path.extname(file.originalname).replace('.', '').toLowerCase();

  const doc = await documentRepository.create({
    filename: file.filename,
    originalName: file.originalname,
    fileType,
    fileSize: file.size,
    filePath: file.path,
  });

  logger.info(`Document created: ${doc.id} (${doc.original_name})`);
  await ingestionService.queueDocument(doc.id);
  return doc;
}

async function getDocuments(query) {
  return documentRepository.findAll(query);
}

async function getDocumentById(id) {
  const doc = await documentRepository.findById(id);
  if (!doc) { const e = new Error('Document not found'); e.status = 404; throw e; }
  return doc;
}

async function reprocessDocument(id) {
  const doc = await documentRepository.findById(id);
  if (!doc) { const e = new Error('Document not found'); e.status = 404; throw e; }

  await documentRepository.deleteChunksByDocumentId(id);
  try { await deleteVectorsByDocumentId(id); } catch {}
  await documentRepository.updateStatus(id, 'uploaded', { chunkCount: 0 });
  await ingestionService.queueDocument(id);
  return documentRepository.findById(id);
}

async function archiveDocument(id) {
  const doc = await documentRepository.findById(id);
  if (!doc) { const e = new Error('Document not found'); e.status = 404; throw e; }
  return documentRepository.updateStatus(id, 'archived');
}

async function deleteDocument(id) {
  const doc = await documentRepository.findById(id);
  if (!doc) { const e = new Error('Document not found'); e.status = 404; throw e; }

  await documentRepository.deleteChunksByDocumentId(id);
  try { await deleteVectorsByDocumentId(id); } catch (err) {
    logger.warn(`Vector delete failed for ${id}:`, err.message);
  }
  deleteFile(doc.file_path);
  await documentRepository.deleteById(id);
}

module.exports = { uploadDocument, getDocuments, getDocumentById, reprocessDocument, archiveDocument, deleteDocument };
