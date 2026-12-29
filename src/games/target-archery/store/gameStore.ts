import { create } from 'zustand';
import type { GameState, StuckArrow, ActiveArrow, ParticleItem, FloatingIndicatorItem, ObstacleLineRow } from '../types';
import { LOCAL_STORAGE_KEY_HIGH_SCORE, LOCAL_STORAGE_KEY_BEST_COMBO, BASE_SCORE_HIT, BASE_SCORE_BULLSEYE } from '../constants';
import { archerySound } from '../utils/sound';
import { getObstacleRowsConfig } from '../utils/physics';

interface TargetArcheryStoreState {
  gameState: GameState;
  score: number;
  highScore: number;
  combo: number;
  maxCombo: number;
  bullseyes: number;
  shots: number;
  hits: number;
  maxShots: number; // Exactly 5 shots per round
  shotsRemaining: number; // Remaining shots out of 5
  accuracy: number;
  difficulty: number;
  rotationSpeed: number; // rad/s
  rotationDirection: 1 | -1;
  targetAngle: number;
  isMuted: boolean;
  
  stuckArrows: StuckArrow[];
  activeArrow: ActiveArrow | null;
  particles: ParticleItem[];
  floatingIndicators: FloatingIndicatorItem[];
  obstacleRows: ObstacleLineRow[];

  // Bow Swinging Aim Angle
  bowAngle: number; // Swing angle in radians (-0.75 to +0.75)
  bowDirection: 1 | -1;

  // Actions
  initStore: () => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  toggleMute: () => void;
  shootArrow: (startX: number, startY: number, angleRad: number) => void;
  updateArrowPosition: (vx: number, vy: number) => void;
  recordSuccessfulHit: (impactAngle: number, distanceFromCenter: number, isBullseye: boolean, impactX: number, impactY: number) => void;
  recordMiss: (hitX?: number, hitY?: number) => void;
  setTargetRotation: (angle: number, speed: number, direction: 1 | -1) => void;
  updateParticles: () => void;
  updateFloatingIndicators: (dt: number) => void;
  updateObstacles: (dt: number) => void;
  updateDoerBowAngle: (dt: number) => void;
  resetGame: () => void;
}

const getStoredHighScore = (): number => {
  try {
    const val = localStorage.getItem(LOCAL_STORAGE_KEY_HIGH_SCORE);
    return val ? parseInt(val, 10) : 0;
  } catch {
    return 0;
  }
};

const getStoredBestCombo = (): number => {
  try {
    const val = localStorage.getItem(LOCAL_STORAGE_KEY_BEST_COMBO);
    return val ? parseInt(val, 10) : 0;
  } catch {
    return 0;
  }
};

