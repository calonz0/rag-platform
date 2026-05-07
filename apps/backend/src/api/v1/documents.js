const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const svc = require('../../modules/documents/documentService');

router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: { message: 'No file provided' } });
    const doc = await svc.uploadDocument(req.file);
    res.status(201).json({ document: doc });
  } catch (err) { next(err); }
});

router.get('/', async (req, res, next) => {
  try {
    const { page, limit, status, fileType } = req.query;
    const result = await svc.getDocuments({
      page: parseInt(page || '1', 10),
      limit: parseInt(limit || '20', 10),
      status,
      fileType,
    });
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const doc = await svc.getDocumentById(req.params.id);
    res.json({ document: doc });
  } catch (err) { next(err); }
});

router.post('/:id/reprocess', async (req, res, next) => {
  try {
    const doc = await svc.reprocessDocument(req.params.id);
    res.json({ document: doc });
  } catch (err) { next(err); }
});

router.patch('/:id/archive', async (req, res, next) => {
  try {
    const doc = await svc.archiveDocument(req.params.id);
    res.json({ document: doc });
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await svc.deleteDocument(req.params.id);
    res.json({ message: 'Document deleted successfully' });
  } catch (err) { next(err); }
});

module.exports = router;
