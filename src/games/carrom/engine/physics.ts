export interface Vector2 {
  x: number;
  y: number;
}

export interface Circle {
  x: number;
  y: number;
  radius: number;
  mass: number;
}

export interface Piece extends Circle {
  id: string;
  type: 'striker' | 'white' | 'black' | 'queen';
  vel: Vector2;
  active: boolean; // if false, it's pocketed
}

export interface CollisionEvent {
  type: 'piece' | 'wall';
  x: number;
  y: number;
  velocity: number;
  p1Type?: string;
  p2Type?: string;
}

export const BOARD_FRICTION = 150; // pixels per second squared deceleration
export const ELASTICITY = 0.9; // energy retained in collision
export const WALL_RESTITUTION = 0.8; // energy retained bouncing off walls

/**
 * Normalizes a vector.
 */
export function normalize(v: Vector2): Vector2 {
  const mag = Math.sqrt(v.x * v.x + v.y * v.y);
  if (mag === 0) return { x: 0, y: 0 };
  return { x: v.x / mag, y: v.y / mag };
}

/**
 * Distance between two points.
 */
export function distance(a: Vector2, b: Vector2): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Dot product of two vectors.
 */
export function dotProduct(a: Vector2, b: Vector2): number {
  return a.x * b.x + a.y * b.y;
}

/**
 * Resolves perfectly elastic collisions between two circles.
 */
export function resolveCollision(p1: Piece, p2: Piece): CollisionEvent | null {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // No collision or overlapping center
  if (dist === 0 || dist > p1.radius + p2.radius) return null;

  // Normal vector
  const nx = dx / dist;
  const ny = dy / dist;

  // Relative velocity
  const dvx = p1.vel.x - p2.vel.x;
  const dvy = p1.vel.y - p2.vel.y;

  // Velocity along normal
  const velAlongNormal = dvx * nx + dvy * ny;

  // Don't resolve if velocities are separating or virtually stationary
  if (velAlongNormal <= 0.1) return null;

  // Restitution
  const e = ELASTICITY;

  // Impulse scalar
  let j = -(1 + e) * velAlongNormal;
  j /= (1 / p1.mass) + (1 / p2.mass);

  // Apply impulse
  const impulseX = j * nx;
  const impulseY = j * ny;

  p1.vel.x += impulseX / p1.mass;
  p1.vel.y += impulseY / p1.mass;
  
  p2.vel.x -= impulseX / p2.mass;
  p2.vel.y -= impulseY / p2.mass;

  // Positional correction to prevent sinking/sticking
  const percent = 0.8; // usually 0.2 to 0.8
  const slop = 0.01;
  const penetration = p1.radius + p2.radius - dist;
  if (penetration > slop) {
    const correctionMagnitude = (penetration / ((1 / p1.mass) + (1 / p2.mass))) * percent;
    const cx = correctionMagnitude * nx;
    const cy = correctionMagnitude * ny;
    
    p1.x -= cx / p1.mass;
    p1.y -= cy / p1.mass;
    p2.x += cx / p2.mass;
    p2.y += cy / p2.mass;
  }

  // Calculate contact point
  const contactX = (p1.x * p2.radius + p2.x * p1.radius) / (p1.radius + p2.radius);
  const contactY = (p1.y * p2.radius + p2.y * p1.radius) / (p1.radius + p2.radius);

  return {
    type: 'piece',
    x: contactX,
    y: contactY,
    velocity: velAlongNormal,
    p1Type: p1.type,
    p2Type: p2.type
  };
}

/**
 * Update positions and handle wall collisions, using substepping.
 */
export function updatePhysics(
  pieces: Piece[],
  dt: number,
  boardX: number,
  boardY: number,
  boardSize: number,
  subSteps: number = 8
): CollisionEvent[] {
  const collisions: CollisionEvent[] = [];
  const sDt = dt / subSteps;

  for (let step = 0; step < subSteps; step++) {
    // 1. Apply friction and move
    pieces.forEach(p => {
      if (!p.active) return;

      const speed = Math.sqrt(p.vel.x * p.vel.x + p.vel.y * p.vel.y);
      if (speed > 0) {
        const drop = BOARD_FRICTION * sDt;
        let newSpeed = speed - drop;
        if (newSpeed < 0) newSpeed = 0;
        
        const ratio = newSpeed / speed;
        p.vel.x *= ratio;
        p.vel.y *= ratio;
      }

      // Stop if very slow to prevent micro-jitter
      if (Math.abs(p.vel.x) < 5 && Math.abs(p.vel.y) < 5) {
        p.vel.x = 0;
        p.vel.y = 0;
      }

      p.x += p.vel.x * sDt;
      p.y += p.vel.y * sDt;
    });

    // 2. Resolve Piece vs Piece collisions
    for (let i = 0; i < pieces.length; i++) {
      for (let j = i + 1; j < pieces.length; j++) {
        if (pieces[i].active && pieces[j].active) {
          const col = resolveCollision(pieces[i], pieces[j]);
          if (col) {
            collisions.push(col);
          }
        }
      }
    }

    // 3. Resolve Wall collisions
    const margin = 20; // visual border inside boardSize
    const left = boardX + margin;
    const right = boardX + boardSize - margin;
    const top = boardY + margin;
    const bottom = boardY + boardSize - margin;

    pieces.forEach(p => {
      if (!p.active) return;
      
      let hitWall = false;
      let wallX = p.x;
      let wallY = p.y;
      let wallVel = 0;

      if (p.x - p.radius < left) {
        p.x = left + p.radius;
        wallVel = Math.abs(p.vel.x);
        p.vel.x = wallVel * WALL_RESTITUTION;
        hitWall = true;
        wallX = left;
      } else if (p.x + p.radius > right) {
        p.x = right - p.radius;
        wallVel = Math.abs(p.vel.x);
        p.vel.x = -wallVel * WALL_RESTITUTION;
        hitWall = true;
        wallX = right;
      }

      if (p.y - p.radius < top) {
        p.y = top + p.radius;
        wallVel = Math.abs(p.vel.y);
        p.vel.y = wallVel * WALL_RESTITUTION;
        hitWall = true;
        wallY = top;
      } else if (p.y + p.radius > bottom) {
        p.y = bottom - p.radius;
        wallVel = Math.abs(p.vel.y);
        p.vel.y = -wallVel * WALL_RESTITUTION;
        hitWall = true;
        wallY = bottom;
      }

      if (hitWall && wallVel > 12) {
        collisions.push({
          type: 'wall',
          x: wallX,
          y: wallY,
          velocity: wallVel,
          p1Type: p.type
        });
      }
    });
  }

  return collisions;
}

/**
 * Checks if a piece is in one of the 4 corner pockets.
 */
export function checkPockets(
  piece: Piece,
  boardX: number,
  boardY: number,
  boardSize: number,
  pocketRadius: number
): boolean {
  if (!piece.active) return false;

  const margin = 30; // center of pocket from board corner
  const pockets = [
    { x: boardX + margin, y: boardY + margin }, // Top Left
    { x: boardX + boardSize - margin, y: boardY + margin }, // Top Right
    { x: boardX + margin, y: boardY + boardSize - margin }, // Bottom Left
    { x: boardX + boardSize - margin, y: boardY + boardSize - margin } // Bottom Right
  ];

  for (const pocket of pockets) {
    if (distance(piece, pocket) < pocketRadius) {
      return true;
    }
  }
  return false;
}