export const useTargetArcheryStore = create<TargetArcheryStoreState>((set, get) => ({
  gameState: 'PLAYING',
  score: 0,
  highScore: getStoredHighScore(),
  combo: 1,
  maxCombo: getStoredBestCombo(),
  bullseyes: 0,
  shots: 0,
  hits: 0,
  maxShots: 5,
  shotsRemaining: 5,
  accuracy: 100,
  difficulty: 1,
  rotationSpeed: 1.8,
  rotationDirection: 1,
  targetAngle: 0,
  isMuted: false,

  stuckArrows: [],
  activeArrow: null,
  particles: [],
  floatingIndicators: [],
  obstacleRows: getObstacleRowsConfig(0),

  bowAngle: 0,
  bowDirection: 1,

  initStore: () => {
    set({
      highScore: getStoredHighScore(),
      maxCombo: getStoredBestCombo(),
      obstacleRows: getObstacleRowsConfig(0),
      maxShots: 5,
      shotsRemaining: 5,
    });
  },

  startGame: () => {
    archerySound.playButtonClick();
    set({
      gameState: 'PLAYING',
      score: 0,
      combo: 1,
      bullseyes: 0,
      shots: 0,
      hits: 0,
      maxShots: 5,
      shotsRemaining: 5,
      accuracy: 100,
      difficulty: 1,
      rotationSpeed: 1.8,
      rotationDirection: 1,
      targetAngle: 0,
      stuckArrows: [],
      activeArrow: null,
      particles: [],
      floatingIndicators: [],
      obstacleRows: getObstacleRowsConfig(0),
    });
  },

  pauseGame: () => {
    archerySound.playButtonClick();
    set({ gameState: 'PAUSED' });
  },

  resumeGame: () => {
    archerySound.playButtonClick();
    set({ gameState: 'PLAYING' });
  },

  toggleMute: () => {
    const newMuted = !get().isMuted;
    archerySound.setMuted(newMuted);
    set({ isMuted: newMuted });
  },

  shootArrow: (startX: number, startY: number, angleRad: number) => {
    const { activeArrow, gameState, shotsRemaining } = get();
    if (gameState !== 'PLAYING' || (activeArrow && activeArrow.isFlying) || shotsRemaining <= 0) return;

    archerySound.playShoot();

    // Arrow velocity vector based on angleRad (-PI/2 is straight up)
    const arrowSpeed = 18;
    const vx = Math.sin(angleRad) * arrowSpeed;
    const vy = -Math.cos(angleRad) * arrowSpeed;

    set((state) => ({
      shots: state.shots + 1,
      shotsRemaining: Math.max(0, state.shotsRemaining - 1),
      activeArrow: {
        id: `arrow_${Date.now()}`,
        x: startX,
        y: startY,
        vx,
        vy,
        angle: angleRad,
        isFlying: true,
        isShattered: false,
        color: '#ef4444', // Big vibrant red glowing arrow
      },
    }));
  },

  updateArrowPosition: (vx: number, vy: number) => {
    const { activeArrow } = get();
    if (!activeArrow || !activeArrow.isFlying || activeArrow.isShattered) return;

    set({
      activeArrow: {
        ...activeArrow,
        x: activeArrow.x + vx,
        y: activeArrow.y + vy,
      },
    });
  },

  setTargetRotation: (angle, speed, direction) => {
    set({
      targetAngle: angle,
      rotationSpeed: speed,
      rotationDirection: direction,
    });
  },

  recordSuccessfulHit: (impactAngle, distanceFromCenter, isBullseye, impactX, impactY) => {
    const state = get();
    const newHits = state.hits + 1;
    const newCombo = state.combo + 1;
    const newMaxCombo = Math.max(state.maxCombo, newCombo);
    const newBullseyes = isBullseye ? state.bullseyes + 1 : state.bullseyes;
    const newAccuracy = Math.round((newHits / Math.max(1, state.shots)) * 100);

    const basePoints = isBullseye ? BASE_SCORE_BULLSEYE : BASE_SCORE_HIT;
    const earnedScore = basePoints * state.combo;
    const newScore = state.score + earnedScore;
    const newHighScore = Math.max(state.highScore, newScore);

    // Save High Score & Max Combo locally
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_HIGH_SCORE, newHighScore.toString());
      localStorage.setItem(LOCAL_STORAGE_KEY_BEST_COMBO, newMaxCombo.toString());
    } catch {
      // Storage fallback
    }

    if (isBullseye) {
      archerySound.playBullseye();
    } else {
      archerySound.playWoodHit();
    }

    // New Stuck Arrow entry
    const newStuckArrow: StuckArrow = {
      id: `stuck_${Date.now()}`,
      angle: impactAngle,
      radius: distanceFromCenter,
      isBullseye,
    };

    // Spawn fg.png floating indicator at impactX, impactY
    const indicatorText = isBullseye ? `+${earnedScore} BULLSEYE!` : `+${earnedScore} (${state.combo}x)`;
    const newIndicator: FloatingIndicatorItem = {
      id: `fg_${Date.now()}`,
      x: impactX,
      y: impactY,
      text: indicatorText,
      isBullseye,
      opacity: 1,
      scale: 0.8,
      offsetY: 0,
      life: 0,
    };

    // Spawn Particles
    const newParticles: ParticleItem[] = [];
    const particleCount = isBullseye ? 24 : 12;
    for (let i = 0; i < particleCount; i++) {
      const pAngle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      newParticles.push({
        id: `p_${Date.now()}_${i}`,
        x: impactX,
        y: impactY,
        vx: Math.cos(pAngle) * speed,
        vy: Math.sin(pAngle) * speed,
        size: Math.random() * 6 + 3,
        color: isBullseye ? '#facc15' : '#ef4444',
        life: 1.0,
        decay: Math.random() * 0.03 + 0.02,
      });
    }

    // Update difficulty obstacle rows based on new hit count
    const updatedObstacles = getObstacleRowsConfig(newHits);

    set({
      score: newScore,
      highScore: newHighScore,
      combo: newCombo,
      maxCombo: newMaxCombo,
      bullseyes: newBullseyes,
      hits: newHits,
      accuracy: newAccuracy,
      stuckArrows: [...state.stuckArrows, newStuckArrow],
      activeArrow: null, // Reset active arrow for next shot
      particles: [...state.particles, ...newParticles],
      floatingIndicators: [...state.floatingIndicators, newIndicator],
      obstacleRows: updatedObstacles,
    });

    // Check if 5 shots round completed!
    if (state.shots >= 5) {
      setTimeout(() => {
        archerySound.playBullseye();
        set({
          gameState: 'GAMEOVER',
        });
      }, 700);
    }
  },

  recordMiss: (hitX?: number, hitY?: number) => {
    archerySound.playWoodHit();
    const state = get();
    const active = state.activeArrow;
    const newAccuracy = Math.round((state.hits / Math.max(1, state.shots)) * 100);

    const shatterX = hitX ?? active?.x ?? 0;
    const shatterY = hitY ?? active?.y ?? 0;

    // Spawn red spark explosion particles at hit position
    const missParticles: ParticleItem[] = [];
    for (let i = 0; i < 20; i++) {
      const pAngle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 3;
      missParticles.push({
        id: `mp_${Date.now()}_${i}`,
        x: shatterX,
        y: shatterY,
        vx: Math.cos(pAngle) * speed,
        vy: Math.sin(pAngle) * speed,
        size: Math.random() * 6 + 3,
        color: '#ef4444',
        life: 1.0,
        decay: 0.03,
      });
    }

    // Mark active arrow as shattered so player sees the arrow break on the line!
    set({
      combo: 1,
      accuracy: newAccuracy,
      activeArrow: active
        ? {
            ...active,
            isFlying: false,
            isShattered: true,
            shatterX,
            shatterY,
          }
        : null,
      particles: [...state.particles, ...missParticles],
    });

    // Clear shattered arrow after 600ms, and if 5 shots completed show Game Over result modal!
    setTimeout(() => {
      if (state.shots >= 5) {
        archerySound.playGameOver();
        set({
          activeArrow: null,
          gameState: 'GAMEOVER',
        });
      } else {
        set({ activeArrow: null });
      }
    }, 600);
  },

  updateParticles: () => {
    const { particles } = get();
    if (particles.length === 0) return;

    const updated = particles
      .map((p) => ({
        ...p,
        x: p.x + p.vx,
        y: p.y + p.vy,
        life: p.life - p.decay,
      }))
      .filter((p) => p.life > 0);

    set({ particles: updated });
  },

  updateFloatingIndicators: (dt: number) => {
    const { floatingIndicators } = get();
    if (floatingIndicators.length === 0) return;

    const updated = floatingIndicators
      .map((ind) => {
        const newLife = ind.life + dt * 1.25; // 800ms lifecycle
        let scale = 0.8;
        if (newLife < 0.3) {
          scale = 0.8 + (newLife / 0.3) * 0.3; // 0.8 -> 1.1
        } else {
          scale = 1.1 - ((newLife - 0.3) / 0.7) * 0.1; // 1.1 -> 1.0
        }
        const opacity = Math.max(0, 1 - Math.pow(newLife, 2));
        const offsetY = newLife * 50; // Float upward 50px

        return {
          ...ind,
          life: newLife,
          scale,
          opacity,
          offsetY,
        };
      })
      .filter((ind) => ind.life < 1.0);

    set({ floatingIndicators: updated });
  },

  updateObstacles: (dt: number) => {
    const { obstacleRows } = get();
    if (obstacleRows.length === 0) return;

    const updated = obstacleRows.map((row) => {
      let newOffset = row.offset + row.direction * row.speed * dt;
      let newDirection = row.direction;

      if (newOffset >= row.maxOffset) {
        newOffset = row.maxOffset;
        newDirection = -1;
      } else if (newOffset <= row.minOffset) {
        newOffset = row.minOffset;
        newDirection = 1;
      }

      return {
        ...row,
        offset: newOffset,
        direction: newDirection,
      };
    });

    set({ obstacleRows: updated });
  },

  updateDoerBowAngle: (dt: number) => {
    const { bowAngle, bowDirection } = get();
    const speed = 1.8; // Rad/s swing speed
    const maxAngle = 0.75; // ~43 degrees

    let newAngle = bowAngle + bowDirection * speed * dt;
    let newDirection = bowDirection;

    if (newAngle >= maxAngle) {
      newAngle = maxAngle;
      newDirection = -1;
    } else if (newAngle <= -maxAngle) {
      newAngle = -maxAngle;
      newDirection = 1;
    }

    set({
      bowAngle: newAngle,
      bowDirection: newDirection,
    });
  },

  resetGame: () => {
    get().startGame();
  },
}));
