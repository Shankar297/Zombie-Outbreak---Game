import type { MapObstacle } from './types';

// Check circle collision with a rectangular obstacle
export function circleRectCollision(
  cx: number,
  cy: number,
  r: number,
  rect: MapObstacle
): { collided: boolean; pushX: number; pushY: number } {
  // Find nearest point on rectangle to circle center
  const nearestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));

  const dx = cx - nearestX;
  const dy = cy - nearestY;
  const distSq = dx * dx + dy * dy;

  if (distSq < r * r) {
    const dist = Math.sqrt(distSq);
    if (dist === 0) {
      return { collided: true, pushX: r, pushY: 0 };
    }
    const overlap = r - dist;
    return {
      collided: true,
      pushX: (dx / dist) * overlap,
      pushY: (dy / dist) * overlap,
    };
  }

  return { collided: false, pushX: 0, pushY: 0 };
}

// Check circle-circle collision
export function circleCircleCollision(
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return dx * dx + dy * dy <= (r1 + r2) * (r1 + r2);
}
