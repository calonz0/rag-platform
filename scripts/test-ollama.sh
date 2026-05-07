#!/usr/bin/env bash
# Test that Ollama is running and required models are available
OLLAMA_URL="${OLLAMA_URL:-http://localhost:11434}"

echo "Testing Ollama at $OLLAMA_URL …"

# Check API
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$OLLAMA_URL/api/tags" 2>/dev/null)
if [ "$STATUS" != "200" ]; then
  echo "✗ Ollama not reachable at $OLLAMA_URL (HTTP $STATUS)"
  echo "  Start with: ollama serve"
  exit 1
fi
echo "✓ Ollama reachable"

# Check models
MODELS=$(curl -s "$OLLAMA_URL/api/tags" | grep -o '"name":"[^"]*"' | cut -d'"' -f4 | tr '\n' ' ')
echo "  Available models: $MODELS"

# Test embedding
echo ""
echo "Testing nomic-embed-text embedding…"
EMBED=$(curl -s -X POST "$OLLAMA_URL/api/embeddings" \
  -H "Content-Type: application/json" \
  -d '{"model":"nomic-embed-text","prompt":"test electronics product"}' | grep -o '"embedding":\[' | head -1)
if [ -n "$EMBED" ]; then
  echo "✓ nomic-embed-text embedding OK"
else
  echo "✗ nomic-embed-text embedding failed"
  echo "  Pull model: ollama pull nomic-embed-text"
fi

# Test LLM
echo ""
echo "Testing qwen2.5:7b (quick prompt)…"
RESP=$(curl -s -X POST "$OLLAMA_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen2.5:7b","prompt":"Say READY in one word.","stream":false}' | grep -o '"response":"[^"]*"')
if [ -n "$RESP" ]; then
  echo "✓ qwen2.5:7b LLM response: $RESP"
else
  echo "✗ qwen2.5:7b failed"
  echo "  Pull model: ollama pull qwen2.5:7b"
fi

echo ""
echo "Done."
