import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import UploadZone from './components/UploadZone';
import DocumentList from './components/DocumentList';
import SearchBar from './components/SearchBar';
import AnswerCard from './components/AnswerCard';
import { getDocuments, askQuestion } from './utils/api';
import toast from 'react-hot-toast';
import './App.css';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('search');

  useEffect(() => {
    fetchDocuments();
  }, []);

  async function fetchDocuments() {
    try {
      const { data } = await getDocuments();
      setDocuments(data);
    } catch {
      toast.error('Failed to load documents');
    } finally {
      setLoadingDocs(false);
    }
  }

  function handleUploaded(newDocs) {
    setDocuments(prev => [...newDocs, ...prev]);
    setActiveTab('search');
  }

  function handleDeleted(id) {
    setDocuments(prev => prev.filter(d => d._id !== id));
  }

  async function handleSearch(question) {
    setSearching(true);
    setResult(null);
    try {
      const { data } = await askQuestion(question);
      setResult(data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Search failed');
    } finally {
      setSearching(false);
    }
  }

  const readyDocs = documents.filter(d => d.status === 'ready');

  return (
    <div className="app">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1a1a2e', color: '#e2e8f0', border: '1px solid #2d2d4e' } }} />

      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <svg viewBox="0 0 32 32" fill="none" width="32" height="32">
              <rect width="32" height="32" rx="8" fill="#6366f1"/>
              <path d="M8 22l4-8 4 5 3-4 5 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="22" cy="10" r="2" fill="white"/>
            </svg>
            <div>
              <h1>KnowledgeRAG</h1>
              <p>AI-powered document search</p>
            </div>
          </div>
          <div className="header-stats">
            <div className="stat">
              <span className="stat-value">{readyDocs.length}</span>
              <span className="stat-label">Documents</span>
            </div>
            <div className="stat">
              <span className="stat-value">{readyDocs.reduce((a, d) => a + (d.wordCount || 0), 0).toLocaleString()}</span>
              <span className="stat-label">Words indexed</span>
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="tabs">
          <button className={`tab ${activeTab === 'search' ? 'active' : ''}`} onClick={() => setActiveTab('search')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            Search
          </button>
          <button className={`tab ${activeTab === 'docs' ? 'active' : ''}`} onClick={() => setActiveTab('docs')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            Documents
            {documents.length > 0 && <span className="tab-badge">{documents.length}</span>}
          </button>
        </div>

        {activeTab === 'search' && (
          <div className="search-tab">
            {readyDocs.length === 0 && !loadingDocs && (
              <div className="no-docs-banner">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="24" height="24">
                  <path d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/>
                </svg>
                <span>Upload documents first to enable search. Go to the <strong>Documents</strong> tab.</span>
              </div>
            )}
            <SearchBar onSearch={handleSearch} loading={searching} disabled={readyDocs.length === 0} />
            {searching && (
              <div className="searching-indicator">
                <div className="searching-dots">
                  <span /><span /><span />
                </div>
                <p>Retrieving relevant chunks and synthesizing answer with Gemini…</p>
              </div>
            )}
            <AnswerCard result={result} />
          </div>
        )}

        {activeTab === 'docs' && (
          <div className="docs-tab">
            <UploadZone onUploaded={handleUploaded} />
            <div className="docs-section">
              <h2 className="section-title">Knowledge Base</h2>
              {loadingDocs ? (
                <div className="loading-docs">Loading documents…</div>
              ) : (
                <DocumentList documents={documents} onDeleted={handleDeleted} />
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>MERN + Gemini RAG · Knowledge-base Search Engine</p>
      </footer>
    </div>
  );
}
