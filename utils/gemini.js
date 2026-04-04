const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function synthesizeAnswer(question, relevantChunks) {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const context = relevantChunks
    .map((c, i) => `[Source ${i + 1} - ${c.docName}]:\n${c.text}`)
    .join('\n\n---\n\n');

  const prompt = `You are a precise knowledge-base assistant. Using ONLY the provided document excerpts below, answer the user's question succinctly and accurately. If the answer cannot be found in the documents, say so clearly.

DOCUMENT EXCERPTS:
${context}

USER QUESTION: ${question}

Instructions:
- Answer based strictly on the provided excerpts
- Be concise but thorough
- Mention which source(s) support your answer when relevant
- If the documents don't contain enough information, say "The provided documents don't contain sufficient information to answer this question."

ANSWER:`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}

module.exports = { synthesizeAnswer };
