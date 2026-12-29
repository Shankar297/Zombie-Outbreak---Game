import { useEffect, useRef } from 'react';
import { useTargetArcheryStore } from '../store/gameStore';
import { useCollision } from './useCollision';

export function useGame(
  targetCenterX: number,
  targetCenterY: number,
  targetRadius: number,
  containerWidth: number,
  containerHeight: number
) {
  const { evaluateCollision } = useCollision();

  // Use refs for parameters & functions to prevent useEffect re-triggering & animation cancellation!
  const paramsRef = useRef({
    targetCenterX,
    targetCenterY,
    targetRadius,
    containerWidth,
    containerHeight,
  });

  useEffect(() => {
    paramsRef.current = {
      targetCenterX,
      targetCenterY,
      targetRadius,
      containerWidth,
      containerHeight,
    };
  }, [targetCenterX, targetCenterY, targetRadius, containerWidth, containerHeight]);

  const evaluateCollisionRef = useRef(evaluateCollision);
  useEffect(() => {
    evaluateCollisionRef.current = evaluateCollision;
  });

  const lastFrameTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    let animId: number;

    const gameLoop = (now: number) => {
      animId = requestAnimationFrame(gameLoop);
      const dt = Math.min((now - lastFrameTimeRef.current) / 1000, 0.05);
      lastFrameTimeRef.current = now;

      const store = useTargetArcheryStore.getState();

      // 1. Continuously update moving horizontal obstacle lines & DOER bow swinging angle
      store.updateObstacles(dt);
      store.updateDoerBowAngle(dt);

      if (store.gameState !== 'PLAYING') return;

      // 2. Update particles & floating indicators
      store.updateParticles();
      store.updateFloatingIndicators(dt);

      // 3. Update active flying arrow physics
      const currentActive = store.activeArrow;
      if (currentActive && currentActive.isFlying && !currentActive.isShattered) {
        const prevX = currentActive.x;
        const prevY = currentActive.y;

        // Move arrow forward along velocity vector
        store.updateArrowPosition(currentActive.vx, currentActive.vy);
        const newX = prevX + currentActive.vx;
        const newY = prevY + currentActive.vy;

        // Evaluate collision with moving lines or target disc
        const p = paramsRef.current;
        evaluateCollisionRef.current(
          prevX,
          prevY,
          newX,
          newY,
          p.targetCenterX,
          p.targetCenterY,
          p.targetRadius,
          p.containerWidth,
          p.containerHeight
        );
      }
    };

    animId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []); // Mounts ONCE! Never gets cancelled by React re-renders!

  return {};
}
