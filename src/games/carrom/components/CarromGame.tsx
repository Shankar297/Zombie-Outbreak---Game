import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Users, Trophy, RefreshCw, Check, SkipForward } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCarromStore } from '../store/useCarromStore';
import { updatePhysics, checkPockets, distance } from '../engine/physics';
import type { Piece, Vector2 } from '../engine/physics';
import { CarromAudio } from '../utils/carromAudio';
import { useSubscriptionStore } from '../../../store/useSubscriptionStore';
import { UnlockModal } from '../../../components/UnlockModal';

const STRIKER_RADIUS = 20;
const COIN_RADIUS = 15;
const STRIKER_MASS = 3;
const COIN_MASS = 1;

const getPocketCenter = (piece: { x: number; y: number }, bx: number, by: number, bSize: number) => {
  const margin = 30;
  const pockets = [
    { x: bx + margin, y: by + margin }, // Top Left
    { x: bx + bSize - margin, y: by + margin }, // Top Right
    { x: bx + margin, y: by + bSize - margin }, // Bottom Left
    { x: bx + bSize - margin, y: by + bSize - margin } // Bottom Right
  ];
  let minD = Infinity;
  let nearest = pockets[0];
  for (const pocket of pockets) {
    const dx = piece.x - pocket.x;
    const dy = piece.y - pocket.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < minD) {
      minD = d;
      nearest = pocket;
    }
  }
  return nearest;
};

