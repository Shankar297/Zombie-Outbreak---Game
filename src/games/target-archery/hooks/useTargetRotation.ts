import { useRef, useEffect } from 'react';
import { useTargetArcheryStore } from '../store/gameStore';
import { getDifficultyConfig, calculateTargetRotation } from '../utils/physics';

export function useTargetRotation() {
  const gameState = useTargetArcheryStore((s) => s.gameState);
  const hits = useTargetArcheryStore((s) => s.hits);
  const setTargetRotation = useTargetArcheryStore((s) => s.setTargetRotation);

  const angleRef = useRef<number>(0);
  const directionRef = useRef<1 | -1>(1);
  const lastChangeTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    let animId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const diff = getDifficultyConfig(hits);

      // Randomly change direction/speed every 2.5 to 4 seconds
      if (Date.now() - lastChangeTimeRef.current > 3000) {
        if (Math.random() < diff.directionChangeChance) {
          directionRef.current = directionRef.current === 1 ? -1 : 1;
        }
        lastChangeTimeRef.current = Date.now();
      }

      const newAngle = calculateTargetRotation(
        angleRef.current,
        diff.speed,
        directionRef.current,
        dt
      );

      angleRef.current = newAngle;
      setTargetRotation(newAngle, diff.speed, directionRef.current);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [gameState, hits, setTargetRotation]);

  return { targetAngle: angleRef.current };
}
