import { useTargetArcheryStore } from '../store/gameStore';
import { checkTargetCollision, checkArrowOverlap, checkBullseyeHit, checkObstacleCollision } from '../utils/collision';
import { calculateImpactAngle, getDifficultyConfig } from '../utils/physics';

export function useCollision() {
  const stuckArrows = useTargetArcheryStore((s) => s.stuckArrows);
  const obstacleRows = useTargetArcheryStore((s) => s.obstacleRows);
  const targetAngle = useTargetArcheryStore((s) => s.targetAngle);
  const hits = useTargetArcheryStore((s) => s.hits);
  const recordSuccessfulHit = useTargetArcheryStore((s) => s.recordSuccessfulHit);
  const recordMiss = useTargetArcheryStore((s) => s.recordMiss);

  const evaluateCollision = (
    _prevX: number,
    prevY: number,
    newX: number,
    newY: number,
    targetCenterX: number,
    targetCenterY: number,
    targetRadius: number,
    containerWidth: number,
    containerHeight: number
  ): boolean => {
    // 1. Check if arrow hit any horizontal moving obstacle line segment
    const obstacleCheck = checkObstacleCollision(
      newX,
      prevY,
      newY,
      containerWidth,
      containerHeight,
      obstacleRows
    );

    if (obstacleCheck.hit) {
      // Arrow hit solid moving obstacle line -> MISS / GAME OVER with spark burst!
      recordMiss(obstacleCheck.hitX, obstacleCheck.hitY);
      return true;
    }

    // 2. Check if arrow tip reached target boundary
    if (!checkTargetCollision(newY, targetCenterY, targetRadius)) {
      return false; // Still flying cleanly!
    }

    // Arrow hit target disc! Calculate impact position & angle relative to rotating target
    const { angleOnTarget, distanceFromCenter } = calculateImpactAngle(
      targetAngle,
      newX,
      targetCenterY + targetRadius,
      targetCenterX,
      targetCenterY
    );

    const diff = getDifficultyConfig(hits);

    // 3. Check if arrow overlaps with existing stuck arrow
    const isOverlapping = checkArrowOverlap(angleOnTarget, stuckArrows, diff.minAngleSpacing);

    if (isOverlapping) {
      // Overlap with previous arrow -> MISS / GAME OVER!
      recordMiss(newX, targetCenterY + targetRadius);
      return true;
    }

    // 4. Successful Hit! Check Bullseye
    const isBullseye = checkBullseyeHit(distanceFromCenter);
    recordSuccessfulHit(angleOnTarget, distanceFromCenter, isBullseye, newX, targetCenterY + targetRadius);
    return true;
  };

  return { evaluateCollision };
}
