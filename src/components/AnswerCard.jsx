import React from 'react';
import ReactMarkdown from 'react-markdown';

export default function AnswerCard({ result }) {
  if (!result) return null;

  return (
    <div className="answer-card">
      <div className="answer-header">
        <div className="answer-badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
            <path d="M9.663 17h4.673M12 3v1m6.364 1.636-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
          </svg>
          <span>AI Answer</span>
        </div>
        <span className="answer-time">{result.processingTime}ms · {result.chunksUsed} chunks analysed</span>
      </div>

      <div className="answer-body">
        <ReactMarkdown>{result.answer}</ReactMarkdown>
      </div>

      {result.sources?.length > 0 && (
        <div className="sources">
          <p className="sources-label">Sources</p>
          <div className="source-tags">
            {result.sources.map((s, i) => (
              <span key={i} className="source-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                {s.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
