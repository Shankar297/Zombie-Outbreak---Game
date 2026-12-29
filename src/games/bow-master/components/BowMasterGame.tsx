import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Heart, RefreshCw, Trophy, Coins, Store, Play, Check, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useBowMasterStore } from '../store/useBowMasterStore';
import { calculateLaunchVelocity, updatePhysics, pointInCircle } from '../engine/physics';
import type { Vector2, Circle } from '../engine/physics';
import { createHitParticles, createTrailParticle, updateParticles, drawParticles } from '../engine/particles';
import type { Particle } from '../engine/particles';
import { playBowPull, playBowShoot, playArrowHit, playError } from '../../../utils/audio';
import { useSubscriptionStore } from '../../../store/useSubscriptionStore';
import { UnlockModal } from '../../../components/UnlockModal';

interface ArrowState {
  pos: Vector2;
  vel: Vector2;
  isFlying: boolean;
  angle: number;
}

export function BowMasterGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  const { 
    score, lives, gameState, coins, currentLevel, levelHits, unlockedBows, equippedBow, playTime,
    incrementScore, decrementLives, startGame, resetGame, incrementHit, nextLevel, addCoins, buyBow, equipBow, addPlayTime 
  } = useBowMasterStore();

  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  // Internal game state refs for loop
  const dragStart = useRef<Vector2 | null>(null);
  const currentDrag = useRef<Vector2 | null>(null);
  const arrow = useRef<ArrowState>({ pos: { x: 100, y: 0 }, vel: { x: 0, y: 0 }, isFlying: false, angle: 0 });
  const target = useRef<Circle>({ x: 800, y: 300, radius: 40 });
  const lastTime = useRef<number>(0);
  const animationRef = useRef<number>(0);
  const bowPos = useRef<Vector2>({ x: 100, y: 300 });
  const particles = useRef<Particle[]>([]);
  const accumulatedTime = useRef(0);
  
  // For screen shake, floating text, and shop UI
  const [shake, setShake] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState<{id: number, x: number, y: number, text: string}[]>([]);
  const nextTextId = useRef(0);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
        bowPos.current = { x: 150, y: window.innerHeight / 2 };
        if (!arrow.current.isFlying) {
           arrow.current.pos = { ...bowPos.current };
        }
        if (gameState === 'playing') {
          spawnTarget();
        }
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [gameState]);

  const getBowColor = () => {
    switch(equippedBow) {
      case 'gold': return '#EAB308'; // yellow-500
      case 'diamond': return '#38BDF8'; // sky-400
      default: return '#8B4513'; // wood
    }
  };

  const spawnTarget = () => {
    if (canvasRef.current) {
       // Difficulty scaling based on level
       const baseRadius = 40;
       const minRadius = 15;
       const radius = Math.max(minRadius, baseRadius - (currentLevel - 1) * 5);
       
       target.current = {
         x: window.innerWidth - 150 - Math.random() * 200,
         y: 150 + Math.random() * (window.innerHeight - 300),
         radius: radius
       };
    }
  };

  // Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const loop = (time: number) => {
      const dt = (time - lastTime.current) / 1000;
      lastTime.current = time;

      // Time tracking for free users
      if (gameState === 'playing' && !isPremium) {
        accumulatedTime.current += dt;
        if (accumulatedTime.current >= 1) {
          addPlayTime(accumulatedTime.current);
          accumulatedTime.current = 0;
        }
        
        if (useBowMasterStore.getState().playTime >= 300) {
          resetGame();
          setShowUnlockModal(true);
          return;
        }
      }

      // Update
      particles.current = updateParticles(particles.current, dt);

      // Move target slightly if level >= 4 (simple vertical sine wave)
      if (currentLevel >= 4 && gameState === 'playing') {
         target.current.y += Math.sin(time / 500) * (currentLevel * 0.5);
         // Keep in bounds
         if (target.current.y < 100) target.current.y = 100;
         if (target.current.y > canvas.height - 100) target.current.y = canvas.height - 100;
      }

      if (arrow.current.isFlying && gameState === 'playing') {
        const { pos, vel } = updatePhysics(arrow.current.pos, arrow.current.vel, dt);
        arrow.current.pos = pos;
        arrow.current.vel = vel;
        arrow.current.angle = Math.atan2(vel.y, vel.x);

        // Trail particles
        if (Math.random() > 0.5) {
          particles.current.push(createTrailParticle(arrow.current.pos));
        }

        // Check collision (using arrow tip which is pos)
        if (pointInCircle(arrow.current.pos, target.current)) {
          incrementScore(10);
          playArrowHit();
          if (navigator.vibrate) navigator.vibrate(50);
          particles.current.push(...createHitParticles(target.current, 30));
          
          // Floating text
          const id = nextTextId.current++;
          setFloatingTexts(prev => [...prev, { id, x: target.current.x, y: target.current.y, text: '+10' }]);
          setTimeout(() => {
            setFloatingTexts(prev => prev.filter(t => t.id !== id));
          }, 1000);

          arrow.current.isFlying = false;
          resetArrow();
          incrementHit(); // Note: this might change gameState to 'levelComplete'
          
          // Only spawn new target if we are still playing (not complete)
          // Since closure might have old state, we just let next frame handle it,
          // but we can spawn it anyway and it will just wait.
          spawnTarget();
        } else if (
          arrow.current.pos.x > canvas.width ||
          arrow.current.pos.y > canvas.height ||
          arrow.current.pos.x < 0
        ) {
          decrementLives();
          playError();
          if (navigator.vibrate) navigator.vibrate(100);
          setShake(true);
          setTimeout(() => setShake(false), 500);
          arrow.current.isFlying = false;
          resetArrow();
        }
      }

      // Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground(ctx, canvas.width, canvas.height);
      if (gameState === 'playing' || gameState === 'levelComplete') {
        drawTarget(ctx, target.current);
      }
      
      drawBow(ctx, bowPos.current, currentDrag.current, dragStart.current, arrow.current.isFlying);
      drawArrow(ctx, arrow.current);
      drawParticles(ctx, particles.current);

      animationRef.current = requestAnimationFrame(loop);
    };

    lastTime.current = performance.now();
    animationRef.current = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animationRef.current);
  }, [gameState, incrementScore, decrementLives, currentLevel, incrementHit, isPremium, addPlayTime]); 

  const resetArrow = () => {
    arrow.current = {
      pos: { ...bowPos.current },
      vel: { x: 0, y: 0 },
      isFlying: false,
      angle: 0
    };
    dragStart.current = null;
    currentDrag.current = null;
  };

  const drawBackground = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Sky
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#87CEEB'); 
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    
    // Grass
    ctx.fillStyle = '#4ADE80'; 
    ctx.fillRect(0, h - 50, w, 50);
  };

  const drawTarget = (ctx: CanvasRenderingContext2D, t: Circle) => {
    const colors = ['#EF4444', '#FFFFFF', '#EF4444', '#FFFFFF', '#EAB308']; 
    const step = t.radius / colors.length;
    
    for (let i = 0; i < colors.length; i++) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius - (i * step), 0, Math.PI * 2);
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.strokeStyle = '#00000033';
      ctx.stroke();
    }
    
    // Stand
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(t.x - 5, t.y + t.radius, 10, window.innerHeight - (t.y + t.radius) - 50);
  };

  const drawBow = (ctx: CanvasRenderingContext2D, bp: Vector2, currentDrag: Vector2 | null, dragStart: Vector2 | null, isFlying: boolean) => {
    let pull = { x: 0, y: 0 };
    if (!isFlying && dragStart && currentDrag) {
      pull = {
        x: currentDrag.x - dragStart.x,
        y: currentDrag.y - dragStart.y
      };
      // Cap the pull
      const dist = Math.sqrt(pull.x*pull.x + pull.y*pull.y);
      if (dist > 150) {
        pull.x = (pull.x / dist) * 150;
        pull.y = (pull.y / dist) * 150;
      }
    }

    // Bow Arc
    ctx.beginPath();
    ctx.arc(bp.x, bp.y, 80, -Math.PI/2, Math.PI/2, false);
    ctx.strokeStyle = getBowColor();
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.stroke();

    // String
    ctx.beginPath();
    ctx.moveTo(bp.x, bp.y - 80);
    ctx.lineTo(bp.x + pull.x, bp.y + pull.y);
    ctx.lineTo(bp.x, bp.y + 80);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  const drawArrow = (ctx: CanvasRenderingContext2D, a: ArrowState) => {
    ctx.save();
    ctx.translate(a.pos.x, a.pos.y);
    ctx.rotate(a.angle);

    // Shaft
    ctx.beginPath();
    ctx.moveTo(-60, 0);
    ctx.lineTo(0, 0);
    ctx.strokeStyle = '#A16207';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 4);
    ctx.fillStyle = '#9CA3AF';
    ctx.fill();

    // Fletching
    ctx.beginPath();
    ctx.moveTo(-60, 0);
    ctx.lineTo(-65, -5);
    ctx.lineTo(-55, 0);
    ctx.lineTo(-65, 5);
    ctx.fillStyle = '#EF4444';
    ctx.fill();

    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (gameState !== 'playing' || arrow.current.isFlying) return;
    dragStart.current = { x: e.clientX, y: e.clientY };
    currentDrag.current = { x: e.clientX, y: e.clientY };
    playBowPull();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStart.current || arrow.current.isFlying) return;
    currentDrag.current = { x: e.clientX, y: e.clientY };
    
    // Update arrow pos & angle while aiming
    const pull = {
      x: currentDrag.current.x - dragStart.current.x,
      y: currentDrag.current.y - dragStart.current.y
    };
    const dist = Math.sqrt(pull.x*pull.x + pull.y*pull.y);
    let cappedPull = { ...pull };
    if (dist > 150) {
      cappedPull.x = (pull.x / dist) * 150;
      cappedPull.y = (pull.y / dist) * 150;
    }
    
    arrow.current.pos = {
      x: bowPos.current.x + cappedPull.x,
      y: bowPos.current.y + cappedPull.y
    };
    arrow.current.angle = Math.atan2(-cappedPull.y, -cappedPull.x);
  };

  const handlePointerUp = () => {
    if (!dragStart.current || !currentDrag.current || arrow.current.isFlying) return;
    
    const pull = {
      x: currentDrag.current.x - dragStart.current.x,
      y: currentDrag.current.y - dragStart.current.y
    };
    
    // Launch!
    arrow.current.isFlying = true;
    arrow.current.vel = calculateLaunchVelocity(pull);
    
    dragStart.current = null;
    currentDrag.current = null;
    
    playBowShoot();
  };

  return (
    <div 
      className={`w-full h-full relative overflow-hidden touch-none ${shake ? 'animate-shake' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      
      {/* Floating Texts */}
      <AnimatePresence>
        {floatingTexts.map(ft => (
          <motion.div
            key={ft.id}
            initial={{ opacity: 1, y: ft.y, x: ft.x - 20, scale: 0.5 }}
            animate={{ opacity: 0, y: ft.y - 100, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute pointer-events-none text-4xl font-comic font-bold text-yellow-400 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] z-40"
          >
            {ft.text}
          </motion.div>
        ))}
      </AnimatePresence>
      
      {/* UI Overlay */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
        <button 
          className="p-3 bg-white/80 rounded-full shadow-md text-amber-900 pointer-events-auto hover:bg-white active:scale-95 transition-all"
          onClick={() => navigate('/games')}
        >
          <ArrowLeft size={32} />
        </button>
        
        <div className="flex gap-4 items-center">
          <div className="bg-white/80 px-6 py-2 rounded-full shadow-md flex items-center gap-2">
            <span className="text-xl font-bold font-comic text-amber-900">Level {currentLevel}</span>
            <span className="text-lg font-nunito text-gray-600">({levelHits}/3)</span>
          </div>

          <div className="bg-white/80 px-6 py-2 rounded-full shadow-md flex items-center gap-2">
            <Trophy className="text-yellow-500" size={24} />
            <span className="text-2xl font-bold font-comic text-amber-900">{score}</span>
          </div>

          <div className="bg-white/80 px-6 py-2 rounded-full shadow-md flex items-center gap-2 pointer-events-auto cursor-pointer hover:bg-white transition-colors" onClick={() => { if(gameState === 'idle') setShowShop(true); }}>
            <Coins className="text-yellow-400" size={24} />
            <span className="text-2xl font-bold font-comic text-amber-900">{coins}</span>
          </div>
          
          <div className="flex gap-1 bg-white/80 px-4 py-2 rounded-full shadow-md">
            {[...Array(3)].map((_, i) => (
              <Heart 
                key={i} 
                size={28} 
                className={`${i < lives ? 'text-red-500 fill-red-500' : 'text-gray-300 fill-gray-300'} drop-shadow-sm`} 
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Menu / Idle */}
      {gameState === 'idle' && !showShop && (
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-auto backdrop-blur-sm z-50">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
            <h2 className="text-5xl font-comic font-bold text-amber-900 mb-6">Bow Master</h2>
            <button 
              onClick={() => { 
                if (!isPremium && playTime >= 300) {
                  setShowUnlockModal(true);
                } else {
                  startGame(); 
                  spawnTarget(); 
                }
              }}
              className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full text-white font-bold text-2xl hover:scale-105 active:scale-95 transition-all shadow-lg mb-4"
            >
              <Play size={28} /> Play
            </button>
            <button 
              onClick={() => setShowShop(true)}
              className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full text-white font-bold text-2xl hover:scale-105 active:scale-95 transition-all shadow-lg"
            >
              <Store size={28} /> Shop
            </button>
          </div>
        </div>
      )}

      {/* Shop Overlay */}
      {showShop && gameState === 'idle' && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center pointer-events-auto backdrop-blur-sm z-50">
           <div className="bg-white rounded-3xl p-8 max-w-2xl w-full text-center shadow-2xl relative">
             <button onClick={() => setShowShop(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
               <ArrowLeft size={32}/>
             </button>
             <h2 className="text-5xl font-comic font-bold text-amber-900 mb-2">Bow Shop</h2>
             <p className="text-2xl text-yellow-500 font-bold mb-6 flex items-center justify-center gap-2"><Coins /> {coins} Coins</p>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { id: 'wood', name: 'Wood Bow', cost: 0, color: 'bg-amber-800' },
                  { id: 'gold', name: 'Gold Bow', cost: 100, color: 'bg-yellow-500' },
                  { id: 'diamond', name: 'Diamond Bow', cost: 500, color: 'bg-sky-400' }
                ].map(b => {
                  const unlocked = unlockedBows.includes(b.id);
                  const equipped = equippedBow === b.id;
                  return (
                    <div key={b.id} className="border-4 border-gray-100 rounded-2xl p-4 flex flex-col items-center bg-gray-50">
                      <div className={`w-20 h-20 rounded-full ${b.color} mb-4 shadow-inner border-4 border-white`}></div>
                      <h3 className="font-bold font-comic text-xl mb-4 text-gray-700">{b.name}</h3>
                      {unlocked ? (
                        <button 
                          onClick={() => equipBow(b.id)}
                          className={`w-full py-2 rounded-full font-bold transition-colors ${equipped ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                        >
                          {equipped ? <span className="flex items-center justify-center gap-1"><Check size={16}/> Equipped</span> : 'Equip'}
                        </button>
                      ) : (
                         <button 
                          onClick={() => buyBow(b.id, b.cost)}
                          disabled={coins < b.cost}
                          className={`w-full py-2 rounded-full font-bold flex items-center justify-center gap-1 transition-colors ${coins >= b.cost ? 'bg-yellow-400 hover:bg-yellow-500 text-amber-900' : 'bg-gray-200 text-gray-400'}`}
                        >
                          <Lock size={16}/> {b.cost} <Coins size={16}/>
                        </button>
                      )}
                    </div>
                  );
                })}
             </div>
           </div>
        </div>
      )}

      {/* Level Complete */}
      {gameState === 'levelComplete' && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center pointer-events-auto backdrop-blur-sm z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl transform">
            <h2 className="text-5xl font-comic font-bold text-green-500 mb-2">Level Complete!</h2>
            <p className="text-2xl text-gray-600 font-nunito font-bold mb-8 flex flex-col items-center justify-center gap-2">
               You beat Level {currentLevel}!
               <span className="flex items-center gap-2 text-yellow-500 text-3xl mt-2"><Coins size={32}/> +{currentLevel * 10}</span>
            </p>
            
            <button 
              onClick={() => {
                addCoins(currentLevel * 10);
                nextLevel();
                resetArrow();
                spawnTarget();
              }}
              className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full text-white font-bold text-2xl hover:scale-105 active:scale-95 transition-all shadow-lg"
            >
              <Play size={28} /> Next Level
            </button>
          </div>
        </div>
      )}

      {/* Game Over */}
      {gameState === 'gameover' && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center pointer-events-auto backdrop-blur-sm z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl transform">
            <h2 className="text-5xl font-comic font-bold text-red-500 mb-2">Game Over!</h2>
            <p className="text-2xl text-gray-600 font-nunito font-bold mb-8 flex items-center justify-center gap-2">
              <Trophy className="text-yellow-500" size={28} /> Score: {score}
            </p>
            
            <button 
              onClick={() => {
                resetGame();
                startGame();
                resetArrow();
                spawnTarget();
              }}
              className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full text-white font-bold text-2xl hover:scale-105 active:scale-95 transition-all shadow-lg"
            >
              <RefreshCw size={28} /> Play Again
            </button>
            <button 
              onClick={() => resetGame()}
              className="mt-4 flex items-center justify-center gap-2 w-full py-3 bg-gray-100 rounded-full text-gray-600 font-bold text-xl hover:bg-gray-200 active:scale-95 transition-all"
            >
              Main Menu
            </button>
          </div>
        </div>
      )}

      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
