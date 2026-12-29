import * as THREE from 'three';

export interface ArrowFlightPoint {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: THREE.Euler;
  time: number;
}

export interface HitResult {
  hitTarget: boolean;
  score: number;
  hitPosition: THREE.Vector3; // world space
  localHitPos: { x: number; y: number }; // relative to target face
  distanceFromCenter: number;
  isBullseye: boolean;
  ringColor: string;
}

export const TARGET_RADIUS = 0.65; // meters (65cm disc radius)

export function calculateScoreFromRadius(distance: number): { score: number; color: string; isBullseye: boolean } {
  const ringWidth = TARGET_RADIUS / 10;

  if (distance <= ringWidth * 0.7) {
    return { score: 10, color: '#facc15', isBullseye: true };
  } else if (distance <= ringWidth) {
    return { score: 10, color: '#facc15', isBullseye: false };
  } else if (distance <= ringWidth * 2) {
    return { score: 9, color: '#facc15', isBullseye: false };
  } else if (distance <= ringWidth * 3) {
    return { score: 8, color: '#ef4444', isBullseye: false };
  } else if (distance <= ringWidth * 4) {
    return { score: 7, color: '#ef4444', isBullseye: false };
  } else if (distance <= ringWidth * 5) {
    return { score: 6, color: '#3b82f6', isBullseye: false };
  } else if (distance <= ringWidth * 6) {
    return { score: 5, color: '#3b82f6', isBullseye: false };
  } else if (distance <= ringWidth * 7) {
    return { score: 4, color: '#18181b', isBullseye: false };
  } else if (distance <= ringWidth * 8) {
    return { score: 3, color: '#18181b', isBullseye: false };
  } else if (distance <= ringWidth * 9) {
    return { score: 2, color: '#f4f4f5', isBullseye: false };
  } else if (distance <= TARGET_RADIUS) {
    return { score: 1, color: '#f4f4f5', isBullseye: false };
  }

  return { score: 0, color: '#71717a', isBullseye: false };
}

export function simulateArrowTrajectory(
  startPos: THREE.Vector3,
  aimDirection: THREE.Vector3,
  launchSpeed: number, // m/s (e.g. 50 m/s)
  windSpeed: number, // m/s
  windAngleRad: number, // angle in radians
  targetCenter: THREE.Vector3,
  targetRadius: number = TARGET_RADIUS,
  maxTime: number = 3.0,
  timeStep: number = 0.016
): { trajectory: ArrowFlightPoint[]; hitResult: HitResult } {
  const trajectory: ArrowFlightPoint[] = [];
  let pos = startPos.clone();
  let vel = aimDirection.clone().multiplyScalar(launchSpeed);

  const gravity = new THREE.Vector3(0, -9.81, 0);
  
  // Wind direction vector in XZ plane
  const windDir = new THREE.Vector3(
    Math.cos(windAngleRad) * windSpeed,
    0,
    Math.sin(windAngleRad) * windSpeed
  );

  let hitResult: HitResult | null = null;
  let time = 0;

  for (; time < maxTime; time += timeStep) {
    // Current rotation looking along velocity vector
    const rotation = new THREE.Euler().setFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, -1),
        vel.clone().normalize()
      )
    );

    trajectory.push({
      position: pos.clone(),
      velocity: vel.clone(),
      rotation,
      time,
    });

    // Check collision with target plane Z = targetCenter.z
    const nextPos = pos.clone().add(vel.clone().multiplyScalar(timeStep));

    // Plane intersection check
    if (pos.z > targetCenter.z && nextPos.z <= targetCenter.z) {
      // Interpolate exact hit point at target Z
      const alpha = (targetCenter.z - pos.z) / (nextPos.z - pos.z);
      const exactHitPos = pos.clone().lerp(nextPos, alpha);

      // Distance in target plane (X, Y) relative to target center
      const dx = exactHitPos.x - targetCenter.x;
      const dy = exactHitPos.y - targetCenter.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      const scoreData = calculateScoreFromRadius(distance);
      const hitTarget = distance <= targetRadius;

      hitResult = {
        hitTarget,
        score: scoreData.score,
        hitPosition: exactHitPos,
        localHitPos: { x: dx, y: dy },
        distanceFromCenter: distance,
        isBullseye: scoreData.isBullseye,
        ringColor: scoreData.color,
      };

      trajectory.push({
        position: exactHitPos.clone(),
        velocity: vel.clone(),
        rotation,
        time: time + alpha * timeStep,
      });

      break;
    }

    // Ground check Y <= 0
    if (nextPos.y <= 0.1) {
      const alpha = (0.1 - pos.y) / (nextPos.y - pos.y);
      const exactHitPos = pos.clone().lerp(nextPos, alpha);
      hitResult = {
        hitTarget: false,
        score: 0,
        hitPosition: exactHitPos,
        localHitPos: { x: 0, y: 0 },
        distanceFromCenter: 99,
        isBullseye: false,
        ringColor: '#71717a',
      };
      break;
    }

    // Update physics with drag & wind
    // Drag force F = -0.5 * Cd * rho * A * v_relative^2
    const relativeVel = vel.clone().sub(windDir);
    const speed = relativeVel.length();
    const dragMag = 0.0008 * speed * speed; // simplified drag
    const dragForce = relativeVel.clone().normalize().multiplyScalar(-dragMag);

    const accel = gravity.clone().add(dragForce).add(windDir.clone().multiplyScalar(0.08));

    vel.add(accel.multiplyScalar(timeStep));
    pos = nextPos;
  }

  if (!hitResult) {
    hitResult = {
      hitTarget: false,
      score: 0,
      hitPosition: pos.clone(),
      localHitPos: { x: 0, y: 0 },
      distanceFromCenter: 99,
      isBullseye: false,
      ringColor: '#71717a',
    };
  }

  return { trajectory, hitResult };
}
