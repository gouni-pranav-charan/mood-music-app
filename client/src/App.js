import React from 'react';
import { MoodProvider, useMood } from './context/MoodContext';
import AmbientCanvas from './components/AmbientCanvas';
import MoodInput from './components/MoodInput';
import LoadingScreen from './components/LoadingScreen';
import Dashboard from './pages/Dashboard';
import './App.css';

function AppContent() {
  const { phase, moodData, isPlaying } = useMood();

  return (
    <div className="app">
      <AmbientCanvas
        mood={moodData?.mood}
        energy={moodData?.energy || 50}
        isPlaying={isPlaying}
      />

      <main className="app-main">
        {phase === 'input' && <MoodInput />}
        {phase === 'analyzing' && <LoadingScreen />}
        {phase === 'ready' && <Dashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <MoodProvider>
      <AppContent />
    </MoodProvider>
  );
}
