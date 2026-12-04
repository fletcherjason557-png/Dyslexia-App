import React from 'react';

interface ConfettiBurstProps {
  active: boolean;
}

const PARTICLES = [
  { left: '12%', delay: '0ms', color: '#8FDCC4', shape: '★' },
  { left: '24%', delay: '60ms', color: '#B69DF2', shape: '●' },
  { left: '38%', delay: '20ms', color: '#FFD180', shape: '★' },
  { left: '52%', delay: '90ms', color: '#88C8F5', shape: '✦' },
  { left: '66%', delay: '40ms', color: '#FF9EBA', shape: '★' },
  { left: '78%', delay: '100ms', color: '#8FDCC4', shape: '●' },
  { left: '88%', delay: '30ms', color: '#B69DF2', shape: '✦' },
];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-32 overflow-hidden z-20"
      aria-hidden="true"
    >
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="animate-confetti-fall absolute top-2 text-2xl font-bold select-none"
          style={{
            left: p.left,
            animationDelay: p.delay,
            color: p.color,
          }}
        >
          {p.shape}
        </span>
      ))}
    </div>
  );
};
