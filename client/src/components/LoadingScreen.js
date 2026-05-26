import React, { useState, useEffect } from 'react';
import { useMood } from '../context/MoodContext';
import './LoadingScreen.css';

const STEPS = [
  { label: 'Reading your emotions...', icon: '◎' },
  { label: 'Extracting mood & energy...', icon: '◈' },
  { label: 'Curating your playlist...', icon: '◉' },
  { label: 'Syncing visuals...', icon: '◍' },
];

export default function LoadingScreen() {
  const { loadingStep, userInput } = useMood();
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const stepIdx = STEPS.findIndex(s =>
      loadingStep.toLowerCase().includes(s.label.split(' ')[0].toLowerCase())
    );
    if (stepIdx >= 0) setActiveStep(stepIdx);
  }, [loadingStep]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep(prev => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="loading-screen animate-fadeIn">
      <div className="loading-content">
        <div className="loading-orb">
          <div className="orb-ring orb-ring-1" />
          <div className="orb-ring orb-ring-2" />
          <div className="orb-ring orb-ring-3" />
          <div className="orb-core">♪</div>
        </div>

        <div className="loading-text-section">
          <p className="loading-quote">"{userInput?.slice(0, 80)}{userInput?.length > 80 ? '...' : ''}"</p>

          <div className="loading-steps">
            {STEPS.map((step, i) => (
              <div
                key={i}
                className={`loading-step ${i <= activeStep ? 'active' : ''} ${i === activeStep ? 'current' : ''}`}
              >
                <span className="step-icon">{step.icon}</span>
                <span className="step-label">{step.label}</span>
                {i < activeStep && <span className="step-check">✓</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
