import React, { useState, useRef, useEffect } from 'react';
import { useMood } from '../context/MoodContext';
import './MoodInput.css';

const SUGGESTIONS = [
  "I feel like dancing in the rain without a care",
  "Exhausted but grateful after a long week",
  "Deeply focused, need to crush this deadline",
  "Nostalgic, missing someone I love",
  "Hyped up and ready to take on the world",
  "Melancholic at 2am with city lights outside",
  "Peaceful and want to just float away",
  "Heartbroken but slowly healing",
];

export default function MoodInput() {
  const { analyzeMood, phase, error } = useMood();
  const [text, setText] = useState('');
  const [charCount, setCharCount] = useState(0);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) textareaRef.current.focus();
  }, []);

  const handleChange = (e) => {
    const val = e.target.value.slice(0, 500);
    setText(val);
    setCharCount(val.length);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && phase !== 'analyzing') {
      analyzeMood(text.trim());
    }
  };

  const handleSuggestion = (s) => {
    setText(s);
    setCharCount(s.length);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e);
    }
  };

  return (
    <div className="mood-input-container animate-fadeUp">
      <div className="mood-input-header">
        <div className="logo-badge">MoodTune</div>
        <h1 className="hero-title">
          How are you<br />
          <span className="title-accent">feeling?</span>
        </h1>
        <p className="hero-subtitle">
          Describe your mood and we'll craft the perfect soundtrack for this moment.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mood-form">
        <div className="textarea-wrapper">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="I feel like the world is finally making sense today..."
            className="mood-textarea"
            disabled={phase === 'analyzing'}
            rows={4}
          />
          <div className="textarea-footer">
            <span className={`char-count ${charCount > 450 ? 'warning' : ''}`}>
              {charCount}/500
            </span>
            <span className="key-hint">⌘ + Enter to generate</span>
          </div>
        </div>

        {error && (
          <div className="error-banner animate-fadeIn">
            <span className="error-icon">⚠</span>
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className={`generate-btn ${!text.trim() ? 'disabled' : ''}`}
          disabled={!text.trim() || phase === 'analyzing'}
        >
          <span className="btn-text">Generate My Playlist</span>
          <span className="btn-arrow">→</span>
        </button>
      </form>

      <div className="suggestions-section">
        <p className="suggestions-label">Try these vibes</p>
        <div className="suggestions-grid">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              className="suggestion-chip"
              onClick={() => handleSuggestion(s)}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
