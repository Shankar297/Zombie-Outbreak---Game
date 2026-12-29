import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RefreshCw, Trophy, Skull, Zap, Pause, Play, Image as ImageIcon, UserCheck, PlayCircle, CheckCircle2 } from 'lucide-react';
import { ZOMBIE_LEVELS } from '../data/zombieOutbreakLevels';
import { createWeaponsList } from '../games/zombie-outbreak/weapons';
import { ZombieGameEngine } from '../games/zombie-outbreak/engine';
import { envAssets, shooterAssets, defaultEnv, defaultShooter, getProcessedVideoFrame, getProcessedImageFrame } from '../games/zombie-outbreak/assets';
import type { AssetMeta } from '../games/zombie-outbreak/assets';
import { playTap } from '../utils/audio';
import { useAutoLandscape } from '../utils/orientation';

function ChromaKeyPreview({ asset, className, style }: { asset: AssetMeta; className?: string; style?: React.CSSProperties }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;

    const render = () => {
      if (asset.type === 'video') {
        const processed = getProcessedVideoFrame(asset);
        if (processed && processed.width > 0 && processed.height > 0) {
          if (canvas.width !== processed.width || canvas.height !== processed.height) {
            canvas.width = processed.width;
            canvas.height = processed.height;
          }
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(processed, 0, 0);
        }
      } else if (asset.type === 'spritesheet') {
        const sCanvas = getProcessedImageFrame(asset);
        if (sCanvas && asset.cols && asset.rows) {
          const totalF = asset.totalFrames || (asset.cols * asset.rows);
          const currentFrame = Math.floor(frame) % totalF;
          const col = currentFrame % asset.cols;
          const row = Math.floor(currentFrame / asset.cols);
          const frameWidth = sCanvas.width / asset.cols;
          const frameHeight = sCanvas.height / asset.rows;

          if (canvas.width !== frameWidth || canvas.height !== frameHeight) {
            canvas.width = frameWidth;
            canvas.height = frameHeight;
          }

          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(
            sCanvas,
            col * frameWidth,
            row * frameHeight,
            frameWidth,
            frameHeight,
            0,
            0,
            frameWidth,
            frameHeight
          );

          frame += 0.12;
        }
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [asset]);

  if (asset.type === 'video' || asset.type === 'spritesheet') {
    return <canvas ref={canvasRef} className={className} style={style} />;
  }

  return (
    <img
      src={asset.src}
      alt={asset.name}
      className={className}
      style={style}
    />
  );
}

export function ZombieOutbreak() {
  const navigate = useNavigate();
  const [currentLevelIdx] = useState(0);

  // Automatically rotate screen to landscape on game open, and restore to normal when closed / exited!
  useAutoLandscape(true);

  // Selection Lobby States
  const [selectedEnv, setSelectedEnv] = useState<AssetMeta>(() => envAssets[0] || defaultEnv);
  const [selectedShooter, setSelectedShooter] = useState<AssetMeta>(() => shooterAssets[0] || defaultShooter);
  const [gameStarted, setGameStarted] = useState(false);

  const levelData = ZOMBIE_LEVELS[currentLevelIdx];

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ZombieGameEngine | null>(null);

  const [isPaused, setIsPaused] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showGameOverModal, setShowGameOverModal] = useState(false);

  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [hudState, setHudState] = useState({
    hp: 100,
    maxHp: 100,
    currentAmmo: 18,
    ammoMax: 18,
    totalReserve: 90,
    weaponName: 'Bazooka Rocket',
    weaponIcon: '🚀',
    isReloading: false,
    dashCooldown: 0,
    activeWeaponIdx: 0,
    comboCount: 0,
  });

  const leftTouchRef = useRef<{ id: number; startX: number; startY: number } | null>(null);
  const rightTouchRef = useRef<{ id: number; startX: number; startY: number } | null>(null);

  const triggerHUDUpdate = useCallback(() => {
    if (!engineRef.current) return;
    const eng = engineRef.current;
    const w = eng.getCurrentWeapon();

    setHudState({
      hp: Math.max(0, Math.round(eng.player.hp)),
      maxHp: eng.player.maxHp,
      currentAmmo: w.currentAmmo,
      ammoMax: w.ammoMax,
      totalReserve: w.totalReserve,
      weaponName: w.name,
      weaponIcon: w.icon,
      isReloading: eng.isReloading,
      dashCooldown: Math.max(0, Math.ceil(eng.player.dashCooldown)),
      activeWeaponIdx: eng.currentWeaponIdx,
      comboCount: eng.player.comboCount,
    });
    setScore(eng.player.score);
    setKills(eng.player.kills);
  }, []);

  useEffect(() => {
    if (!gameStarted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }

    const weapons = createWeaponsList();
    const engine = new ZombieGameEngine(
      canvas,
      levelData,
      weapons,
      selectedEnv,
      selectedShooter,
      (finalScore, finalKills) => {
        setScore(finalScore);
        setKills(finalKills);
        setShowGameOverModal(true);
      },
      (finalScore, finalKills) => {
        setScore(finalScore);
        setKills(finalKills);
        setShowWinModal(true);
      },
      triggerHUDUpdate
    );

    engineRef.current = engine;
    triggerHUDUpdate();

    const handleResize = () => {
      if (parent && canvas) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };
    window.addEventListener('resize', handleResize);

    const handleKeyDown = (e: KeyboardEvent) => {
      engine.keys[e.code] = true;
      if (e.code === 'Digit1') engine.switchWeapon(0);
      if (e.code === 'Digit2') engine.switchWeapon(1);
      if (e.code === 'Digit3') engine.switchWeapon(2);
      if (e.code === 'Digit4') engine.switchWeapon(3);
      if (e.code === 'Digit5') engine.switchWeapon(4);

      if (e.code === 'KeyR') engine.reloadCurrentWeapon();
      if (e.code === 'Space') engine.dash();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      engine.keys[e.code] = false;
    };

    const handleMouseDown = () => {
      engine.isMouseDown = true;
      engine.shoot();
    };

    const handleMouseUp = () => {
      engine.isMouseDown = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    let animId: number;
    let lastStamp = performance.now();

    const loop = (stamp: number) => {
      const dt = Math.min(0.1, (stamp - lastStamp) / 1000);
      lastStamp = stamp;

      if (!isPaused && !showWinModal && !showGameOverModal) {
        engine.update(dt);
        engine.render();
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [gameStarted, currentLevelIdx, isPaused, showWinModal, showGameOverModal, levelData, selectedEnv, selectedShooter, triggerHUDUpdate]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas || !engineRef.current) return;
    const rect = canvas.getBoundingClientRect();

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const tx = touch.clientX - rect.left;

      if (tx < rect.width / 2 && !leftTouchRef.current) {
        leftTouchRef.current = { id: touch.identifier, startX: touch.clientX, startY: touch.clientY };
      } else if (tx >= rect.width / 2 && !rightTouchRef.current) {
        rightTouchRef.current = { id: touch.identifier, startX: touch.clientX, startY: touch.clientY };
        engineRef.current.shoot();
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!engineRef.current) return;
    const engine = engineRef.current;

    for (let i = 0; i < e.touches.length; i++) {
      const touch = e.touches[i];
      if (leftTouchRef.current && touch.identifier === leftTouchRef.current.id) {
        const dx = touch.clientX - leftTouchRef.current.startX;
        engine.touchMoveVector = { x: dx > 0 ? 1 : -1, y: 0 };
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!engineRef.current) return;
    const engine = engineRef.current;

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (leftTouchRef.current && touch.identifier === leftTouchRef.current.id) {
        leftTouchRef.current = null;
        engine.touchMoveVector = null;
      }
      if (rightTouchRef.current && touch.identifier === rightTouchRef.current.id) {
        rightTouchRef.current = null;
        engine.touchAimVector = null;
      }
    }
  };

  // 1. PRE-GAME SELECTION LOBBY
  if (!gameStarted) {
    return (
      <div className="w-full h-full flex flex-col bg-slate-950 text-white overflow-y-auto font-sans p-4 sm:p-8 relative">
        {/* Back Button */}
        <button
          onClick={() => navigate('/games')}
          className="absolute top-4 left-4 z-40 p-3 bg-slate-900 text-white rounded-full hover:bg-slate-800 active:scale-95 transition-all shadow-md border border-slate-700/60 flex items-center gap-2"
        >
          <ArrowLeft size={20} />
          <span className="text-sm font-bold pr-1">Exit</span>
        </button>

        <div className="max-w-5xl mx-auto w-full flex flex-col items-center pt-8 pb-12">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center text-center mb-6"
          >
            <h1 className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-amber-400 font-comic uppercase tracking-wider mb-2">
              ZOMBIE OUTBREAK
            </h1>
            <p className="text-slate-400 font-nunito text-base sm:text-lg max-w-lg mb-4">
              Choose your survivor hero & battlefield environment, or start right away with defaults!
            </p>

            {/* TOP QUICK START MISSION BUTTON */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                playTap();
                setGameStarted(true);
              }}
              className="px-8 py-4 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white font-comic font-black text-xl sm:text-2xl rounded-full shadow-2xl hover:shadow-red-600/40 transition-all flex items-center gap-3 border-2 border-yellow-300/80 uppercase tracking-wider"
            >
              <PlayCircle size={28} /> Start Mission
            </motion.button>
          </motion.div>

          {/* Section 1: Choose Environment */}
          <div className="w-full mb-10">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2">
              <ImageIcon className="text-amber-400" size={24} />
              <h2 className="text-2xl font-extrabold text-white">1. Select Environment</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {envAssets.map((env) => {
                const isSelected = selectedEnv.id === env.id;
                return (
                  <motion.div
                    key={env.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      playTap();
                      setSelectedEnv(env);
                    }}
                    className={`relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all shadow-xl group ${
                      isSelected
                        ? 'border-amber-400 ring-4 ring-amber-400/30'
                        : 'border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="w-full h-36 bg-slate-900 overflow-hidden relative">
                      <ChromaKeyPreview
                        asset={env}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                      {env.type === 'video' && (
                        <div className="absolute top-2 left-2 bg-amber-500/80 backdrop-blur-sm text-black font-extrabold text-[10px] px-2 py-0.5 rounded-md uppercase tracking-wider shadow z-10">
                          Video
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-slate-900/90 flex items-center justify-between">
                      <span className="font-bold text-slate-200 text-sm truncate">{env.name}</span>
                      {isSelected && <CheckCircle2 className="text-amber-400 shrink-0" size={20} />}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Choose Shooter */}
          <div className="w-full mb-10">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2">
              <UserCheck className="text-rose-400" size={24} />
              <h2 className="text-2xl font-extrabold text-white">2. Select Shooter Hero</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {shooterAssets.map((shooter) => {
                const isSelected = selectedShooter.id === shooter.id;
                return (
                  <motion.div
                    key={shooter.id}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      playTap();
                      setSelectedShooter(shooter);
                    }}
                    className={`relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all shadow-xl flex flex-col items-center p-3 group ${
                      isSelected
                        ? 'border-rose-500 bg-rose-950/40 ring-4 ring-rose-500/30'
                        : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                    }`}
                  >
                    <div className="w-28 h-32 flex items-center justify-center mb-2 overflow-hidden relative">
                      <ChromaKeyPreview
                        asset={shooter}
                        className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-300"
                      />
                      {shooter.type === 'video' && (
                        <div className="absolute top-0 left-0 bg-rose-600/80 text-white font-extrabold text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider z-10">
                          Video
                        </div>
                      )}
                    </div>

                    <span className="font-bold text-xs text-center text-slate-200 line-clamp-1">{shooter.name}</span>

                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-rose-500 text-white rounded-full p-1 shadow">
                        <CheckCircle2 size={16} />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Start Game Action Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playTap();
              setGameStarted(true);
            }}
            className="w-full max-w-md py-5 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white font-comic font-black text-2xl rounded-full shadow-2xl hover:shadow-red-600/30 transition-all flex items-center justify-center gap-3 border-2 border-yellow-300/60 uppercase tracking-widest"
          >
            <PlayCircle size={32} /> Start Mission
          </motion.button>
        </div>
      </div>
    );
  }

  // 2. MAIN FULL-SCREEN GAMEPLAY VIEW
  return (
    <div className="w-full h-full flex flex-col bg-slate-950 overflow-hidden relative select-none font-sans">
      {/* Top Left Navigation Back Button */}
      <button
        onClick={() => setGameStarted(false)}
        className="absolute top-4 left-4 z-40 p-3 bg-slate-900/80 text-white rounded-full hover:bg-slate-800 active:scale-95 transition-all shadow-md border border-slate-700/60"
      >
        <ArrowLeft size={24} />
      </button>

      {/* Canvas */}
      <div 
        className="w-full h-full absolute inset-0 bg-black overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <canvas ref={canvasRef} className="w-full h-full block cursor-crosshair" />

        {/* TOP LEFT HUD */}
        <div className="absolute top-4 left-20 z-20 flex flex-col gap-2 pointer-events-none">
          <div className="flex items-center gap-2">
            <div className="w-48 sm:w-64 h-5 bg-slate-900/90 rounded-md border-2 border-slate-700 overflow-hidden p-0.5 shadow-xl">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-rose-500 rounded transition-all duration-300"
                style={{ width: `${(hudState.hp / hudState.maxHp) * 100}%` }}
              />
            </div>
            <span className="text-xs font-bold text-slate-200 drop-shadow">{hudState.hp}/{hudState.maxHp}</span>
          </div>

          <div className="flex items-center gap-3 bg-slate-900/85 border-2 border-slate-700/80 px-4 py-2 rounded-xl shadow-2xl text-white min-w-[170px]">
            <span className="text-3xl drop-shadow">{hudState.weaponIcon}</span>
            <div className="flex flex-col">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">{hudState.weaponName}</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-red-500">
                  {hudState.isReloading ? 'RELOADING' : hudState.currentAmmo}
                </span>
                {hudState.ammoMax !== Infinity && (
                  <span className="text-xs font-bold text-slate-400">/ {hudState.totalReserve}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* TOP RIGHT HUD */}
        <div className="absolute top-4 right-4 z-20 flex flex-col items-end gap-2 pointer-events-none">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="p-3 bg-slate-900/90 text-white rounded-xl hover:bg-slate-800 active:scale-95 transition-all shadow-xl border border-slate-700 pointer-events-auto"
            >
              {isPaused ? <Play size={22} /> : <Pause size={22} />}
            </button>

            <div className="flex items-center gap-2 bg-slate-900/85 px-4 py-2 rounded-xl border border-slate-700 shadow-xl">
              <span className="text-2xl font-black text-white">{kills}</span>
              <Skull size={24} className="text-teal-400 fill-current" />
            </div>
          </div>

          {hudState.comboCount > 1 && (
            <motion.div
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: [1.2, 1.0], rotate: [5, -5, 0] }}
              className="relative flex flex-col items-center justify-center p-4 mt-1"
            >
              <div className="absolute inset-0 bg-red-600/90 rounded-full blur-sm animate-pulse" />
              <div className="relative z-10 flex flex-col items-center">
                <span className="text-3xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  {hudState.comboCount}
                </span>
                <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-300 drop-shadow">
                  KILL COMBO
                </span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Bottom Weapon Switcher */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-slate-900/90 border border-slate-700 p-2 rounded-2xl shadow-2xl">
          {engineRef.current?.weapons.map((w, idx) => {
            const isActive = hudState.activeWeaponIdx === idx;
            return (
              <button
                key={w.type}
                onClick={() => engineRef.current?.switchWeapon(idx)}
                className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all border ${
                  isActive
                    ? 'bg-red-600/40 border-red-500 text-white scale-110 shadow-lg'
                    : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <span className="text-xl">{w.icon}</span>
                <span className="text-[10px] font-bold text-slate-300">{idx + 1}</span>
              </button>
            );
          })}

          <button
            onClick={() => engineRef.current?.dash()}
            disabled={hudState.dashCooldown > 0}
            className={`w-12 h-12 rounded-xl font-bold text-xs flex flex-col items-center justify-center border transition-all ${
              hudState.dashCooldown <= 0
                ? 'bg-blue-600 border-blue-400 text-white active:scale-95 shadow-md'
                : 'bg-slate-800 border-slate-700 text-slate-500 opacity-60'
            }`}
          >
            <Zap size={18} />
            <span>{hudState.dashCooldown > 0 ? `${hudState.dashCooldown}s` : 'DASH'}</span>
          </button>
        </div>
      </div>

      {/* Victory Modal */}
      <AnimatePresence>
        {showWinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-gradient-to-b from-slate-900 to-slate-950 border-4 border-emerald-500/80 p-8 rounded-[2.5rem] shadow-2xl max-w-sm w-full text-center flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4 border-2 border-emerald-400 animate-bounce">
                <Trophy size={48} className="text-emerald-400 drop-shadow-md" />
              </div>

              <h2 className="text-3xl font-comic font-extrabold text-white mb-2">
                MISSION ACCOMPLISHED!
              </h2>

              <div className="w-full bg-slate-800/80 p-4 rounded-2xl mb-6 flex justify-around border border-slate-700 font-nunito">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-400 uppercase font-bold">Kills</span>
                  <span className="text-xl font-bold text-red-400">{kills}</span>
                </div>
                <div className="h-8 w-[1px] bg-slate-700" />
                <div className="flex flex-col">
                  <span className="text-xs text-slate-400 uppercase font-bold">Score</span>
                  <span className="text-xl font-bold text-yellow-400">{score}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  playTap();
                  setShowWinModal(false);
                  setGameStarted(false);
                }}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-comic font-bold text-xl rounded-full shadow-xl hover:from-emerald-500 hover:to-teal-500 active:scale-95 transition-all flex items-center justify-center gap-2 border border-emerald-400"
              >
                Back to Selection Lobby
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over Modal */}
      <AnimatePresence>
        {showGameOverModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-gradient-to-b from-slate-900 to-slate-950 border-4 border-red-600/80 p-8 rounded-[2.5rem] shadow-2xl max-w-sm w-full text-center flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-red-600/20 rounded-full flex items-center justify-center mb-4 border-2 border-red-500 animate-pulse">
                <Skull size={48} className="text-red-500 drop-shadow-md" />
              </div>

              <h2 className="text-3xl font-comic font-extrabold text-white mb-2">
                YOU WERE OVERRUN!
              </h2>

              <div className="w-full bg-slate-800/80 p-4 rounded-2xl mb-6 flex justify-around border border-slate-700 font-nunito">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-400 uppercase font-bold">Kills</span>
                  <span className="text-xl font-bold text-red-400">{kills}</span>
                </div>
                <div className="h-8 w-[1px] bg-slate-700" />
                <div className="flex flex-col">
                  <span className="text-xs text-slate-400 uppercase font-bold">Score</span>
                  <span className="text-xl font-bold text-yellow-400">{score}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  playTap();
                  setShowGameOverModal(false);
                  setGameStarted(false);
                }}
                className="w-full py-4 bg-gradient-to-r from-red-600 to-rose-600 text-white font-comic font-bold text-xl rounded-full shadow-xl hover:from-red-500 hover:to-rose-500 active:scale-95 transition-all flex items-center justify-center gap-2 border border-red-400"
              >
                <RefreshCw size={24} /> Back to Lobby
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ZombieOutbreak;
