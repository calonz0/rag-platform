function formatSources(chunks) {
  return chunks.map((c, i) => ({
    index: i + 1,
    documentId: c.documentId,
    filename: c.filename,
    fileType: c.fileType,
    chunkIndex: c.chunkIndex,
    chunkContent: c.content,
    relevanceScore: Math.round(c.score * 1000) / 1000,
  }));
}

module.exports = { formatSources };
