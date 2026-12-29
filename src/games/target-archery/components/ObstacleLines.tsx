import React from 'react';
import type { ObstacleLineRow } from '../types';

interface ObstacleLinesProps {
  obstacleRows: ObstacleLineRow[];
  containerWidth: number;
  containerHeight: number;
}

export const ObstacleLines: React.FC<ObstacleLinesProps> = ({
  obstacleRows,
  containerWidth,
  containerHeight,
}) => {
  if (obstacleRows.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-20">
      {obstacleRows.map((row) => {
        const rowY = row.yRatio * containerHeight;

        // Gap start & width in pixels with horizontal row.offset applied
        const baseGapStartRatio = row.gaps[0]?.startRatio ?? 0.38;
        const gapWidthRatio = row.gaps[0]?.widthRatio ?? 0.22;

        const gapStartPx = (baseGapStartRatio * containerWidth) + row.offset;
        const gapWidthPx = gapWidthRatio * containerWidth;
        const gapEndPx = gapStartPx + gapWidthPx;

        return (
          <div
            key={row.id}
            style={{ top: `${rowY}px` }}
            className="absolute w-full h-3 -translate-y-1/2 pointer-events-none"
          >
            {/* Left Solid Glowing Silver-White Line Segment */}
            {gapStartPx > 0 && (
              <div
                style={{
                  left: 0,
                  width: `${gapStartPx}px`,
                }}
                className="absolute top-0 bottom-0 bg-gradient-to-r from-slate-400 via-white to-slate-200 rounded-r-full shadow-[0_0_15px_rgba(255,255,255,1)] border-y-2 border-white pointer-events-none"
              />
            )}

            {/* Gap space: empty transparent space between line segments */}

            {/* Right Solid Glowing Silver-White Line Segment */}
            {gapEndPx < containerWidth && (
              <div
                style={{
                  left: `${gapEndPx}px`,
                  width: `${containerWidth - gapEndPx}px`,
                }}
                className="absolute top-0 bottom-0 bg-gradient-to-r from-slate-200 via-white to-slate-400 rounded-l-full shadow-[0_0_15px_rgba(255,255,255,1)] border-y-2 border-white pointer-events-none"
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
