import type { ObstacleLineRow } from '../types';

export function calculateTargetRotation(
  currentAngle: number,
  speed: number,
  direction: 1 | -1,
  deltaSec: number
): number {
  let newAngle = currentAngle + direction * speed * deltaSec;
  newAngle = newAngle % (Math.PI * 2);
  if (newAngle < 0) newAngle += Math.PI * 2;
  return newAngle;
}

export function calculateImpactAngle(
  targetRotation: number,
  arrowX: number,
  arrowY: number,
  targetCenterX: number,
  targetCenterY: number
): { angleOnTarget: number; distanceFromCenter: number } {
  const dx = arrowX - targetCenterX;
  const dy = arrowY - targetCenterY;
  const distanceFromCenter = Math.sqrt(dx * dx + dy * dy);

  const worldAngle = Math.atan2(dy, dx);
  let angleOnTarget = worldAngle - targetRotation;
  
  angleOnTarget = angleOnTarget % (Math.PI * 2);
  if (angleOnTarget < 0) angleOnTarget += Math.PI * 2;

  return { angleOnTarget, distanceFromCenter };
}

export function getDifficultyConfig(hitsCount: number): {
  speed: number;
  minAngleSpacing: number;
  directionChangeChance: number;
} {
  const cappedHits = Math.min(hitsCount, 40);
  const speed = 1.8 + (cappedHits / 40) * 3.5; // 1.8 to 5.3 rad/s
  const minAngleSpacing = 0.25 - (cappedHits / 40) * 0.08; // 0.25 down to 0.17 rad
  const directionChangeChance = 0.05 + (cappedHits / 40) * 0.25;

  return { speed, minAngleSpacing, directionChangeChance };
}

/**
 * Configures 3 horizontal moving line rows sliding smoothly back and forth across center path
 */
export function getObstacleRowsConfig(hitsCount: number): ObstacleLineRow[] {
  const speedBonus = Math.min(hitsCount, 40) * 2.5;
  const gapScale = Math.max(0.20, 0.26 - Math.min(hitsCount, 40) * 0.001);

  return [
    {
      id: 'row_top',
      yRatio: 0.36,
      speed: 110 + speedBonus,
      direction: 1,
      offset: -60,
      minOffset: -140,
      maxOffset: 140,
      gaps: [{ startRatio: 0.37, widthRatio: gapScale }],
    },
    {
      id: 'row_middle',
      yRatio: 0.46,
      speed: 150 + speedBonus,
      direction: -1,
      offset: 60,
      minOffset: -160,
      maxOffset: 160,
      gaps: [{ startRatio: 0.37, widthRatio: gapScale }],
    },
    {
      id: 'row_bottom',
      yRatio: 0.56,
      speed: 120 + speedBonus,
      direction: 1,
      offset: -30,
      minOffset: -140,
      maxOffset: 140,
      gaps: [{ startRatio: 0.37, widthRatio: gapScale }],
    },
  ];
}
