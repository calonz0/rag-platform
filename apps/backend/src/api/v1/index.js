const express = require('express');
const router = express.Router();

router.use('/health', require('./health'));
router.use('/documents', require('./documents'));
router.use('/chat', require('./chat'));
router.use('/admin', require('./admin'));

module.exports = router;
