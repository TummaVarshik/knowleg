const mongoose = require('mongoose');

const querySchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    sourceDocs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
    relevantChunks: [{ type: String }],
    processingTime: { type: Number }, // ms
  },
  { timestamps: true }
);

module.exports = mongoose.model('Query', querySchema);
