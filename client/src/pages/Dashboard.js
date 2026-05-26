import React from 'react';
import { useMood } from '../context/MoodContext';
import MoodCard from '../components/MoodCard';
import Playlist from '../components/Playlist';
import PlayerBar from '../components/PlayerBar';
import './Dashboard.css';

export default function Dashboard() {
  const { userInput, reset } = useMood();

  return (
    <div className="dashboard">
      <div className="dashboard-topbar">
        <div className="logo-badge">MoodTune</div>
        <button className="reset-btn" onClick={reset}>
          ← Try another mood
        </button>
      </div>

      <div className="dashboard-grid">
        <div className="col-left">
          <div className="input-echo glass">
            <span className="echo-label">You said</span>
            <p className="echo-text">"{userInput}"</p>
          </div>
          <MoodCard />
        </div>

        <div className="col-right">
          <Playlist />
        </div>
      </div>

      <PlayerBar />
    </div>
  );
}
