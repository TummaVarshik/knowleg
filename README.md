# 🧠 KnowledgeRAG — MERN + Gemini AI Search Engine

A full-stack **Retrieval-Augmented Generation (RAG)** knowledge-base search engine built with the **MERN stack** and **Google Gemini AI**.

Upload PDF or TXT documents → Ask questions → Get synthesized AI answers grounded in your documents.

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  React Frontend (port 3000)                                  │
│  Upload Zone · Document List · Search Bar · Answer Card      │
└──────────────────┬───────────────────────────────────────────┘
                   │ REST API
┌──────────────────▼───────────────────────────────────────────┐
│  Express Backend (port 5000)                                 │
│                                                              │
│  ┌─────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │  Multer     │  │  RAG Retrieval  │  │  Gemini 1.5     │  │
│  │  File Ingest│  │  TF-IDF Cosine  │  │  Flash Synthesis│  │
│  └──────┬──────┘  └────────┬────────┘  └────────┬────────┘  │
│         │                  │                    │            │
│  ┌──────▼──────────────────▼────────────────────▼────────┐  │
│  │              MongoDB (Mongoose)                        │  │
│  │  Documents (chunks + fullText)  ·  Queries (history)  │  │
│  └───────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Google Gemini API key → [Get one here](https://aistudio.google.com/app/apikey)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd rag-knowledge-base

# Install all dependencies
npm run install:all
```

### 2. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/rag_knowledge_base
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 3. Start MongoDB

```bash
# Local MongoDB
mongod

# Or use MongoDB Atlas connection string in .env
```

### 4. Run the App

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 📂 Project Structure

```
rag-knowledge-base/
├── backend/
│   ├── controllers/
│   │   ├── documentController.js   # Upload, list, delete docs
│   │   └── queryController.js      # RAG query + Gemini synthesis
│   ├── models/
│   │   ├── Document.js             # MongoDB schema (chunks, text)
│   │   └── Query.js                # Query history schema
│   ├── routes/
│   │   ├── documents.js            # /api/documents
│   │   └── queries.js              # /api/queries
│   ├── utils/
│   │   ├── rag.js                  # Chunking + TF-IDF retrieval
│   │   └── gemini.js               # Gemini API integration
│   ├── uploads/                    # Temp file storage
│   ├── server.js                   # Express entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── UploadZone.jsx      # Drag & drop file upload
        │   ├── DocumentList.jsx    # Indexed document list
        │   ├── SearchBar.jsx       # Query input + suggestions
        │   └── AnswerCard.jsx      # AI answer display
        ├── utils/
        │   └── api.js              # Axios API client
        ├── App.js                  # Main app + routing
        ├── App.css                 # Full dark UI styles
        └── index.js
```

---

## 🔌 API Reference

### Documents

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/documents/upload` | Upload PDF/TXT files |
| `GET`  | `/api/documents` | List all documents |
| `DELETE` | `/api/documents/:id` | Delete a document |

**Upload example:**
```bash
curl -X POST http://localhost:5000/api/documents/upload \
  -F "documents=@myfile.pdf" \
  -F "documents=@notes.txt"
```

### Queries

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/queries/ask` | Ask a question |
| `GET`  | `/api/queries/history` | Get recent query history |

**Query example:**
```bash
curl -X POST http://localhost:5000/api/queries/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "What are the main topics covered?"}'
```

**Response:**
```json
{
  "answer": "Based on the documents...",
  "sources": [{ "id": "...", "name": "myfile.pdf", "score": 0.87 }],
  "processingTime": 1243,
  "chunksUsed": 5
}
```

---

## ⚙️ How RAG Works

1. **Ingestion**: Uploaded PDFs/TXTs are parsed and split into overlapping 800-word chunks with 150-word overlap
2. **Storage**: Chunks are stored in MongoDB with the parent document
3. **Retrieval**: On query, TF-IDF vectors are built for the query and all chunks; cosine similarity ranks top-k relevant chunks
4. **Synthesis**: Top chunks are passed to Gemini 1.5 Flash with a grounding prompt to generate a factual, sourced answer

---

## 🔧 Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `CHUNK_SIZE` | 800 words | Words per chunk (in `rag.js`) |
| `OVERLAP` | 150 words | Overlap between chunks |
| `TOP_K` | 6 chunks | Chunks retrieved per query |
| `MAX_FILE_SIZE` | 10 MB | Max upload size per file |
| `MAX_FILES` | 10 | Max files per upload batch |

---

## 📊 Evaluation Focus

- **Retrieval accuracy**: TF-IDF cosine similarity ranks semantically relevant chunks
- **Synthesis quality**: Gemini 1.5 Flash with strict grounding prompt
- **Code structure**: MVC pattern, separation of concerns
- **LLM integration**: `@google/generative-ai` SDK with proper error handling

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, react-dropzone, react-markdown, react-hot-toast |
| Backend | Node.js, Express 4 |
| Database | MongoDB + Mongoose |
| File Parsing | pdf-parse, multer |
| AI / LLM | Google Gemini 1.5 Flash |
| RAG | Custom TF-IDF cosine similarity retrieval |

---

## 📄 License

MIT
