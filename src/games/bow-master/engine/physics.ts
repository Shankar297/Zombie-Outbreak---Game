// Physics Constants
export const GRAVITY = 900; // pixels per second squared
export const DRAG_FACTOR = 5; // how much drag translates to launch velocity

export interface Vector2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Circle {
  x: number;
  y: number;
  radius: number;
}

/**
 * Checks collision between a point (e.g., arrow tip) and a circle (e.g., target center).
 */
export function pointInCircle(p: Vector2, c: Circle): boolean {
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return dx * dx + dy * dy <= c.radius * c.radius;
}

/**
 * Checks collision between a point and an oriented rectangle.
 * Useful for target boards. For now, simple AABB.
 */
export function pointInRect(p: Vector2, r: Rect): boolean {
  return p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height;
}

/**
 * Calculates velocity based on drag displacement.
 */
export function calculateLaunchVelocity(dragVector: Vector2): Vector2 {
  return {
    x: -dragVector.x * DRAG_FACTOR,
    y: -dragVector.y * DRAG_FACTOR,
  };
}

/**
 * Updates position and velocity given delta time (dt in seconds)
 */
export function updatePhysics(pos: Vector2, vel: Vector2, dt: number): { pos: Vector2; vel: Vector2 } {
  const newVel = {
    x: vel.x,
    y: vel.y + GRAVITY * dt,
  };
  
  const newPos = {
    x: pos.x + vel.x * dt,
    y: pos.y + vel.y * dt,
  };
  
  return { pos: newPos, vel: newVel };
}
