import React, { useState } from 'react';

export default function SearchBar({ onSearch, loading, disabled }) {
  const [query, setQuery] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (query.trim().length < 3 || loading || disabled) return;
    onSearch(query.trim());
  }

  const suggestions = [
    'What is the main topic of these documents?',
    'Summarize the key points',
    'What are the technical requirements?',
  ];

  return (
    <div className="search-container">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-wrap">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            className="search-input"
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Ask anything about your documents…"
            disabled={disabled || loading}
          />
          <button
            type="submit"
            className="search-btn"
            disabled={query.trim().length < 3 || loading || disabled}
          >
            {loading ? <span className="btn-spinner" /> : (
              <>
                <span>Search</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
                  <path d="M5 12h14m-7-7 7 7-7 7"/>
                </svg>
              </>
            )}
          </button>
        </div>
      </form>
      {!disabled && (
        <div className="suggestions">
          <span className="suggestions-label">Try:</span>
          {suggestions.map(s => (
            <button key={s} className="suggestion-chip" onClick={() => { setQuery(s); }}>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
