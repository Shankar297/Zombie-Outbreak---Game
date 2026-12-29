import React from 'react';
import type { FloatingIndicatorItem } from '../types';

interface FloatingIndicatorProps {
  indicator: FloatingIndicatorItem;
}

export const FloatingIndicator: React.FC<FloatingIndicatorProps> = ({ indicator }) => {
  return (
    <div
      style={{
        left: `${indicator.x}px`,
        top: `${indicator.y - indicator.offsetY}px`,
        transform: `translate(-50%, -50%) scale(${indicator.scale})`,
        opacity: indicator.opacity,
      }}
      className="absolute pointer-events-none select-none flex flex-col items-center justify-center z-40 transition-transform duration-75"
    >
      {/* Background Graphic Image fg.png */}
      <div className="relative flex items-center justify-center">
        <img
          src="/assets/target-archery/fg.png"
          alt="Point Indicator"
          className={`w-28 h-28 object-contain drop-shadow-[0_10px_15px_rgba(0,0,0,0.8)] ${
            indicator.isBullseye ? 'filter brightness-125 saturate-150 drop-shadow-[0_0_20px_rgba(250,204,21,0.9)]' : ''
          }`}
          onError={(e) => {
            // Fallback if image fails
            (e.target as HTMLElement).style.display = 'none';
          }}
        />

        {/* Earned Score Text Centered over fg.png */}
        <div
          className={`absolute font-comic font-black text-2xl tracking-wider text-center text-white drop-shadow-[0_2px_4px_rgba(0,0,0,1)] ${
            indicator.isBullseye ? 'text-yellow-300 scale-110' : 'text-amber-100'
          }`}
        >
          {indicator.text}
        </div>
      </div>
    </div>
  );
};
