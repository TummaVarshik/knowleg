import React from 'react';
import { deleteDocument } from '../utils/api';
import toast from 'react-hot-toast';

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export default function DocumentList({ documents, onDeleted }) {
  async function handleDelete(id, name) {
    if (!window.confirm(`Remove "${name}" from knowledge base?`)) return;
    try {
      await deleteDocument(id);
      toast.success('Document removed');
      onDeleted && onDeleted(id);
    } catch {
      toast.error('Failed to delete document');
    }
  }

  if (!documents.length) {
    return (
      <div className="empty-docs">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40">
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
        <p>No documents yet. Upload some to get started.</p>
      </div>
    );
  }

  return (
    <ul className="doc-list">
      {documents.map(doc => (
        <li key={doc._id} className="doc-item">
          <div className="doc-icon">
            {doc.fileType === 'application/pdf' ? (
              <span className="badge badge-pdf">PDF</span>
            ) : (
              <span className="badge badge-txt">TXT</span>
            )}
          </div>
          <div className="doc-info">
            <span className="doc-name">{doc.originalName}</span>
            <span className="doc-meta">
              {doc.wordCount?.toLocaleString()} words · {doc.chunkCount} chunks · {formatSize(doc.fileSize)}
            </span>
          </div>
          <div className={`doc-status status-${doc.status}`}>{doc.status}</div>
          <button className="doc-delete" onClick={() => handleDelete(doc._id, doc.originalName)} title="Remove">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
        </li>
      ))}
    </ul>
  );
}
