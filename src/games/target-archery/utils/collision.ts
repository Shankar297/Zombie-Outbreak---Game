import type { StuckArrow, ObstacleLineRow } from '../types';
import { TARGET_RADIUS, BULLSEYE_RADIUS, MIN_ARROW_ANGLE_SPACING } from '../constants';

export function checkTargetCollision(
  arrowTipY: number,
  targetCenterY: number,
  targetRadius: number = TARGET_RADIUS
): boolean {
  return arrowTipY <= targetCenterY + targetRadius;
}

export function checkArrowOverlap(
  impactAngle: number,
  stuckArrows: StuckArrow[],
  minAngleSpacing: number = MIN_ARROW_ANGLE_SPACING
): boolean {
  for (const arrow of stuckArrows) {
    let diff = Math.abs(impactAngle - arrow.angle);
    // Normalize angle difference to [0, PI]
    while (diff > Math.PI) {
      diff = Math.abs(diff - 2 * Math.PI);
    }
    if (diff < minAngleSpacing) {
      return true; // Overlap / Collided with previously stuck arrow!
    }
  }
  return false;
}

export function checkBullseyeHit(
  distFromCenter: number,
  bullseyeRadius: number = BULLSEYE_RADIUS
): boolean {
  return distFromCenter <= bullseyeRadius;
}

/**
 * Checks if a flying arrow hits any solid line segment of the obstacle rows.
 * Uses exact pixel match with ObstacleLines rendering!
 */
export function checkObstacleCollision(
  arrowX: number,
  arrowPrevY: number,
  arrowNewY: number,
  containerWidth: number,
  containerHeight: number,
  obstacleRows: ObstacleLineRow[]
): { hit: boolean; hitX: number; hitY: number } {
  for (const row of obstacleRows) {
    const rowY = row.yRatio * containerHeight;

    // Check if arrow tip crossed this row's Y level in this frame step
    if (arrowPrevY >= rowY && arrowNewY <= rowY) {
      let isInsideAnyGap = false;

      for (const g of row.gaps) {
        const gapStartPx = g.startRatio * containerWidth + row.offset;
        const gapWidthPx = g.widthRatio * containerWidth;
        const gapEndPx = gapStartPx + gapWidthPx;

        // Check if arrowX (with 4px margin) is inside this open gap
        if (arrowX >= gapStartPx - 4 && arrowX <= gapEndPx + 4) {
          isInsideAnyGap = true;
          break;
        }
      }

      // If arrow tip is NOT inside any open gap space, it hits a solid line segment!
      if (!isInsideAnyGap) {
        return { hit: true, hitX: arrowX, hitY: rowY };
      }
    }
  }

  return { hit: false, hitX: 0, hitY: 0 };
}
