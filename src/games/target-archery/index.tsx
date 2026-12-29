import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTargetArcheryStore } from './store/gameStore';
import { useTargetRotation } from './hooks/useTargetRotation';
import { useGame } from './hooks/useGame';
import { Background } from './components/Background';
import { ScoreBoard } from './components/ScoreBoard';
import { Target } from './components/Target';
import { Arrow } from './components/Arrow';
import { DualBows } from './components/DualBows';
import { Particle } from './components/Particle';
import { FloatingIndicator } from './components/FloatingIndicator';
import { ObstacleLines } from './components/ObstacleLines';
import { GameOver } from './components/GameOver';
import { TARGET_RADIUS } from './constants';

export const TargetArcheryGame: React.FC = () => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

  const gameState = useTargetArcheryStore((s) => s.gameState);
  const startGame = useTargetArcheryStore((s) => s.startGame);
  const shootArrow = useTargetArcheryStore((s) => s.shootArrow);
  const bowAngle = useTargetArcheryStore((s) => s.bowAngle);

  const targetAngle = useTargetArcheryStore((s) => s.targetAngle);
  const stuckArrows = useTargetArcheryStore((s) => s.stuckArrows);
  const activeArrow = useTargetArcheryStore((s) => s.activeArrow);
  const obstacleRows = useTargetArcheryStore((s) => s.obstacleRows);
  const particles = useTargetArcheryStore((s) => s.particles);
  const floatingIndicators = useTargetArcheryStore((s) => s.floatingIndicators);
  const initStore = useTargetArcheryStore((s) => s.initStore);

  // Layout Center Coordinates
  const targetCenterX = dimensions.width / 2;
  const targetCenterY = Math.min(190, dimensions.height * 0.22);
  const bowY = dimensions.height - 120;

  // Initialize Store High Scores & Audio
  useEffect(() => {
    initStore();
  }, [initStore]);

  // Window Resize Listener
  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Hook for smooth target rotation
  useTargetRotation();

  // Master 60 FPS Game Loop hook with Container Dimensions
  useGame(
    targetCenterX,
    targetCenterY,
    TARGET_RADIUS,
    dimensions.width,
    dimensions.height
  );

  // Handle Tap anywhere on screen to Shoot Arrow
  const handleContainerTap = () => {
    if (gameState === 'READY') {
      startGame();
    }
    shootArrow(targetCenterX, bowY, bowAngle);
  };

  const handleShootFromBow = (startX: number, startY: number, angleRad: number) => {
    if (gameState === 'READY') {
      startGame();
    }
    shootArrow(startX, startY, angleRad);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handleContainerTap}
      className="w-screen h-screen overflow-hidden bg-slate-950 relative font-comic select-none cursor-pointer touch-none"
    >
      {/* Pitch Dark Ambient Background */}
      <Background />

      {/* Top ScoreBar & Controls */}
      <ScoreBoard onBack={() => navigate('/games')} />

      {/* Moving Horizontal Silver Line Obstacles matching Screenshots 1-5 */}
      <ObstacleLines
        obstacleRows={obstacleRows}
        containerWidth={dimensions.width}
        containerHeight={dimensions.height}
      />

      {/* Center Target with SUCCESS Floating Halo matching Screenshots 1-5 */}
      <Target
        x={targetCenterX}
        y={targetCenterY}
        targetAngle={targetAngle}
        stuckArrows={stuckArrows}
        isHitFlash={!!activeArrow && !activeArrow.isFlying}
      />

      {/* Active Flying Arrow with Neon Vector Trail or Shatter Animation */}
      {activeArrow && (
        <Arrow
          x={activeArrow.isShattered ? (activeArrow.shatterX ?? activeArrow.x) : activeArrow.x}
          y={activeArrow.isShattered ? (activeArrow.shatterY ?? activeArrow.y) : activeArrow.y}
          angle={activeArrow.angle}
          isFlying={activeArrow.isFlying}
          isShattered={activeArrow.isShattered}
          color={activeArrow.color}
        />
      )}

      {/* Center Archer Bow Position with "Try Your Luck" Badge */}
      <DualBows
        centerX={targetCenterX}
        y={bowY}
        bowAngle={bowAngle}
        onShootFromBow={handleShootFromBow}
      />

      {/* Particles Burst Layer */}
      {particles.map((p) => (
        <Particle key={p.id} particle={p} />
      ))}

      {/* Floating Score Indicators (fg.png) */}
      {floatingIndicators.map((ind) => (
        <FloatingIndicator key={ind.id} indicator={ind} />
      ))}

      {/* GAME OVER SCREEN MODAL */}
      {gameState === 'GAMEOVER' && (
        <GameOver onBack={() => navigate('/games')} />
      )}
    </div>
  );
};

export default TargetArcheryGame;
