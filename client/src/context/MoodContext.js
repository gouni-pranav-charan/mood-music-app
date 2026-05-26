import React, { createContext, useContext, useReducer, useCallback } from 'react';
import axios from 'axios';

const MoodContext = createContext(null);

const API_URL = process.env.REACT_APP_API_URL || '/api';

const initialState = {
  // Input
  userInput: '',
  // Analysis
  moodData: null,
  // Playlist
  playlist: [],
  currentTrackIndex: 0,
  isPlaying: false,
  // UI
  phase: 'input', // 'input' | 'analyzing' | 'ready'
  error: null,
  loadingStep: '',
  // History
  history: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_INPUT':
      return { ...state, userInput: action.payload };
    case 'SET_PHASE':
      return { ...state, phase: action.payload };
    case 'SET_LOADING_STEP':
      return { ...state, loadingStep: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, phase: 'input' };
    case 'SET_MOOD_DATA':
      return { ...state, moodData: action.payload };
    case 'SET_PLAYLIST':
      return { ...state, playlist: action.payload, currentTrackIndex: 0 };
    case 'SET_CURRENT_TRACK':
      return { ...state, currentTrackIndex: action.payload };
    case 'SET_PLAYING':
      return { ...state, isPlaying: action.payload };
    case 'SET_HISTORY':
      return { ...state, history: action.payload };
    case 'RESET':
      return { ...initialState, history: state.history };
    default:
      return state;
  }
}

export function MoodProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const analyzeMood = useCallback(async (text) => {
    if (!text.trim()) return;

    dispatch({ type: 'SET_ERROR', payload: null });
    dispatch({ type: 'SET_PHASE', payload: 'analyzing' });
    dispatch({ type: 'SET_LOADING_STEP', payload: 'Reading your emotions...' });

    try {
      // Step 1: Analyze mood with OpenAI
      const moodResponse = await axios.post(`${API_URL}/mood/analyze`, { text });
      const moodData = moodResponse.data.data;
      dispatch({ type: 'SET_MOOD_DATA', payload: moodData });
      dispatch({ type: 'SET_LOADING_STEP', payload: 'Curating your playlist...' });

      // Step 2: Fetch YouTube playlist
      const playlistResponse = await axios.post(`${API_URL}/playlist/fetch`, {
        searchQuery: moodData.searchQuery,
        genres: moodData.genres,
        mood: moodData.mood,
        energy: moodData.energy
      });
      const playlist = playlistResponse.data.data.playlist;
      dispatch({ type: 'SET_PLAYLIST', payload: playlist });
      dispatch({ type: 'SET_LOADING_STEP', payload: 'Almost there...' });

      // Step 3: Save to history (non-blocking)
      const sessionId = localStorage.getItem('moodtune-session') || generateSessionId();
      localStorage.setItem('moodtune-session', sessionId);

      axios.post(`${API_URL}/history/save`, {
        userInput: text,
        detectedMood: moodData,
        playlist,
        sessionId
      }).catch(() => {}); // Fail silently

      dispatch({ type: 'SET_PHASE', payload: 'ready' });

    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Something went wrong.';
      dispatch({ type: 'SET_ERROR', payload: message });
    }
  }, []);

  const selectTrack = useCallback((index) => {
    dispatch({ type: 'SET_CURRENT_TRACK', payload: index });
    dispatch({ type: 'SET_PLAYING', payload: true });
  }, []);

  const setPlaying = useCallback((playing) => {
    dispatch({ type: 'SET_PLAYING', payload: playing });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const fetchHistory = useCallback(async () => {
    const sessionId = localStorage.getItem('moodtune-session');
    if (!sessionId) return;
    try {
      const res = await axios.get(`${API_URL}/history?sessionId=${sessionId}`);
      dispatch({ type: 'SET_HISTORY', payload: res.data.data });
    } catch {}
  }, []);

  return (
    <MoodContext.Provider value={{
      ...state,
      analyzeMood,
      selectTrack,
      setPlaying,
      reset,
      fetchHistory,
      dispatch
    }}>
      {children}
    </MoodContext.Provider>
  );
}

export function useMood() {
  const context = useContext(MoodContext);
  if (!context) throw new Error('useMood must be used within MoodProvider');
  return context;
}

function generateSessionId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}
