import React, { useMemo } from 'react';

interface PetalBackgroundProps {
  enabled?: boolean;
}

export const PetalBackground: React.FC<PetalBackgroundProps> = ({ enabled = true }) => {
  const petals = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => {
      const left = Math.random() * 100;
      const duration = 9 + Math.random() * 8; // 9s to 17s
      const delay = Math.random() * 12;
      const size = 12 + Math.random() * 16; // 12px to 28px
      const opacity = 0.35 + Math.random() * 0.45;
      const rotation = Math.random() * 360;
      // Soft rose and peach petal shades
      const colors = ['#fecdd3', '#fda4af', '#fb7185', '#ffe4e6', '#fbcfe8'];
      const color = colors[Math.floor(Math.random() * colors.length)];

      return {
        id: i,
        left: `${left}%`,
        duration: `${duration}s`,
        delay: `${delay}s`,
        size: `${size}px`,
        opacity,
        rotation: `${rotation}deg`,
        color,
      };
    });
  }, []);

  if (!enabled) return null;

  return (
    <div 
      id="petal-background-container"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {petals.map((petal) => (
        <div
          key={petal.id}
          className="animate-petal"
          style={{
            left: petal.left,
            top: '-20px',
            animationDuration: petal.duration,
            animationDelay: petal.delay,
            width: petal.size,
            height: `calc(${petal.size} * 1.3)`,
            opacity: petal.opacity,
            borderRadius: '50% 0 50% 50%',
            backgroundColor: petal.color,
            filter: 'blur(0.4px)',
            boxShadow: `0 2px 6px ${petal.color}44`,
            transform: `rotate(${petal.rotation})`,
          }}
        />
      ))}
    </div>
  );
};
