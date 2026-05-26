import React, { useCallback, useRef } from 'react';
import YouTube from 'react-youtube';
import { useMood } from '../context/MoodContext';
import './PlayerBar.css';

export default function PlayerBar() {
  const { playlist, currentTrackIndex, isPlaying, selectTrack, setPlaying, dispatch } = useMood();
  const playerRef = useRef(null);

  const currentTrack = playlist[currentTrackIndex];
  if (!currentTrack) return null;

  const onReady = (event) => {
    playerRef.current = event.target;
  };

  const onStateChange = (event) => {
    // -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 video cued
    if (event.data === 1) setPlaying(true);
    if (event.data === 2) setPlaying(false);
    if (event.data === 0) {
      // Auto advance
      const next = (currentTrackIndex + 1) % playlist.length;
      selectTrack(next);
    }
  };

  const handlePrev = () => {
    const prev = currentTrackIndex === 0 ? playlist.length - 1 : currentTrackIndex - 1;
    selectTrack(prev);
  };

  const handleNext = () => {
    const next = (currentTrackIndex + 1) % playlist.length;
    selectTrack(next);
  };

  const handlePlayPause = () => {
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
      }
    }
  };

  const opts = {
    width: '0',
    height: '0',
    playerVars: {
      autoplay: 1,
      controls: 0,
      modestbranding: 1,
      rel: 0,
    },
  };

  return (
    <div className="player-bar glass animate-fadeUp">
      {/* Hidden YouTube iframe */}
      <YouTube
        key={currentTrack.videoId}
        videoId={currentTrack.videoId}
        opts={opts}
        onReady={onReady}
        onStateChange={onStateChange}
        style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
      />

      <div className="player-track-info">
        <img
          src={currentTrack.thumbnail}
          alt={currentTrack.title}
          className="player-thumb"
        />
        <div className="player-text">
          <p className="player-title">{currentTrack.title}</p>
          <p className="player-channel">{currentTrack.channelTitle}</p>
        </div>
      </div>

      <div className="player-controls">
        <button className="ctrl-btn" onClick={handlePrev} title="Previous">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
        </button>

        <button className="ctrl-btn play-btn" onClick={handlePlayPause}>
          {isPlaying ? (
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6zm8-14v14h4V5z"/></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          )}
        </button>

        <button className="ctrl-btn" onClick={handleNext} title="Next">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6zm2.5-6 5.5 4V8zM16 6h2v12h-2z" fill="none"/><path d="M6 18l8.5-6L6 6v12zm2.5-8.6 5 3.6-5 3.6V9.4zM16 6h2v12h-2V6z"/></svg>
        </button>
      </div>

      <div className="player-track-counter">
        <span className="track-pos">{currentTrackIndex + 1}</span>
        <span className="track-sep">/</span>
        <span className="track-total">{playlist.length}</span>
      </div>
    </div>
  );
}
