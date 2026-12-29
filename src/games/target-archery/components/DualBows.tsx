import React, { useState, useRef } from 'react';

interface DualBowsProps {
  centerX: number;
  y: number;
  bowAngle: number; // Radians
  hasActiveArrow?: boolean;
  onShootFromBow: (startX: number, startY: number, angleRad: number) => void;
}

export const DualBows: React.FC<DualBowsProps> = ({
  centerX,
  y,
  bowAngle,
  hasActiveArrow = false,
  onShootFromBow,
}) => {
  const [pullingBow, setPullingBow] = useState<boolean>(false);
  const [pullDistance, setPullDistance] = useState<number>(0);

  const startPointerYRef = useRef<number>(0);
  const bowDeg = (bowAngle * 180) / Math.PI;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Fallback
    }
    startPointerYRef.current = e.clientY;
    setPullingBow(true);
    setPullDistance(20);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pullingBow) return;
    const dy = e.clientY - startPointerYRef.current;
    const dist = Math.min(45, Math.max(10, dy));
    setPullDistance(dist);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Fallback
    }

    setPullingBow(false);
    setPullDistance(0);

    // FIRE ARROW INSTANTLY FROM CENTER BOW POSITION!
    onShootFromBow(centerX, y, bowAngle);
  };

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-20">
      {/* Single Main Center Archer Bow Position */}
      <div
        style={{ left: `${centerX}px`, top: `${y}px` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer pointer-events-auto group touch-none"
      >
        <div className="relative flex flex-col items-center">
          {/* Swinging Aim Trajectory Vector Line (Bold Red) */}
          <div
            style={{ transform: `rotate(${bowDeg}deg)`, transformOrigin: 'bottom center' }}
            className="absolute bottom-12 w-1 h-32 flex justify-center transition-all bg-gradient-to-t from-red-500/30 via-red-500 to-white shadow-[0_0_15px_rgba(239,68,68,1)] rounded-full"
          >
            <div className="w-4 h-4 border-t-3 border-r-3 border-white transform rotate-[-45deg] -translate-y-1.5 shadow-[0_0_10px_rgba(255,255,255,1)]" />
          </div>

          {/* Big Bold Red Ready Arrow docked on the Bow string */}
          {!hasActiveArrow && (
            <div
              style={{
                transform: `rotate(${bowDeg}deg) translateY(${pullingBow ? `${pullDistance}px` : '0px'})`,
                transformOrigin: 'bottom center',
              }}
              className="absolute bottom-6 z-10 flex flex-col items-center transition-transform duration-75 drop-shadow-[0_0_15px_rgba(239,68,68,1)]"
            >
              {/* Arrow Tip */}
              <div className="w-4 h-7 bg-gradient-to-b from-white to-slate-200 rounded-t-full shadow-lg border-2 border-red-500" />
              {/* Arrow Shaft */}
              <div className="w-2.5 h-20 bg-red-500 shadow-[0_0_12px_rgba(239,68,68,1)] border-x border-red-400" />
              {/* Fletching Feathers */}
              <div className="w-6 h-6 flex justify-between">
                <div className="w-2.5 h-full bg-red-600 rounded-l-md" />
                <div className="w-2.5 h-full bg-red-600 rounded-r-md" />
              </div>
            </div>
          )}

          {/* Big Premium Red Metallic Bow SVG */}
          <svg
            width="220"
            height="90"
            viewBox="0 0 220 90"
            fill="none"
            style={{ transform: `rotate(${bowDeg * 0.25}deg)` }}
            className="drop-shadow-[0_0_20px_rgba(239,68,68,1)] group-hover:scale-105 transition-transform"
          >
            {/* Bow String (pulls back when pullingBow is active) */}
            <path
              d={
                pullingBow
                  ? `M 15 40 Q 110 ${40 + pullDistance * 1.2} 205 40`
                  : 'M 15 40 Q 110 40 205 40'
              }
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeDasharray="6 3"
              className="transition-all duration-75"
            />
            {/* Bow Outer Glow Frame */}
            <path d="M 15 40 Q 110 10 205 40" stroke="#b91c1c" strokeWidth="11" strokeLinecap="round" fill="none" />
            {/* Bow Red Metallic Body */}
            <path d="M 15 40 Q 110 10 205 40" stroke="#ef4444" strokeWidth="7" strokeLinecap="round" fill="none" />
            {/* Bow Top Highlight Line */}
            <path d="M 15 40 Q 110 10 205 40" stroke="#fca5a5" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            {/* Center Handle Mount */}
            <rect
              x="97"
              y="18"
              width="26"
              height="14"
              rx="6"
              fill="#0f172a"
              stroke="#ef4444"
              strokeWidth="3"
            />
          </svg>
        </div>

        {/* Single "TRY YOUR LUCK" Badge */}
        <div className="mt-3 bg-gradient-to-r from-red-600 via-red-500 to-red-600 text-white px-6 py-2 rounded-full font-mono font-black text-sm tracking-widest shadow-[0_0_20px_rgba(239,68,68,0.9)] border-2 border-red-300 uppercase">
          TRY YOUR LUCK
        </div>
      </div>
    </div>
  );
};
