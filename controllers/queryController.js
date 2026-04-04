const Document = require('../models/Document');
const Query = require('../models/Query');
const { retrieveTopChunks } = require('../utils/rag');
const { synthesizeAnswer } = require('../utils/gemini');

async function askQuestion(req, res) {
  const start = Date.now();
  try {
    const { question } = req.body;
    if (!question || question.trim().length < 3) {
      return res.status(400).json({ error: 'Please provide a valid question.' });
    }

    // Load all ready documents (with chunks)
    const documents = await Document.find({ status: 'ready' }, 'chunks originalName _id');

    if (documents.length === 0) {
      return res.status(400).json({
        error: 'No documents in the knowledge base. Please upload documents first.',
      });
    }

    // RAG retrieval
    const topChunks = retrieveTopChunks(question, documents, 6);

    if (topChunks.length === 0) {
      return res.json({
        answer: 'I could not find relevant information in the knowledge base for your question.',
        sources: [],
        processingTime: Date.now() - start,
      });
    }

    // Gemini synthesis
    const answer = await synthesizeAnswer(question, topChunks);

    const processingTime = Date.now() - start;

    // Save query history
    const sourcDocIds = [...new Set(topChunks.map(c => c.docId))];
    await Query.create({
      question,
      answer,
      sourceDocs: sourcDocIds,
      relevantChunks: topChunks.map(c => c.text.substring(0, 200)),
      processingTime,
    });

    // Build unique sources list
    const sources = [];
    const seen = new Set();
    for (const chunk of topChunks) {
      const key = chunk.docId.toString();
      if (!seen.has(key)) {
        seen.add(key);
        sources.push({ id: chunk.docId, name: chunk.docName, score: chunk.score });
      }
    }

    res.json({ answer, sources, processingTime, chunksUsed: topChunks.length });
  } catch (err) {
    console.error('Query error:', err);
    res.status(500).json({ error: err.message });
  }
}

async function getQueryHistory(req, res) {
  try {
    const queries = await Query.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('sourceDocs', 'originalName');
    res.json(queries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { askQuestion, getQueryHistory };
