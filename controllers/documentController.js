const Document = require('../models/Document');
const { chunkText } = require('../utils/rag');
const pdfParse = require('pdf-parse');
const fs = require('fs');

// Upload & ingest documents
async function uploadDocuments(req, res) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const savedDocs = [];

    for (const file of req.files) {
      let text = '';

      if (file.mimetype === 'application/pdf') {
        const dataBuffer = fs.readFileSync(file.path);
        const parsed = await pdfParse(dataBuffer);
        text = parsed.text;
      } else {
        // Plain text
        text = fs.readFileSync(file.path, 'utf-8');
      }

      // Clean text
      text = text.replace(/\s+/g, ' ').trim();

      if (text.length < 10) {
        fs.unlinkSync(file.path);
        continue;
      }

      const chunks = chunkText(text);

      const doc = new Document({
        name: file.filename,
        originalName: file.originalname,
        fileType: file.mimetype,
        fileSize: file.size,
        chunks,
        fullText: text,
        wordCount: text.split(/\s+/).length,
        chunkCount: chunks.length,
        status: 'ready',
      });

      await doc.save();
      savedDocs.push(doc);

      // Remove temp file
      fs.unlinkSync(file.path);
    }

    res.json({
      message: `${savedDocs.length} document(s) ingested successfully`,
      documents: savedDocs.map(d => ({
        id: d._id,
        name: d.originalName,
        wordCount: d.wordCount,
        chunkCount: d.chunkCount,
        status: d.status,
        createdAt: d.createdAt,
      })),
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message });
  }
}

// List all documents
async function listDocuments(req, res) {
  try {
    const docs = await Document.find({}, '-chunks -fullText').sort({ createdAt: -1 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Delete a document
async function deleteDocument(req, res) {
  try {
    const doc = await Document.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json({ message: 'Document deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { uploadDocuments, listDocuments, deleteDocument };
