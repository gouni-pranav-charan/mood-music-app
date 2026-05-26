import React from 'react';
import { useMood } from '../context/MoodContext';
import './MoodCard.css';

export default function MoodCard() {
  const { moodData } = useMood();
  if (!moodData) return null;

  const { mood, energy, valence, genres, colors, keywords, description } = moodData;

  return (
    <div className="mood-card glass animate-fadeUp">
      <div className="mood-colors">
        {colors?.map((c, i) => (
          <div
            key={i}
            className="color-swatch"
            style={{ background: c }}
            title={c}
          />
        ))}
      </div>

      <div className="mood-main">
        <span className="mood-label">Detected mood</span>
        <h2 className="mood-name">{mood}</h2>
        {description && <p className="mood-description">{description}</p>}
      </div>

      <div className="mood-metrics">
        <div className="metric">
          <span className="metric-label">Energy</span>
          <div className="metric-bar">
            <div
              className="metric-fill energy-fill"
              style={{ width: `${energy}%` }}
            />
          </div>
          <span className="metric-value">{energy}%</span>
        </div>

        <div className="metric">
          <span className="metric-label">Positivity</span>
          <div className="metric-bar">
            <div
              className="metric-fill valence-fill"
              style={{ width: `${valence}%` }}
            />
          </div>
          <span className="metric-value">{valence}%</span>
        </div>
      </div>

      <div className="mood-tags">
        {genres?.map((g, i) => (
          <span key={i} className="tag genre-tag">{g}</span>
        ))}
        {keywords?.map((k, i) => (
          <span key={i} className="tag keyword-tag">{k}</span>
        ))}
      </div>
    </div>
  );
}
