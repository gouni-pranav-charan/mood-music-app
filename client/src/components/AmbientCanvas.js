import React, { useRef, useEffect, useCallback } from 'react';

const MOOD_PALETTES = {
  happy:      ['#f9e04b', '#f97316', '#fbbf24', '#fb923c', '#fef08a'],
  sad:        ['#3b82f6', '#6366f1', '#8b5cf6', '#1d4ed8', '#2563eb'],
  energetic:  ['#ef4444', '#f97316', '#eab308', '#ec4899', '#f43f5e'],
  calm:       ['#34d399', '#6ee7b7', '#2dd4bf', '#4ade80', '#86efac'],
  angry:      ['#dc2626', '#b91c1c', '#f97316', '#7f1d1d', '#ef4444'],
  melancholic:['#7c3aed', '#4c1d95', '#5b21b6', '#6d28d9', '#a78bfa'],
  romantic:   ['#ec4899', '#f43f5e', '#fb7185', '#be185d', '#f9a8d4'],
  anxious:    ['#f59e0b', '#eab308', '#fbbf24', '#d97706', '#fde047'],
  focused:    ['#06b6d4', '#0891b2', '#0e7490', '#22d3ee', '#67e8f9'],
  euphoric:   ['#a855f7', '#ec4899', '#f43f5e', '#8b5cf6', '#c084fc'],
  nostalgic:  ['#d97706', '#b45309', '#92400e', '#fbbf24', '#f59e0b'],
  rebellious: ['#10b981', '#059669', '#6ee7b7', '#34d399', '#f97316'],
};

const DEFAULT_PALETTE = ['#c8f064', '#64c8f0', '#f064c8', '#f0c864', '#64f0c8'];

export default function AmbientCanvas({ mood, energy = 50, isPlaying = false }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const particlesRef = useRef([]);
  const orbsRef = useRef([]);
  const timeRef = useRef(0);
  const moodRef = useRef({ mood, energy, isPlaying });

  // Update refs when props change
  useEffect(() => {
    moodRef.current = { mood, energy, isPlaying };
  }, [mood, energy, isPlaying]);

  const getPalette = useCallback((m) => {
    return MOOD_PALETTES[m] || DEFAULT_PALETTE;
  }, []);

  const hexToRgb = useCallback((hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 100, g: 200, b: 255 };
  }, []);

  const initParticles = useCallback((canvas, palette) => {
    const count = 60;
    return Array.from({ length: count }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 3 + 1,
      color: palette[Math.floor(Math.random() * palette.length)],
      opacity: Math.random() * 0.6 + 0.1,
      life: Math.random() * Math.PI * 2,
      lifeSpeed: Math.random() * 0.01 + 0.005,
    }));
  }, []);

  const initOrbs = useCallback((canvas, palette) => {
    return Array.from({ length: 4 }, (_, i) => ({
      x: canvas.width * (0.2 + i * 0.2),
      y: canvas.height * (0.3 + (i % 2) * 0.4),
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      radius: canvas.width * (0.15 + Math.random() * 0.1),
      color: palette[i % palette.length],
      phase: Math.random() * Math.PI * 2,
    }));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const palette = getPalette(moodRef.current.mood);
      particlesRef.current = initParticles(canvas, palette);
      orbsRef.current = initOrbs(canvas, palette);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const { mood, energy, isPlaying } = moodRef.current;
      const palette = getPalette(mood);
      const speedMultiplier = isPlaying ? (0.5 + energy / 100) : 0.3;
      timeRef.current += 0.016 * speedMultiplier;
      const t = timeRef.current;

      // Clear
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw background gradient
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.8
      );
      const primaryRgb = hexToRgb(palette[0]);
      grad.addColorStop(0, `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.06)`);
      grad.addColorStop(1, 'rgba(10, 10, 15, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw orbs
      orbsRef.current.forEach((orb, i) => {
        orb.phase += 0.008 * speedMultiplier;
        orb.x += Math.sin(orb.phase * 0.7 + i) * 0.4 * speedMultiplier;
        orb.y += Math.cos(orb.phase * 0.5 + i * 0.5) * 0.3 * speedMultiplier;

        // Bounce off edges
        if (orb.x < -orb.radius) orb.x = canvas.width + orb.radius;
        if (orb.x > canvas.width + orb.radius) orb.x = -orb.radius;
        if (orb.y < -orb.radius) orb.y = canvas.height + orb.radius;
        if (orb.y > canvas.height + orb.radius) orb.y = -orb.radius;

        const orbRgb = hexToRgb(orb.color);
        const pulseSize = isPlaying
          ? orb.radius * (1 + Math.sin(t * 2 + i) * 0.15 * (energy / 100))
          : orb.radius;

        const orbGrad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, pulseSize);
        orbGrad.addColorStop(0, `rgba(${orbRgb.r}, ${orbRgb.g}, ${orbRgb.b}, 0.18)`);
        orbGrad.addColorStop(0.5, `rgba(${orbRgb.r}, ${orbRgb.g}, ${orbRgb.b}, 0.06)`);
        orbGrad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.beginPath();
        ctx.arc(orb.x, orb.y, pulseSize, 0, Math.PI * 2);
        ctx.fillStyle = orbGrad;
        ctx.fill();
      });

      // Draw particles
      particlesRef.current.forEach((p) => {
        p.life += p.lifeSpeed * speedMultiplier;
        p.x += p.vx * speedMultiplier;
        p.y += p.vy * speedMultiplier;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        const rgb = hexToRgb(p.color);
        const alpha = p.opacity * (0.5 + Math.sin(p.life) * 0.5);
        const size = p.size * (1 + (isPlaying ? Math.sin(t * 3 + p.life) * 0.3 * (energy / 100) : 0));

        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
        ctx.fill();
      });

      // Sound wave bars when playing
      if (isPlaying) {
        const barCount = 48;
        const barWidth = canvas.width / barCount;
        ctx.save();
        ctx.globalAlpha = 0.15;
        const waveRgb = hexToRgb(palette[0]);
        ctx.fillStyle = `rgb(${waveRgb.r}, ${waveRgb.g}, ${waveRgb.b})`;

        for (let i = 0; i < barCount; i++) {
          const barHeight =
            Math.abs(Math.sin(t * (1 + energy / 100) + i * 0.3)) *
            (canvas.height * 0.08 * (energy / 100 + 0.3));
          ctx.fillRect(
            i * barWidth,
            canvas.height - barHeight,
            barWidth - 1,
            barHeight
          );
        }
        ctx.restore();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [getPalette, hexToRgb, initParticles, initOrbs]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
        opacity: mood ? 1 : 0.4,
        transition: 'opacity 1s ease',
      }}
    />
  );
}
