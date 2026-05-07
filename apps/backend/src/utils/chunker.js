const config = require('../config');

function chunkText(
  text,
  maxSize = config.rag.maxChunkSize,
  overlap = config.rag.chunkOverlap
) {
  if (!text || text.trim().length === 0) return [];

  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const chunks = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + maxSize, words.length);
    const chunk = words.slice(start, end).join(' ').trim();
    if (chunk.length > 0) chunks.push(chunk);
    if (end >= words.length) break;
    start = end - overlap;
    if (start < 0) start = 0;
  }

  return chunks;
}

module.exports = { chunkText };
