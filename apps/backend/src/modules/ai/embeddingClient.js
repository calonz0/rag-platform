const fetch = require('node-fetch');
const config = require('../../config');
const logger = require('../../utils/logger');

async function generateEmbedding(text) {
  const response = await fetch(`${config.ollama.url}/api/embeddings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: config.ollama.embeddingModel, prompt: text }),
    timeout: 30000,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Embedding API ${response.status}: ${body}`);
  }

  const data = await response.json();
  if (!data.embedding || !Array.isArray(data.embedding)) {
    throw new Error('Ollama returned empty embedding');
  }
  return data.embedding;
}

async function generateEmbeddings(texts) {
  const embeddings = [];
  for (const text of texts) {
    const emb = await generateEmbedding(text);
    embeddings.push(emb);
  }
  return embeddings;
}

async function healthCheck() {
  try {
    const response = await fetch(`${config.ollama.url}/api/tags`, { timeout: 5000 });
    if (!response.ok) return { status: 'error', error: `HTTP ${response.status}` };
    const data = await response.json();
    const models = (data.models || []).map((m) => m.name);
    return {
      status: 'ok',
      url: config.ollama.url,
      models,
      llmModel: config.ollama.llmModel,
      embeddingModel: config.ollama.embeddingModel,
      llmAvailable: models.some((m) => m.startsWith(config.ollama.llmModel.split(':')[0])),
      embeddingAvailable: models.some((m) => m.startsWith(config.ollama.embeddingModel.split(':')[0])),
    };
  } catch (err) {
    return { status: 'error', error: err.message };
  }
}

module.exports = { generateEmbedding, generateEmbeddings, healthCheck };
