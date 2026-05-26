import React from 'react';
import { useMood } from '../context/MoodContext';
import './Playlist.css';

export default function Playlist() {
  const { playlist, currentTrackIndex, isPlaying, selectTrack } = useMood();

  if (!playlist.length) return null;

  return (
    <div className="playlist-container">
      <div className="playlist-header">
        <h3 className="playlist-title">Your Playlist</h3>
        <span className="playlist-count">{playlist.length} tracks</span>
      </div>

      <div className="playlist-tracks">
        {playlist.map((track, i) => {
          const isActive = i === currentTrackIndex;
          return (
            <div
              key={track.videoId}
              className={`track-item ${isActive ? 'active' : ''}`}
              onClick={() => selectTrack(i)}
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <div className="track-num">
                {isActive ? (
                  <div className="now-playing">
                    <span className={`bar ${isPlaying ? 'animated' : ''}`} />
                    <span className={`bar ${isPlaying ? 'animated' : ''}`} />
                    <span className={`bar ${isPlaying ? 'animated' : ''}`} />
                  </div>
                ) : (
                  <span className="track-index">{i + 1}</span>
                )}
              </div>

              <img
                src={track.thumbnail}
                alt={track.title}
                className="track-thumb"
                loading="lazy"
              />

              <div className="track-info">
                <p className="track-title">{track.title}</p>
                <p className="track-meta">
                  {track.channelTitle}
                  {track.viewCount && <span className="track-views"> · {track.viewCount}</span>}
                </p>
              </div>

              <div className="track-right">
                <span className="track-duration">{track.duration}</span>
                <a
                  href={`https://www.youtube.com/watch?v=${track.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="yt-link"
                  onClick={e => e.stopPropagation()}
                  title="Open in YouTube"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                  </svg>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