export default function CarromGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  const { isPremium } = useSubscriptionStore();
  
  const { 
    playerCount, playerNames, currentPlayerIndex, scores, gameState,
    startGame, nextTurn, addScore, setGameOver, resetGame, addPlayTime
  } = useCarromStore();

  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [boardSize, setBoardSize] = useState(0);
  const [boardOffset, setBoardOffset] = useState({ x: 0, y: 0 });
  const [setupStep, setSetupStep] = useState<'count' | 'names'>('count');
  const [selectedCount, setSelectedCount] = useState(2);
  const [inputNames, setInputNames] = useState<string[]>(['', '', '', '']);

  // Preloaded premium assets
  const boardImage = useRef<HTMLImageElement | null>(null);
  const coinWhiteImage = useRef<HTMLImageElement | null>(null);
  const coinBlackImage = useRef<HTMLImageElement | null>(null);
  const coinQueenImage = useRef<HTMLImageElement | null>(null);
  const strikerImage = useRef<HTMLImageElement | null>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [gameOverSparkles, setGameOverSparkles] = useState<any[]>([]);

  useEffect(() => {
    if (gameState === 'gameover') {
      const arr = Array.from({ length: 60 }).map((_, i) => ({
        id: i,
        tx: `${(Math.random() - 0.5) * 360}px`,
        ty: `${(Math.random() - 0.5) * 360 - 50}px`,
        delay: `${Math.random() * 2.5}s`,
        duration: `${1.2 + Math.random() * 1.8}s`,
        scale: 0.4 + Math.random() * 0.8,
        color: ['#f59e0b', '#3b82f6', '#ef4444', '#10b981', '#ec4899', '#8b5cf6'][Math.floor(Math.random() * 6)]
      }));
      setGameOverSparkles(arr);
    } else {
      setGameOverSparkles([]);
    }
  }, [gameState]);

  useEffect(() => {
    let loadedCount = 0;
    const totalImages = 5;
    const onImageLoad = () => {
      loadedCount++;
      if (loadedCount === totalImages) {
        setImagesLoaded(true);
      }
    };

    const board = new Image();
    board.src = '/sprites/carrom/board.png';
    board.onload = onImageLoad;
    boardImage.current = board;

    const cw = new Image();
    cw.src = '/sprites/carrom/coin_white.png';
    cw.onload = onImageLoad;
    coinWhiteImage.current = cw;

    const cb = new Image();
    cb.src = '/sprites/carrom/coin_black.png';
    cb.onload = onImageLoad;
    coinBlackImage.current = cb;

    const cq = new Image();
    cq.src = '/sprites/carrom/coin_queen.png';
    cq.onload = onImageLoad;
    coinQueenImage.current = cq;

    const str = new Image();
    str.src = '/sprites/carrom/striker.png';
    str.onload = onImageLoad;
    strikerImage.current = str;
  }, []);

  // Physics state
  const pieces = useRef<Piece[]>([]);
  const isMoving = useRef(false);
  const turnScored = useRef(false);
  const strikerPocketed = useRef(false);
  const pocketingPieces = useRef<any[]>([]);
  const particles = useRef<any[]>([]);
  
  // Interaction state
  const dragStart = useRef<Vector2 | null>(null);
  const currentDrag = useRef<Vector2 | null>(null);
  const isAiming = useRef(false);
  const isDirectStrikerDrag = useRef(false);
  const strikerBasePos = useRef<Vector2 | null>(null);

  // Loop refs
  const lastTime = useRef<number>(0);
  const animationRef = useRef<number>(0);
  const accumulatedTime = useRef(0);

  // Initialize Board bounds
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const dpr = window.devicePixelRatio || 1;
        canvasRef.current.width = window.innerWidth * dpr;
        canvasRef.current.height = window.innerHeight * dpr;
        
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.scale(dpr, dpr);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
        }
        
        const isMobile = window.innerWidth < 640;
        const isPortrait = window.innerHeight > window.innerWidth;
        const padding = isMobile ? 0.94 : 0.85;
        const size = Math.min(window.innerWidth, window.innerHeight) * padding;
        const ox = (window.innerWidth - size) / 2;
        
        // Push board down in portrait mode to make room for top HUD, center vertically in landscape
        const oy = (window.innerHeight - size) / 2 + (isPortrait ? (isMobile ? 35 : 45) : 0);
        
        setBoardSize(size);
        setBoardOffset({ x: ox, y: oy });
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getBaseline = (bSize: number, bOffX: number, bOffY: number, pIndex: number, pCount: number) => {
    let position = 'bottom';
    if (pCount === 2) {
      position = pIndex === 0 ? 'bottom' : 'top';
    } else {
      if (pIndex === 0) position = 'bottom';
      if (pIndex === 1) position = 'right';
      if (pIndex === 2) position = 'top';
      if (pIndex === 3) position = 'left';
    }

    const margin = 80; // distance from edge
    const limitMargin = 120; // don't let striker get too close to corner pockets
    
    if (position === 'bottom') {
       return { axis: 'x', lineVal: bOffY + bSize - margin, min: bOffX + limitMargin, max: bOffX + bSize - limitMargin, forwardDir: {x: 0, y: -1} };
    } else if (position === 'top') {
       return { axis: 'x', lineVal: bOffY + margin, min: bOffX + limitMargin, max: bOffX + bSize - limitMargin, forwardDir: {x: 0, y: 1} };
    } else if (position === 'left') {
       return { axis: 'y', lineVal: bOffX + margin, min: bOffY + limitMargin, max: bOffY + bSize - limitMargin, forwardDir: {x: 1, y: 0} };
    } else {
       return { axis: 'y', lineVal: bOffX + bSize - margin, min: bOffY + limitMargin, max: bOffY + bSize - limitMargin, forwardDir: {x: -1, y: 0} };
    }
  };

  const resetStriker = (bSize: number, bOffX: number, bOffY: number, pIndex: number, pCount: number) => {
    const striker = pieces.current.find(p => p.type === 'striker');
    if (!striker) return;
    
    striker.vel = { x: 0, y: 0 };
    striker.active = true;

    const baseline = getBaseline(bSize, bOffX, bOffY, pIndex, pCount);
    
    const bx = baseline.axis === 'x' ? bOffX + bSize / 2 : baseline.lineVal;
    const by = baseline.axis === 'y' ? bOffY + bSize / 2 : baseline.lineVal;
    
    strikerBasePos.current = { x: bx, y: by };
    striker.x = bx;
    striker.y = by;
  };



  const setupPieces = (bSize: number, bOffX: number, bOffY: number) => {
    const cx = bOffX + bSize / 2;
    const cy = bOffY + bSize / 2;
    
    const newPieces: Piece[] = [];
    
    // Queen
    newPieces.push({ id: 'queen', x: cx, y: cy, radius: COIN_RADIUS, mass: COIN_MASS, type: 'queen', vel: { x:0, y:0 }, active: true });
    
    // Inner Circle (6 pieces)
    const innerDist = COIN_RADIUS * 2 + 2;
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6;
      newPieces.push({
        id: `c1_${i}`,
        x: cx + Math.cos(angle) * innerDist,
        y: cy + Math.sin(angle) * innerDist,
        radius: COIN_RADIUS, mass: COIN_MASS,
        type: i % 2 === 0 ? 'white' : 'black',
        vel: { x:0, y:0 }, active: true
      });
    }

    // Outer Circle (12 pieces)
    const outerDist = COIN_RADIUS * 4 + 4;
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI * 2) / 12;
      // Just some alternating pattern
      let type: 'white'|'black' = 'white';
      if (i % 4 === 0) type = 'white';
      else if (i % 2 === 0) type = 'black';
      else type = i % 3 === 0 ? 'black' : 'white';

      newPieces.push({
        id: `c2_${i}`,
        x: cx + Math.cos(angle) * outerDist,
        y: cy + Math.sin(angle) * outerDist,
        radius: COIN_RADIUS, mass: COIN_MASS,
        type,
        vel: { x:0, y:0 }, active: true
      });
    }

    // Striker
    newPieces.push({
      id: 'striker',
      x: cx, y: cy, // will be reset immediately
      radius: STRIKER_RADIUS, mass: STRIKER_MASS,
      type: 'striker',
      vel: { x:0, y:0 }, active: true
    });

    pieces.current = newPieces;
    resetStriker(bSize, bOffX, bOffY, 0, playerCount);
  };

  useEffect(() => {
    if (gameState === 'playing' && boardSize > 0) {
      setupPieces(boardSize, boardOffset.x, boardOffset.y);
    }
  }, [gameState, boardSize]);

  // Main Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || boardSize === 0) return;

    const loop = (time: number) => {
      const dt = Math.min(0.04, (time - lastTime.current) / 1000);
      lastTime.current = time;

      if (gameState === 'playing' && !isPremium) {
        accumulatedTime.current += dt;
        if (accumulatedTime.current >= 1) {
          addPlayTime(accumulatedTime.current);
          accumulatedTime.current = 0;
        }
        
        if (useCarromStore.getState().playTime >= 300) {
          resetGame();
          setShowUnlockModal(true);
          return;
        }
      }

      if (gameState === 'playing') {
        // Physics step (substepped internally with 8 steps)
        const collisions = updatePhysics(pieces.current, dt, boardOffset.x, boardOffset.y, boardSize, 8);

        // Process collisions to play sounds & spawn particles
        collisions.forEach(col => {
          if (col.type === 'piece') {
            const isStriker = col.p1Type === 'striker' || col.p2Type === 'striker';
            const threshold = isStriker ? 20 : 60;

            if (col.velocity > threshold) {
              CarromAudio.playCollisionClick(col.velocity);
              
              // Spawn impact particles
              const count = 3 + Math.floor(Math.min(6, col.velocity / 150));
              const pColor = col.p1Type === 'striker' ? '#93c5fd' : (col.p1Type === 'queen' ? '#f87171' : '#f5deb3');
              for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = (0.2 + Math.random() * 0.8) * col.velocity * 0.12;
                particles.current.push({
                  x: col.x,
                  y: col.y,
                  vx: Math.cos(angle) * speed,
                  vy: Math.sin(angle) * speed,
                  radius: 1.5 + Math.random() * 2,
                  color: pColor,
                  life: 1.0,
                  decay: 2.0 + Math.random() * 2.0
                });
              }
            }
          } else if (col.type === 'wall') {
            if (col.velocity > 15) {
              CarromAudio.playWallThud(col.velocity);
              
              // Spawn wall impact particles
              const count = 2 + Math.floor(Math.min(4, col.velocity / 200));
              for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = (0.1 + Math.random() * 0.6) * col.velocity * 0.08;
                particles.current.push({
                  x: col.x,
                  y: col.y,
                  vx: Math.cos(angle) * speed,
                  vy: Math.sin(angle) * speed,
                  radius: 1 + Math.random() * 1.5,
                  color: '#d7ccc8',
                  life: 0.8,
                  decay: 2.5 + Math.random() * 2.5
                });
              }
            }
          }
        });

        let currentlyMoving = false;
        let activeCoins = 0;

        pieces.current.forEach(p => {
          if (!p.active) return;
          
          if (Math.abs(p.vel.x) > 0.1 || Math.abs(p.vel.y) > 0.1) {
            currentlyMoving = true;
          }

          if (p.type !== 'striker') {
            activeCoins++;
          }

          // Check pockets
          if (checkPockets(p, boardOffset.x, boardOffset.y, boardSize, 40)) {
            p.active = false;
            
            // Find nearest pocket center for sliding animation
            const pocketCenter = getPocketCenter(p, boardOffset.x, boardOffset.y, boardSize);
            pocketingPieces.current.push({
              id: p.id,
              type: p.type,
              startX: p.x,
              startY: p.y,
              pocketX: pocketCenter.x,
              pocketY: pocketCenter.y,
              progress: 0,
              radius: p.radius
            });

            CarromAudio.playPocketPlop();

            if (p.type === 'striker') {
               strikerPocketed.current = true;
               // Penalty
               addScore(currentPlayerIndex, -5);
            } else {
               let pts = 0;
               if (p.type === 'white') pts = 10;
               if (p.type === 'black') pts = 5;
               if (p.type === 'queen') pts = 50;
               addScore(currentPlayerIndex, pts);
               turnScored.current = true;
            }
          }
        });

        // Update pocketing animations
        pocketingPieces.current = pocketingPieces.current.map(kp => ({
          ...kp,
          progress: kp.progress + dt * 4.0
        })).filter(kp => kp.progress < 1);

        // Update particles
        particles.current = particles.current.map(part => ({
          ...part,
          x: part.x + part.vx * dt,
          y: part.y + part.vy * dt,
          life: part.life - part.decay * dt
        })).filter(part => part.life > 0);

        // Turn management
        if (isMoving.current && !currentlyMoving) {
          // Everything stopped moving
          isMoving.current = false;
          
          if (activeCoins === 0) {
             setGameOver();
          } else {
            if (!turnScored.current || strikerPocketed.current) {
              // Pass turn
              nextTurn();
            }
            // Reset for next shot
            turnScored.current = false;
            strikerPocketed.current = false;
            resetStriker(boardSize, boardOffset.x, boardOffset.y, useCarromStore.getState().currentPlayerIndex, playerCount);
          }
        }
      }

      // Draw
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      drawBoard(ctx);
      drawPieces(ctx);

      // Draw Aiming Guide and Power Indicator
      if (gameState === 'playing' && isAiming.current && strikerBasePos.current && currentDrag.current) {
        const pullX = currentDrag.current.x - strikerBasePos.current.x;
        const pullY = currentDrag.current.y - strikerBasePos.current.y;
        const pullDist = Math.sqrt(pullX * pullX + pullY * pullY);
        
        if (pullDist > 15) {
          const dx = -pullX / pullDist;
          const dy = -pullY / pullDist;
          const powerRatio = Math.min(1.0, pullDist / 120);
          const aimLength = 100 + powerRatio * 200;

          ctx.save();
          // Aim line shadow/glow
          ctx.shadowColor = '#3b82f6';
          ctx.shadowBlur = 4;

          ctx.strokeStyle = `rgba(59, 130, 246, ${0.45 + powerRatio * 0.45})`;
          ctx.lineWidth = 3.5;
          ctx.setLineDash([8, 6]);
          
          ctx.beginPath();
          ctx.moveTo(strikerBasePos.current.x, strikerBasePos.current.y);
          ctx.lineTo(
            strikerBasePos.current.x + dx * aimLength,
            strikerBasePos.current.y + dy * aimLength
          );
          ctx.stroke();

          // End dot
          ctx.beginPath();
          ctx.arc(strikerBasePos.current.x + dx * aimLength, strikerBasePos.current.y + dy * aimLength, 6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(59, 130, 246, ${0.6 + powerRatio * 0.4})`;
          ctx.fill();

          // Power circle around striker
          ctx.shadowBlur = 0; // turn off shadow for ring
          ctx.beginPath();
          ctx.arc(strikerBasePos.current.x, strikerBasePos.current.y, STRIKER_RADIUS + 12, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
          ctx.lineWidth = 4;
          ctx.stroke();

          // Color arc based on power
          ctx.beginPath();
          const startAngle = -Math.PI / 2;
          const endAngle = startAngle + (Math.PI * 2) * powerRatio;
          ctx.arc(strikerBasePos.current.x, strikerBasePos.current.y, STRIKER_RADIUS + 12, startAngle, endAngle);
          
          let arcColor = '#10b981'; // Green
          if (powerRatio > 0.75) arcColor = '#ef4444'; // Red
          else if (powerRatio > 0.4) arcColor = '#f59e0b'; // Orange

          ctx.strokeStyle = arcColor;
          ctx.lineWidth = 4.5;
          ctx.stroke();
          ctx.restore();
        }
      }

      animationRef.current = requestAnimationFrame(loop);
    };

    lastTime.current = performance.now();
    animationRef.current = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animationRef.current);
  }, [gameState, boardSize, boardOffset, currentPlayerIndex, playerCount, isPremium]);

  const drawBoard = (ctx: CanvasRenderingContext2D) => {
    const { x, y } = boardOffset;
    const s = boardSize;
    const cx = x + s / 2;
    const cy = y + s / 2;

    ctx.save();

    // Entire board soft drop shadow on background
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 15;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x, y, s, s);
    
    // Clear shadow state for drawing the board itself
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    if (imagesLoaded && boardImage.current) {
      ctx.drawImage(boardImage.current, x, y, s, s);
    } else {
      // 1. Main outer wood frame with gradient shadow and bevel
      const woodGradient = ctx.createLinearGradient(x, y, x + s, y + s);
      woodGradient.addColorStop(0, '#503014'); // light varnished mahogany
      woodGradient.addColorStop(0.5, '#3b1e08'); // deep dark walnut
      woodGradient.addColorStop(1, '#220f02'); // very dark corner
      ctx.fillStyle = woodGradient;
      ctx.fillRect(x, y, s, s);

      // Bevel highlights on outer frame
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 19, y + 19, s - 38, s - 38);

      // Subtle dark lines to simulate wood board joins in outer frame
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x + s, y + 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + s - 10); ctx.lineTo(x + s, y + s - 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + 10, y + s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + s - 10, y); ctx.lineTo(x + s - 10, y + s); ctx.stroke();

      // Gold decorative corner studs (screws)
      const studs = [
        { sx: x + 10, sy: y + 10 },
        { sx: x + s - 10, sy: y + 10 },
        { sx: x + 10, sy: y + s - 10 },
        { sx: x + s - 10, sy: y + s - 10 }
      ];
      studs.forEach(stud => {
        ctx.beginPath();
        ctx.arc(stud.sx, stud.sy, 4, 0, Math.PI * 2);
        const goldGrad = ctx.createRadialGradient(stud.sx - 1, stud.sy - 1, 0, stud.sx, stud.sy, 4);
        goldGrad.addColorStop(0, '#ffe082');
        goldGrad.addColorStop(1, '#ffb300');
        ctx.fillStyle = goldGrad;
        ctx.fill();
        ctx.strokeStyle = '#825b00';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      });

      // 2. Inner board playing surface (Sunken feeling with subtle radial light)
      const border = 20;
      const playingSize = s - border * 2;
      const bx = x + border;
      const by = y + border;

      const surfaceGrad = ctx.createRadialGradient(
        x + s / 2, y + s / 2, s * 0.1,
        x + s / 2, y + s / 2, s * 0.7
      );
      surfaceGrad.addColorStop(0, '#f9ebd2'); // light cream center
      surfaceGrad.addColorStop(0.6, '#f3deb3'); // wheat color
      surfaceGrad.addColorStop(1, '#dfc596'); // darker shaded edge
      ctx.fillStyle = surfaceGrad;
      ctx.fillRect(bx, by, playingSize, playingSize);

      // Draw faint concentric wood grain rings to look like real polished plywood
      ctx.save();
      ctx.strokeStyle = 'rgba(139, 69, 19, 0.035)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.15, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.28, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.42, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Drop shadow inside the wood borders to look "sunken"
      const shadowGrads = [
        { gx: bx, gy: by, gw: playingSize, gh: 12, x0: 0, y0: 0, x1: 0, y1: 1 }, // top shadow
        { gx: bx, gy: by + playingSize - 12, gw: playingSize, gh: 12, x0: 0, y0: 1, x1: 0, y1: 0 }, // bottom shadow
        { gx: bx, gy: by, gw: 12, gh: playingSize, x0: 0, y0: 0, x1: 1, y1: 0 }, // left shadow
        { gx: bx + playingSize - 12, gy: by, gw: 12, gh: playingSize, x0: 1, y0: 0, x1: 0, y1: 0 } // right shadow
      ];
      shadowGrads.forEach(sg => {
        const grad = ctx.createLinearGradient(
          sg.gx + sg.x0 * sg.gw, sg.gy + sg.y0 * sg.gh,
          sg.gx + sg.x1 * sg.gw, sg.gy + sg.y1 * sg.gh
        );
        grad.addColorStop(0, 'rgba(40, 20, 5, 0.35)');
        grad.addColorStop(1, 'rgba(40, 20, 5, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(sg.gx, sg.gy, sg.gw, sg.gh);
      });

      // 3. Corner Pockets (hollow look with metallic rims)
      const margin = 30;
      const pocketPositions = [
        { px: x + margin, py: y + margin }, // Top Left
        { px: x + s - margin, py: y + margin }, // Top Right
        { px: x + margin, py: y + s - margin }, // Bottom Left
        { px: x + s - margin, py: y + s - margin } // Bottom Right
      ];

      pocketPositions.forEach(pos => {
        // Metallic brass outer rim
        ctx.beginPath();
        ctx.arc(pos.px, pos.py, 27, 0, Math.PI * 2);
        const brassGrad = ctx.createRadialGradient(pos.px - 2, pos.py - 2, 23, pos.px, pos.py, 27);
        brassGrad.addColorStop(0, '#ffd54f');
        brassGrad.addColorStop(0.5, '#b28704');
        brassGrad.addColorStop(1, '#ffb300');
        ctx.fillStyle = brassGrad;
        ctx.fill();
        ctx.strokeStyle = '#6d5001';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Deep pocket hole itself (3D depth gradient)
        ctx.beginPath();
        ctx.arc(pos.px, pos.py, 23, 0, Math.PI * 2);
        const holeGrad = ctx.createRadialGradient(
          pos.px - 4, pos.py - 4, 2,
          pos.px, pos.py, 23
        );
        holeGrad.addColorStop(0, '#262626');
        holeGrad.addColorStop(0.7, '#080808');
        holeGrad.addColorStop(1, '#000000');
        ctx.fillStyle = holeGrad;
        ctx.fill();
      });

      // 4. Board Markings
      const markColor = 'rgba(120, 60, 20, 0.7)'; // vintage brown ink
      const redMarkColor = 'rgba(180, 30, 30, 0.65)';
      ctx.lineWidth = 1.5;

      // Diagonal Lines pointing to pockets
      const diagMargin = 48;
      const diagEndDist = COIN_RADIUS * 6.5;
      const diagDirections = [
        { dx: 1, dy: 1, sx: x + diagMargin, sy: y + diagMargin }, // top-left
        { dx: -1, dy: 1, sx: x + s - diagMargin, sy: y + diagMargin }, // top-right
        { dx: 1, dy: -1, sx: x + diagMargin, sy: y + s - diagMargin }, // bottom-left
        { dx: -1, dy: -1, sx: x + s - diagMargin, sy: y + s - diagMargin } // bottom-right
      ];
      diagDirections.forEach(dir => {
        ctx.strokeStyle = markColor;
        ctx.beginPath();
        ctx.moveTo(dir.sx, dir.sy);
        ctx.lineTo(x + s / 2 - dir.dx * diagEndDist, y + s / 2 - dir.dy * diagEndDist);
        ctx.stroke();
      });

      // Center Mandala Rings
      // Outer brown ring
      ctx.strokeStyle = markColor;
      ctx.beginPath();
      ctx.arc(cx, cy, COIN_RADIUS * 6, 0, Math.PI * 2);
      ctx.stroke();

      // Dotted/pattern center rings
      ctx.beginPath();
      ctx.arc(cx, cy, COIN_RADIUS * 4.5, 0, Math.PI * 2);
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Red inner ring
      ctx.strokeStyle = redMarkColor;
      ctx.beginPath();
      ctx.arc(cx, cy, COIN_RADIUS * 2, 0, Math.PI * 2);
      ctx.stroke();

      // Solid center red point
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = redMarkColor;
      ctx.fill();

      // 5. Baselines and end concentric circles
      const baseMargin = 80;
      const lineOffset = 100;
      
      // Helper to draw baseline ends
      const drawBaselineEnds = (bxVal: number, byVal: number) => {
        ctx.save();
        // Red circle
        ctx.beginPath();
        ctx.arc(bxVal, byVal, 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(211, 47, 47, 0.45)';
        ctx.fill();
        ctx.strokeStyle = markColor;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Inner center point
        ctx.beginPath();
        ctx.arc(bxVal, byVal, 3, 0, Math.PI * 2);
        ctx.fillStyle = markColor;
        ctx.fill();
        ctx.restore();
      };

      // Draw baseline lines
      ctx.strokeStyle = markColor;
      ctx.lineWidth = 1.5;

      const baseLines = [
        // Bottom
        { x1: x + lineOffset, y1: y + s - baseMargin, x2: x + s - lineOffset, y2: y + s - baseMargin },
        // Top
        { x1: x + lineOffset, y1: y + baseMargin, x2: x + s - lineOffset, y2: y + baseMargin },
        // Left
        { x1: x + baseMargin, y1: y + lineOffset, x2: x + baseMargin, y2: y + s - lineOffset },
        // Right
        { x1: x + s - baseMargin, y1: y + lineOffset, x2: x + s - baseMargin, y2: y + s - lineOffset }
      ];

      baseLines.forEach(line => {
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(line.x2, line.y2);
        ctx.stroke();
        
        // Draw ends
        drawBaselineEnds(line.x1, line.y1);
        drawBaselineEnds(line.x2, line.y2);
      });
    }

    ctx.restore();
  };

  const drawPieces = (ctx: CanvasRenderingContext2D) => {
    // 1. Draw Active Pieces with 3D radial highlights & shadows
    pieces.current.forEach(p => {
      if (!p.active) return;

      ctx.save();
      // Drop Shadow for depth height
      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetX = 3.5;
      ctx.shadowOffsetY = 4.5;

      let img = coinWhiteImage.current;
      if (p.type === 'black') img = coinBlackImage.current;
      else if (p.type === 'queen') img = coinQueenImage.current;
      else if (p.type === 'striker') img = strikerImage.current;

      if (imagesLoaded && img) {
        ctx.drawImage(img, p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
        ctx.restore();
      } else {
        // Draw base circle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

        // Create radial gradient for 3D sphere look
        const gradX = p.x - p.radius * 0.25;
        const gradY = p.y - p.radius * 0.25;
        const gradient = ctx.createRadialGradient(
          gradX, gradY, p.radius * 0.05,
          p.x, p.y, p.radius
        );

        let strokeColor = '#111';
        let ringColor = 'rgba(255, 255, 255, 0.2)';

        if (p.type === 'striker') {
          gradient.addColorStop(0, '#93c5fd'); // light metallic blue
          gradient.addColorStop(0.35, '#3b82f6'); // bright blue
          gradient.addColorStop(0.85, '#1d4ed8'); // deep royal blue
          gradient.addColorStop(1, '#1e3a8a'); // dark navy edge
          strokeColor = '#172554';
          ringColor = 'rgba(147, 197, 253, 0.6)';
        } else if (p.type === 'white') {
          gradient.addColorStop(0, '#ffffff'); // ivory highlight
          gradient.addColorStop(0.4, '#fafaf9'); // stone cream
          gradient.addColorStop(0.8, '#d6d3d1'); // tan edge
          gradient.addColorStop(1, '#a8a29e'); // dark edge shadow
          strokeColor = '#57534e';
          ringColor = 'rgba(120, 113, 108, 0.4)';
        } else if (p.type === 'black') {
          gradient.addColorStop(0, '#52525b'); // metallic silver grey highlight
          gradient.addColorStop(0.4, '#27272a'); // ebonized charcoal
          gradient.addColorStop(0.9, '#09090b'); // black
          gradient.addColorStop(1, '#000000');
          strokeColor = '#000000';
          ringColor = 'rgba(244, 244, 245, 0.15)';
        } else if (p.type === 'queen') {
          gradient.addColorStop(0, '#fca5a5'); // rose reflection
          gradient.addColorStop(0.3, '#ef4444'); // ruby red
          gradient.addColorStop(0.8, '#991b1b'); // crimson shading
          gradient.addColorStop(1, '#450a0a'); // deep maroon shadow
          strokeColor = '#450a0a';
          ringColor = 'rgba(253, 224, 71, 0.6)'; // golden royal rings
        }

        ctx.fillStyle = gradient;
        ctx.fill();

        // Shadow off for details
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        // Stroke border
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Inner Concentric Design
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.52, 0, Math.PI * 2);
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        if (p.type === 'striker') {
          // Double inner ring for striker
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 0.28, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 3D Glass Gloss Highlight
        ctx.beginPath();
        ctx.arc(p.x - p.radius * 0.35, p.y - p.radius * 0.35, p.radius * 0.2, 0, Math.PI * 2);
        const glossGrad = ctx.createRadialGradient(
          p.x - p.radius * 0.35, p.y - p.radius * 0.35, 0,
          p.x - p.radius * 0.35, p.y - p.radius * 0.35, p.radius * 0.2
        );
        glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glossGrad;
        ctx.fill();

        ctx.restore();
      }
    });

    // 2. Draw Pocketing Pieces (slides towards pocket center, shrinks, and fades out)
    pocketingPieces.current.forEach(kp => {
      const currentRadius = kp.radius * (1 - kp.progress);
      const currentX = kp.startX + (kp.pocketX - kp.startX) * kp.progress;
      const currentY = kp.startY + (kp.pocketY - kp.startY) * kp.progress;
      const opacity = 1 - kp.progress;

      ctx.save();
      ctx.globalAlpha = opacity;

      let img = coinWhiteImage.current;
      if (kp.type === 'black') img = coinBlackImage.current;
      else if (kp.type === 'queen') img = coinQueenImage.current;
      else if (kp.type === 'striker') img = strikerImage.current;

      if (imagesLoaded && img) {
        ctx.drawImage(img, currentX - currentRadius, currentY - currentRadius, currentRadius * 2, currentRadius * 2);
      } else {
        ctx.beginPath();
        ctx.arc(currentX, currentY, currentRadius, 0, Math.PI * 2);

        if (kp.type === 'striker') {
          ctx.fillStyle = '#3b82f6';
          ctx.strokeStyle = '#1e3a8a';
        } else if (kp.type === 'white') {
          ctx.fillStyle = '#f3f4f6';
          ctx.strokeStyle = '#9ca3af';
        } else if (kp.type === 'black') {
          ctx.fillStyle = '#374151';
          ctx.strokeStyle = '#111827';
        } else if (kp.type === 'queen') {
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#991b1b';
        }

        ctx.fill();
        ctx.lineWidth = 2 * (1 - kp.progress);
        ctx.stroke();
      }

      ctx.restore();
    });

    // 3. Draw Collision Impact Particles
    particles.current.forEach(part => {
      ctx.save();
      ctx.globalAlpha = part.life;
      ctx.fillStyle = part.color;
      ctx.beginPath();
      ctx.arc(part.x, part.y, part.radius * part.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  };

  // Interaction
  const handlePointerDown = (e: React.PointerEvent) => {
    if (gameState !== 'playing' || isMoving.current) return;
    const striker = pieces.current.find(p => p.type === 'striker');
    if (!striker) return;

    const dist = distance({ x: e.clientX, y: e.clientY }, { x: striker.x, y: striker.y });
    
    dragStart.current = { x: e.clientX, y: e.clientY };
    currentDrag.current = { x: e.clientX, y: e.clientY };
    isAiming.current = false;
    strikerBasePos.current = { x: striker.x, y: striker.y };

    if (dist < STRIKER_RADIUS * 3.5) {
      isDirectStrikerDrag.current = true;
    } else {
      isDirectStrikerDrag.current = false;
      CarromAudio.startSlide();
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStart.current || isMoving.current) return;
    
    const T = { x: e.clientX, y: e.clientY };
    currentDrag.current = T;

    const striker = pieces.current.find(p => p.type === 'striker');
    if (!striker || !strikerBasePos.current) return;

    const baseline = getBaseline(boardSize, boardOffset.x, boardOffset.y, currentPlayerIndex, playerCount);

    if (isDirectStrikerDrag.current) {
      const diff = { x: T.x - strikerBasePos.current.x, y: T.y - strikerBasePos.current.y };
      const dragDist = Math.sqrt(diff.x * diff.x + diff.y * diff.y);

      if (dragDist > 15) {
         if (!isAiming.current) {
            isAiming.current = true;
         }
      } else {
         isAiming.current = false;
      }

      if (isAiming.current) {
         const pullDiff = { x: T.x - strikerBasePos.current.x, y: T.y - strikerBasePos.current.y };
         const pullDist = Math.sqrt(pullDiff.x**2 + pullDiff.y**2);
         const maxPull = 120;
         if (pullDist > maxPull) {
            striker.x = strikerBasePos.current.x + (pullDiff.x / pullDist) * maxPull;
            striker.y = strikerBasePos.current.y + (pullDiff.y / pullDist) * maxPull;
         } else {
            striker.x = T.x;
            striker.y = T.y;
         }
      } else {
         const projection = baseline.axis === 'x' 
           ? { x: Math.max(baseline.min, Math.min(baseline.max, T.x)), y: baseline.lineVal }
           : { x: baseline.lineVal, y: Math.max(baseline.min, Math.min(baseline.max, T.y)) };
         strikerBasePos.current = projection;
         striker.x = strikerBasePos.current.x;
         striker.y = strikerBasePos.current.y;
      }
    } else {
      // Swiping horizontally/vertically anywhere on screen to slide striker along baseline
      const deltaX = T.x - dragStart.current.x;
      const deltaY = T.y - dragStart.current.y;
      
      const oldX = striker.x;
      const oldY = striker.y;

      if (baseline.axis === 'x') {
         const targetX = strikerBasePos.current.x + deltaX;
         striker.x = Math.max(baseline.min, Math.min(baseline.max, targetX));
         striker.y = baseline.lineVal;
      } else {
         const targetY = strikerBasePos.current.y + deltaY;
         striker.y = Math.max(baseline.min, Math.min(baseline.max, targetY));
         striker.x = baseline.lineVal;
      }



      // Play wooden slide scraping sound modulated by touch speed
      const dx = e.movementX || 0;
      const dy = e.movementY || 0;
      const movementSpeed = Math.sqrt(dx * dx + dy * dy) * 60;
      if (movementSpeed > 10) {
        CarromAudio.updateSlide(movementSpeed);
      } else {
        CarromAudio.updateSlide(0);
      }

      // Play mechanical tick if moved significantly (tactile tick fallback)
      const distMoved = distance({ x: oldX, y: oldY }, { x: striker.x, y: striker.y });
      if (distMoved > 16) {
        CarromAudio.playSliderTick();
      }
    }
  };

  const handlePointerUp = () => {
    if (!dragStart.current || isMoving.current) return;
    
    const striker = pieces.current.find(p => p.type === 'striker');

    // Always stop wooden slide sound
    CarromAudio.stopSlide();

    if (striker && isDirectStrikerDrag.current && isAiming.current && strikerBasePos.current && currentDrag.current) {
       const pullX = currentDrag.current.x - strikerBasePos.current.x;
       const pullY = currentDrag.current.y - strikerBasePos.current.y;
       const pullDist = Math.sqrt(pullX**2 + pullY**2);
       
       if (pullDist > 15) {
          let power = pullDist * 5;
          if (power > 1200) power = 1200;
          
          striker.vel = {
            x: -(pullX / pullDist) * power,
            y: -(pullY / pullDist) * power
          };
          isMoving.current = true;

          // Play flick sound
          CarromAudio.playStrikerFlick(Math.min(1.0, pullDist / 120));
       }
       
       // Snap back to base position immediately so it shoots from the baseline
       striker.x = strikerBasePos.current.x;
       striker.y = strikerBasePos.current.y;
    } else if (striker && strikerBasePos.current) {
       // Let the striker rest at its new baseline position
       strikerBasePos.current = { x: striker.x, y: striker.y };
       striker.x = strikerBasePos.current.x;
       striker.y = strikerBasePos.current.y;
    }

    dragStart.current = null;
    currentDrag.current = null;
    isAiming.current = false;
    isDirectStrikerDrag.current = false;
  };

  return (
    <div 
      className="w-full h-full relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black touch-none select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      
      {/* Top HUD */}
      <div className="absolute top-4 left-4 right-4 flex flex-col gap-3 pointer-events-none z-45">
        <div className="flex justify-between items-center w-full">
          <button 
            className="p-2.5 bg-slate-800/80 backdrop-blur-md rounded-full shadow-lg border border-slate-700/50 text-white pointer-events-auto hover:bg-slate-750 active:scale-95 transition-all"
            onClick={() => navigate('/games')}
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          
          <div className="text-amber-500 font-comic font-bold text-xs tracking-widest uppercase bg-slate-850/90 backdrop-blur-md px-4 py-2 rounded-full border border-slate-700/50 shadow-md">
            Carrom Club
          </div>
        </div>
        
        {gameState === 'playing' && (
          <div className={`grid gap-2 w-full max-w-md mx-auto pointer-events-auto ${
            playerCount === 2 ? 'grid-cols-2' : playerCount === 3 ? 'grid-cols-3' : 'grid-cols-4'
          }`}>
            {scores.map((score, i) => (
              <div 
                key={i} 
                className={`relative overflow-hidden px-2 py-1.5 sm:py-2.5 rounded-2xl shadow-md flex flex-col items-center justify-center border transition-all duration-300 ${
                  i === currentPlayerIndex 
                    ? 'bg-blue-600/90 border-blue-400 text-white shadow-[0_0_12px_rgba(59,130,246,0.35)] scale-105 z-10' 
                    : 'bg-slate-800/70 border-slate-700/50 text-slate-300'
                }`}
              >
                {i === currentPlayerIndex && (
                  <span className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-indigo-400/10 animate-pulse" />
                )}
                <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider opacity-80">{playerNames[i]}</span>
                <span className="text-sm sm:text-base font-black tracking-tight leading-none mt-0.5">{score}</span>
              </div>
            ))}
          </div>
        )}
      </div>
 
      {/* Main Menu / Idle */}
      {gameState === 'idle' && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-4 pointer-events-auto backdrop-blur-sm z-50">
          <div className="bg-slate-900/90 border border-slate-800/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-4xl sm:text-5xl font-comic font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500 mb-6 drop-shadow-md">Carrom</h2>
            
            {setupStep === 'count' && (
              <>
                <p className="text-slate-300 mb-4 font-nunito text-xs sm:text-sm">Select Players:</p>
                <div className="flex justify-center gap-4 mb-6">
                  {[2, 3, 4].map(num => (
                    <button
                      key={num}
                      onClick={() => {
                        setSelectedCount(num);
                        setSetupStep('names');
                      }}
                      className="flex flex-col items-center justify-center gap-1 sm:gap-2 w-16 h-16 sm:w-20 sm:h-20 bg-slate-800/85 border border-slate-700/60 hover:border-blue-500 hover:bg-blue-600 rounded-2xl text-white font-bold text-base sm:text-lg active:scale-95 transition-all shadow-lg"
                    >
                      <Users size={20} className="sm:w-6 sm:h-6" /> {num}
                    </button>
                  ))}
                </div>
 
                <div className="bg-slate-850/55 border border-slate-800/50 p-4 rounded-xl text-[11px] sm:text-xs text-slate-400 font-nunito text-left">
                  <p className="font-bold text-amber-500 mb-1">How to play:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Drag from the striker in any direction to aim and release to shoot.</li>
                    <li>Pocket any coin to score and get an extra turn.</li>
                    <li>White = 10 pts, Black = 5 pts, Red = 50 pts.</li>
                    <li>Highest score wins when the board is clear!</li>
                  </ul>
                </div>
              </>
            )}
 
            {setupStep === 'names' && (
              <>
                <p className="text-slate-300 mb-4 font-nunito text-xs sm:text-sm">Enter Player Names:</p>
                <div className="space-y-2 mb-6">
                  {Array.from({ length: selectedCount }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-amber-500 font-bold font-comic w-8 text-xs sm:text-sm">P{i + 1}</span>
                      <input 
                        type="text" 
                        placeholder={`Player ${i + 1}`}
                        value={inputNames[i]}
                        onChange={(e) => {
                          const newNames = [...inputNames];
                          newNames[i] = e.target.value;
                          setInputNames(newNames);
                        }}
                        maxLength={10}
                        className="flex-1 bg-slate-800 border border-slate-750 text-white px-3 py-1.5 sm:py-2 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs sm:text-sm font-nunito"
                      />
                    </div>
                  ))}
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                       const names = Array.from({length: selectedCount}).map((_, i) => `P${i + 1}`);
                       startGame(names);
                       setSetupStep('count');
                       setInputNames(['', '', '', '']);
                    }}
                    className="flex-1 flex items-center justify-center gap-1 py-2 sm:py-3 bg-slate-800 border border-slate-750 rounded-xl text-white font-bold text-xs sm:text-sm hover:bg-slate-750 active:scale-95 transition-all shadow-md"
                  >
                    <SkipForward size={14} /> Skip
                  </button>
                  <button 
                    onClick={() => {
                       const names = Array.from({length: selectedCount}).map((_, i) => inputNames[i].trim() || `P${i + 1}`);
                       startGame(names);
                       setSetupStep('count');
                       setInputNames(['', '', '', '']);
                    }}
                    className="flex-1 flex items-center justify-center gap-1 py-2 sm:py-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl text-white font-bold text-xs sm:text-sm hover:from-blue-600 hover:to-indigo-700 active:scale-95 transition-all shadow-md"
                  >
                    <Check size={14} /> Start
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
 
      {/* Game Over */}
      {gameState === 'gameover' && (() => {
        const maxScore = Math.max(...scores);
        const winnerIndex = scores.indexOf(maxScore);
        const winnerName = playerNames[winnerIndex] || 'Winner';
        return (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center p-4 pointer-events-auto backdrop-blur-sm z-50">
            {/* Sparkles CSS Styles */}
            <style>{`
              @keyframes float-sparkle {
                0% {
                  transform: translate(-50%, -50%) scale(0) rotate(0deg);
                  opacity: 0;
                }
                15% {
                  opacity: 1;
                  transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(var(--scale)) rotate(180deg);
                }
                100% {
                  transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0) rotate(360deg);
                  opacity: 0;
                }
              }
            `}</style>

            <div className="bg-slate-900/95 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-2xl max-h-[90vh] overflow-y-auto relative">
              
              {/* Render Sparkles */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
                {gameOverSparkles.map(sp => (
                  <div 
                    key={sp.id}
                    className="absolute left-1/2 top-1/3"
                    style={{
                      '--tx': sp.tx,
                      '--ty': sp.ty,
                      '--scale': sp.scale,
                      color: sp.color,
                      animation: `float-sparkle ${sp.duration} infinite ease-out`,
                      animationDelay: sp.delay,
                    } as React.CSSProperties}
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l2.4 4.9L20 7.7l-3.8 3.7.9 5.4-5.1-2.7-5.1 2.7.9-5.4L3.8 7.7l5.6-.8z" />
                    </svg>
                  </div>
                ))}
              </div>

              <h2 className="text-3xl font-comic font-black text-amber-400 mt-2 mb-1 drop-shadow-lg">Congratulations!</h2>
              <h3 className="text-4xl sm:text-5xl font-comic font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-500 mb-6 drop-shadow-md animate-bounce">{winnerName} Wins!</h3>
              
              <div className="space-y-3 mb-6 relative z-10">
                {scores.map((s, i) => (
                  <div key={i} className="flex justify-between items-center bg-slate-800 border border-slate-750 px-4 py-2 rounded-xl">
                    <span className="text-sm sm:text-base text-white font-bold font-comic flex items-center gap-2">
                      {s === maxScore && <Trophy className="text-yellow-400" size={18}/>}
                      {playerNames[i]}
                    </span>
                    <span className="text-base sm:text-xl text-amber-400 font-bold font-nunito">{s} pts</span>
                  </div>
                ))}
              </div>
              
              <button 
                onClick={() => resetGame()}
                className="relative z-10 flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full text-white font-bold text-base sm:text-lg hover:scale-102 hover:from-blue-600 hover:to-indigo-700 active:scale-95 transition-all shadow-lg"
              >
                <RefreshCw size={20} /> Play Again
              </button>
            </div>
          </div>
        );
      })()}

      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
