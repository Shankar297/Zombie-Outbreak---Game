import React from 'react';

interface ArrowProps {
  x: number;
  y: number;
  angle?: number; // Radians
  isFlying?: boolean;
  isShattered?: boolean;
  color?: string; // Vibrant Neon Red (#ef4444)
}

export const Arrow: React.FC<ArrowProps> = ({
  x,
  y,
  angle = 0,
  isFlying = false,
  isShattered = false,
  color = '#ef4444',
}) => {
  const rotationDeg = (angle * 180) / Math.PI;

  if (isShattered) {
    // Arrow Shattering Effect: 4 Splinter Pieces exploding outward at impact position
    return (
      <div
        style={{ left: `${x}px`, top: `${y}px` }}
        className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none z-30"
      >
        {/* Splinter Piece 1 */}
        <div
          style={{ backgroundColor: color }}
          className="absolute w-2 h-7 rounded-sm animate-[ping_0.5s_ease-out_forwards] -translate-x-3 -translate-y-3 rotate-45 shadow-[0_0_12px_rgba(239,68,68,1)]"
        />
        {/* Splinter Piece 2 */}
        <div
          style={{ backgroundColor: color }}
          className="absolute w-2 h-7 rounded-sm animate-[ping_0.5s_ease-out_forwards] translate-x-3 -translate-y-2 -rotate-45 shadow-[0_0_12px_rgba(239,68,68,1)]"
        />
        {/* Splinter Piece 3 */}
        <div
          style={{ backgroundColor: color }}
          className="absolute w-1.5 h-6 rounded-sm animate-[ping_0.4s_ease-out_forwards] -translate-x-2 translate-y-3 rotate-[120deg] opacity-90"
        />
        {/* Splinter Piece 4 */}
        <div
          style={{ backgroundColor: color }}
          className="absolute w-1.5 h-6 rounded-sm animate-[ping_0.4s_ease-out_forwards] translate-x-2 translate-y-2 -rotate-[120deg] opacity-90"
        />
      </div>
    );
  }

  return (
    <div
      style={{
        left: `${x}px`,
        top: `${y}px`,
        transform: `translate(-50%, -50%) rotate(${rotationDeg}deg)`,
      }}
      className={`absolute pointer-events-none select-none z-30 flex flex-col items-center drop-shadow-[0_0_20px_rgba(239,68,68,1)]`}
    >
      {/* Neon Vector Trail Line pointing towards destination */}
      {isFlying && (
        <div
          style={{ backgroundColor: color, boxShadow: `0 0 20px ${color}` }}
          className="absolute top-8 w-2 h-32 rounded-full opacity-90"
        />
      )}

      {/* Arrow Tip */}
      <div className="w-4 h-7 bg-gradient-to-b from-white to-slate-200 rounded-t-full shadow-lg border-2 border-red-500" />

      {/* Arrow Shaft */}
      <div
        style={{ backgroundColor: color, boxShadow: `0 0 15px ${color}` }}
        className="w-2.5 h-20 rounded-sm shadow-md border-x border-red-400"
      />

      {/* Fletching Feathers */}
      <div className="relative w-6 h-6 flex justify-between">
        <div style={{ backgroundColor: color }} className="w-2.5 h-full rounded-l-md" />
        <div style={{ backgroundColor: color }} className="w-2.5 h-full rounded-r-md" />
      </div>
    </div>
  );
};
