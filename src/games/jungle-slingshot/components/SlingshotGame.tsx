import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Heart, RefreshCw, Trophy, Coins, Store, Play, Check, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSlingshotStore } from '../store/useSlingshotStore';
import { calculateLaunchVelocity, updatePhysics, pointInCircle } from '../engine/physics';
import type { Vector2, Circle } from '../engine/physics';
import { createHitParticles, createTrailParticle, updateParticles, drawParticles } from '../engine/particles';
import type { Particle } from '../engine/particles';
import { playBowPull, playBowShoot, playArrowHit, playError } from '../../../utils/audio';
import { useSubscriptionStore } from '../../../store/useSubscriptionStore';
import { UnlockModal } from '../../../components/UnlockModal';

interface ProjectileState {
  pos: Vector2;
  vel: Vector2;
  isFlying: boolean;
  angle: number;
}

export default function SlingshotGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  const { 
    score, lives, gameState, coins, currentLevel, levelHits, unlockedCharacters, equippedCharacter, playTime,
    incrementScore, decrementLives, startGame, resetGame, incrementHit, nextLevel, addCoins, buyCharacter, equipCharacter, addPlayTime 
  } = useSlingshotStore();

  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  // Internal game state refs for loop
  const dragStart = useRef<Vector2 | null>(null);
  const currentDrag = useRef<Vector2 | null>(null);
  const projectile = useRef<ProjectileState>({ pos: { x: 100, y: 0 }, vel: { x: 0, y: 0 }, isFlying: false, angle: 0 });
  const target = useRef<Circle>({ x: 800, y: 300, radius: 40 });
  const lastTime = useRef<number>(0);
  const animationRef = useRef<number>(0);
  const slingshotPos = useRef<Vector2>({ x: 100, y: 300 });
  const particles = useRef<Particle[]>([]);
  const accumulatedTime = useRef(0);
  
  const [shake, setShake] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState<{id: number, x: number, y: number, text: string}[]>([]);
  const nextTextId = useRef(0);

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
        slingshotPos.current = { x: 150, y: window.innerHeight / 2 };
        if (!projectile.current.isFlying) {
           projectile.current.pos = { ...slingshotPos.current };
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

  const getCharacterEmoji = (id: string) => {
    switch(id) {
      case 'parrot': return '🦜';
      case 'tiger': return '🐯';
      default: return '🐵'; // monkey
    }
  };

  const spawnTarget = () => {
    if (canvasRef.current) {
       const baseRadius = 40;
       const minRadius = 25;
       const radius = Math.max(minRadius, baseRadius - (currentLevel - 1) * 5);
       
       target.current = {
         x: window.innerWidth - 150 - Math.random() * 200,
         y: 150 + Math.random() * (window.innerHeight - 300),
         radius: radius
       };
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const loop = (time: number) => {
      const dt = (time - lastTime.current) / 1000;
      lastTime.current = time;

      if (gameState === 'playing' && !isPremium) {
        accumulatedTime.current += dt;
        if (accumulatedTime.current >= 1) {
          addPlayTime(accumulatedTime.current);
          accumulatedTime.current = 0;
        }
        
        if (useSlingshotStore.getState().playTime >= 300) {
          resetGame();
          setShowUnlockModal(true);
          return;
        }
      }

      particles.current = updateParticles(particles.current, dt);

      if (currentLevel >= 4 && gameState === 'playing') {
         target.current.y += Math.sin(time / 500) * (currentLevel * 0.5);
         if (target.current.y < 100) target.current.y = 100;
         if (target.current.y > canvas.height - 100) target.current.y = canvas.height - 100;
      }

      if (projectile.current.isFlying && gameState === 'playing') {
        const { pos, vel } = updatePhysics(projectile.current.pos, projectile.current.vel, dt);
        projectile.current.pos = pos;
        projectile.current.vel = vel;
        projectile.current.angle = Math.atan2(vel.y, vel.x);

        if (Math.random() > 0.5) {
          particles.current.push(createTrailParticle(projectile.current.pos));
        }

        if (pointInCircle(projectile.current.pos, target.current)) {
          incrementScore(10);
          playArrowHit();
          if (navigator.vibrate) navigator.vibrate(50);
          particles.current.push(...createHitParticles(target.current, 30));
          
          const id = nextTextId.current++;
          setFloatingTexts(prev => [...prev, { id, x: target.current.x, y: target.current.y, text: '+10' }]);
          setTimeout(() => {
            setFloatingTexts(prev => prev.filter(t => t.id !== id));
          }, 1000);

          projectile.current.isFlying = false;
          resetProjectile();
          incrementHit(); 
          
          spawnTarget();
        } else if (
          projectile.current.pos.x > canvas.width ||
          projectile.current.pos.y > canvas.height ||
          projectile.current.pos.x < 0
        ) {
          decrementLives();
          playError();
          if (navigator.vibrate) navigator.vibrate(100);
          setShake(true);
          setTimeout(() => setShake(false), 500);
          projectile.current.isFlying = false;
          resetProjectile();
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground(ctx, canvas.width, canvas.height);
      if (gameState === 'playing' || gameState === 'levelComplete') {
        drawTarget(ctx, target.current);
      }
      
      drawSlingshot(ctx, slingshotPos.current, currentDrag.current, dragStart.current, projectile.current.isFlying);
      drawCharacter(ctx, projectile.current);
      drawParticles(ctx, particles.current);

      animationRef.current = requestAnimationFrame(loop);
    };

    lastTime.current = performance.now();
    animationRef.current = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animationRef.current);
  }, [gameState, incrementScore, decrementLives, currentLevel, incrementHit, isPremium, addPlayTime]); 

  const resetProjectile = () => {
    projectile.current = {
      pos: { ...slingshotPos.current },
      vel: { x: 0, y: 0 },
      isFlying: false,
      angle: 0
    };
    dragStart.current = null;
    currentDrag.current = null;
  };

  const drawBackground = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#4ADE80'); // lighter green sky
    gradient.addColorStop(1, '#BBEAA6');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    
    ctx.fillStyle = '#166534'; // dark jungle grass
    ctx.fillRect(0, h - 80, w, 80);
  };

  const drawTarget = (ctx: CanvasRenderingContext2D, t: Circle) => {
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.font = `${t.radius * 2}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🍌', 0, 0);
    ctx.restore();
    
    // Stand
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(t.x - 5, t.y + t.radius - 10, 10, window.innerHeight - (t.y + t.radius) - 20);
  };

  const drawSlingshot = (ctx: CanvasRenderingContext2D, bp: Vector2, currentDrag: Vector2 | null, dragStart: Vector2 | null, isFlying: boolean) => {
    let pull = { x: 0, y: 0 };
    if (!isFlying && dragStart && currentDrag) {
      pull = {
        x: currentDrag.x - dragStart.x,
        y: currentDrag.y - dragStart.y
      };
      const dist = Math.sqrt(pull.x*pull.x + pull.y*pull.y);
      if (dist > 150) {
        pull.x = (pull.x / dist) * 150;
        pull.y = (pull.y / dist) * 150;
      }
    }

    // Handle
    ctx.fillStyle = '#5C4033';
    ctx.fillRect(bp.x - 10, bp.y + 20, 20, window.innerHeight - (bp.y + 20));
    
    // Prongs
    ctx.beginPath();
    ctx.moveTo(bp.x - 10, bp.y + 20);
    ctx.lineTo(bp.x - 30, bp.y - 30);
    ctx.lineTo(bp.x - 15, bp.y - 35);
    ctx.lineTo(bp.x, bp.y + 10);
    ctx.fillStyle = '#5C4033';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(bp.x + 10, bp.y + 20);
    ctx.lineTo(bp.x + 30, bp.y - 30);
    ctx.lineTo(bp.x + 15, bp.y - 35);
    ctx.lineTo(bp.x, bp.y + 10);
    ctx.fill();

    // Elastic band (back part)
    ctx.beginPath();
    ctx.moveTo(bp.x - 20, bp.y - 30);
    ctx.lineTo(bp.x + pull.x - 10, bp.y + pull.y);
    ctx.strokeStyle = '#D97706'; // amber-600
    ctx.lineWidth = 4;
    ctx.stroke();
    
    // Elastic band (front part)
    ctx.beginPath();
    ctx.moveTo(bp.x + pull.x + 10, bp.y + pull.y);
    ctx.lineTo(bp.x + 20, bp.y - 30);
    ctx.strokeStyle = '#B45309'; // amber-700
    ctx.lineWidth = 4;
    ctx.stroke();
  };

  const drawCharacter = (ctx: CanvasRenderingContext2D, a: ProjectileState) => {
    ctx.save();
    ctx.translate(a.pos.x, a.pos.y);
    if (a.isFlying) {
      ctx.rotate(a.angle);
    }
    
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getCharacterEmoji(equippedCharacter), 0, 0);

    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (gameState !== 'playing' || projectile.current.isFlying) return;
    dragStart.current = { x: e.clientX, y: e.clientY };
    currentDrag.current = { x: e.clientX, y: e.clientY };
    playBowPull();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStart.current || projectile.current.isFlying) return;
    currentDrag.current = { x: e.clientX, y: e.clientY };
    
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
    
    projectile.current.pos = {
      x: slingshotPos.current.x + cappedPull.x,
      y: slingshotPos.current.y + cappedPull.y
    };
    projectile.current.angle = Math.atan2(-cappedPull.y, -cappedPull.x);
  };

  const handlePointerUp = () => {
    if (!dragStart.current || !currentDrag.current || projectile.current.isFlying) return;
    
    const pull = {
      x: currentDrag.current.x - dragStart.current.x,
      y: currentDrag.current.y - dragStart.current.y
    };
    
    projectile.current.isFlying = true;
    projectile.current.vel = calculateLaunchVelocity(pull);
    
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
          className="p-3 bg-white/80 rounded-full shadow-md text-green-900 pointer-events-auto hover:bg-white active:scale-95 transition-all"
          onClick={() => navigate('/games')}
        >
          <ArrowLeft size={32} />
        </button>
        
        <div className="flex gap-4 items-center">
          <div className="bg-white/80 px-6 py-2 rounded-full shadow-md flex items-center gap-2">
            <span className="text-xl font-bold font-comic text-green-900">Level {currentLevel}</span>
            <span className="text-lg font-nunito text-gray-600">({levelHits}/3)</span>
          </div>

          <div className="bg-white/80 px-6 py-2 rounded-full shadow-md flex items-center gap-2">
            <Trophy className="text-yellow-500" size={24} />
            <span className="text-2xl font-bold font-comic text-green-900">{score}</span>
          </div>

          <div className="bg-white/80 px-6 py-2 rounded-full shadow-md flex items-center gap-2 pointer-events-auto cursor-pointer hover:bg-white transition-colors" onClick={() => { if(gameState === 'idle') setShowShop(true); }}>
            <Coins className="text-yellow-400" size={24} />
            <span className="text-2xl font-bold font-comic text-green-900">{coins}</span>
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
            <h2 className="text-5xl font-comic font-bold text-green-800 mb-6">Jungle Slingshot</h2>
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
             <h2 className="text-5xl font-comic font-bold text-green-800 mb-2">Character Shop</h2>
             <p className="text-2xl text-yellow-500 font-bold mb-6 flex items-center justify-center gap-2"><Coins /> {coins} Coins</p>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { id: 'monkey', name: 'Monkey', cost: 0, emoji: '🐵', color: 'bg-green-100' },
                  { id: 'parrot', name: 'Parrot', cost: 100, emoji: '🦜', color: 'bg-red-100' },
                  { id: 'tiger', name: 'Tiger', cost: 500, emoji: '🐯', color: 'bg-orange-100' }
                ].map(c => {
                  const unlocked = unlockedCharacters.includes(c.id);
                  const equipped = equippedCharacter === c.id;
                  return (
                    <div key={c.id} className="border-4 border-gray-100 rounded-2xl p-4 flex flex-col items-center bg-gray-50">
                      <div className={`w-20 h-20 rounded-full ${c.color} mb-4 flex items-center justify-center text-4xl shadow-inner border-4 border-white`}>
                        {c.emoji}
                      </div>
                      <h3 className="font-bold font-comic text-xl mb-4 text-gray-700">{c.name}</h3>
                      {unlocked ? (
                        <button 
                          onClick={() => equipCharacter(c.id)}
                          className={`w-full py-2 rounded-full font-bold transition-colors ${equipped ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                        >
                          {equipped ? <span className="flex items-center justify-center gap-1"><Check size={16}/> Equipped</span> : 'Equip'}
                        </button>
                      ) : (
                         <button 
                          onClick={() => buyCharacter(c.id, c.cost)}
                          disabled={coins < c.cost}
                          className={`w-full py-2 rounded-full font-bold flex items-center justify-center gap-1 transition-colors ${coins >= c.cost ? 'bg-yellow-400 hover:bg-yellow-500 text-amber-900' : 'bg-gray-200 text-gray-400'}`}
                        >
                          <Lock size={16}/> {c.cost} <Coins size={16}/>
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
                resetProjectile();
                spawnTarget();
              }}
              className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full text-white font-bold text-2xl hover:scale-105 active:scale-95 transition-all shadow-lg"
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
                resetProjectile();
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
