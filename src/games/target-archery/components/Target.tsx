import React from 'react';
import type { StuckArrow } from '../types';
import { TARGET_RADIUS, BULLSEYE_RADIUS } from '../constants';

interface TargetProps {
  x: number;
  y: number;
  targetAngle: number;
  stuckArrows: StuckArrow[];
  isHitFlash?: boolean;
}

export const Target: React.FC<TargetProps> = ({
  x,
  y,
  targetAngle,
  stuckArrows,
  isHitFlash = false,
}) => {
  return (
    <div
      style={{
        left: `${x}px`,
        top: `${y}px`,
        transform: 'translate(-50%, -50%)',
      }}
      className="absolute pointer-events-none select-none z-20 flex flex-col items-center"
    >
      {/* Floating SUCCESS Text with White Glow Halo matching Screenshots 1-5 */}
      <div className="text-white font-mono font-bold text-sm tracking-[0.25em] uppercase drop-shadow-[0_0_12px_rgba(255,255,255,0.9)] mb-3">
        SUCCESS
      </div>

      {/* Rotating Target Disc */}
      <div
        style={{
          width: `${TARGET_RADIUS * 2}px`,
          height: `${TARGET_RADIUS * 2}px`,
          transform: `rotate(${targetAngle}rad)`,
        }}
        className={`relative rounded-full transition-none ${
          isHitFlash ? 'shadow-[0_0_50px_rgba(34,197,94,1)] scale-105' : 'shadow-[0_0_30px_rgba(255,255,255,0.4)]'
        }`}
      >
        {/* Outer White Glow Halo Ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/40 via-transparent to-transparent pointer-events-none" />

        {/* Concentric Black & White Ring Pattern matching Screenshots 1-5 */}
        <div className="absolute inset-0 rounded-full bg-slate-900 border-4 border-slate-100 flex items-center justify-center overflow-hidden">
          <div className="w-[140px] h-[140px] rounded-full border-[10px] border-slate-100 bg-slate-900 flex items-center justify-center">
            <div className="w-[90px] h-[90px] rounded-full border-[10px] border-slate-100 bg-slate-900 flex items-center justify-center">
              {/* Bullseye Center */}
              <div
                style={{ width: `${BULLSEYE_RADIUS * 2}px`, height: `${BULLSEYE_RADIUS * 2}px` }}
                className="rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center"
              >
                <div className="w-3 h-3 rounded-full bg-slate-900" />
              </div>
            </div>
          </div>
        </div>

        {/* Stuck Arrows embedded in Target, rotating together seamlessly */}
        {stuckArrows.map((arrow) => {
          const arrowX = Math.cos(arrow.angle) * arrow.radius;
          const arrowY = Math.sin(arrow.angle) * arrow.radius;
          const arrowRotationDeg = (arrow.angle * 180) / Math.PI + 90;

          return (
            <div
              key={arrow.id}
              style={{
                left: `${TARGET_RADIUS + arrowX}px`,
                top: `${TARGET_RADIUS + arrowY}px`,
                transform: `translate(-50%, -50%) rotate(${arrowRotationDeg}deg)`,
              }}
              className="absolute z-20 flex flex-col items-center"
            >
              {/* Arrow Tip in Target */}
              <div className="w-2 h-4 bg-slate-100 rounded-t-sm" />
              {/* Arrow Shaft */}
              <div className="w-1.5 h-16 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
              {/* Red Fletching */}
              <div className="w-4 h-5 bg-red-600 rounded-b-sm" />
            </div>
          );
        })}
      </div>
    </div>
  );
};
