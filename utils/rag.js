/**
 * Split text into overlapping chunks for RAG retrieval
 */
function chunkText(text, chunkSize = 800, overlap = 150) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];

  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunk = words.slice(i, i + chunkSize).join(' ');
    if (chunk.trim().length > 50) {
      chunks.push({ text: chunk.trim(), index: chunks.length });
    }
    if (i + chunkSize >= words.length) break;
  }

  return chunks;
}

/**
 * Cosine similarity between two TF-IDF-like vectors
 */
function cosineSimilarity(vecA, vecB) {
  const keys = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);
  let dot = 0, magA = 0, magB = 0;

  for (const key of keys) {
    const a = vecA[key] || 0;
    const b = vecB[key] || 0;
    dot += a * b;
    magA += a * a;
    magB += b * b;
  }

  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

/**
 * Build simple TF vector from text
 */
function buildTFVector(text) {
  const stopWords = new Set([
    'the','a','an','is','it','in','on','at','to','for','of','and','or',
    'but','not','with','this','that','are','was','were','be','been',
    'have','has','had','do','does','did','will','would','could','should',
    'may','might','shall','can','i','you','he','she','we','they','my',
    'your','his','her','our','their','what','which','who','when','where',
    'how','why','as','by','from','up','about','into','through','during',
    'after','before','between','out','off','over','under','again','then',
    'once','its','than','so','if','each','both','few','more','most','other'
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !stopWords.has(w));

  const tf = {};
  for (const word of words) {
    tf[word] = (tf[word] || 0) + 1;
  }

  // Normalize
  const total = words.length || 1;
  for (const key in tf) tf[key] /= total;

  return tf;
}

/**
 * Retrieve top-k most relevant chunks from all documents
 */
function retrieveTopChunks(query, documents, topK = 5) {
  const queryVec = buildTFVector(query);
  const scored = [];

  for (const doc of documents) {
    for (const chunk of doc.chunks) {
      const chunkVec = buildTFVector(chunk.text);
      const score = cosineSimilarity(queryVec, chunkVec);
      scored.push({ text: chunk.text, score, docName: doc.originalName, docId: doc._id });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .filter(c => c.score > 0);
}

module.exports = { chunkText, retrieveTopChunks };
