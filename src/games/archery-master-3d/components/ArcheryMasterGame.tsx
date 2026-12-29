import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, RotateCcw, Star, Trophy, ChevronRight } from 'lucide-react';
import { useArcheryStore } from '../store/useArcheryStore';
import { ARCHERY_LEVELS } from '../engine/levelConfigs';
import { ArcheryCanvas } from './ArcheryCanvas';
import { HUDOverlay } from './HUDOverlay';
import { archeryAudio } from '../engine/audioManager';

export const ArcheryMasterGame: React.FC = () => {
  const navigate = useNavigate();

  const status = useArcheryStore((s) => s.status);
  const setStatus = useArcheryStore((s) => s.setStatus);
  const currentLevelIndex = useArcheryStore((s) => s.currentLevel);
  const startLevel = useArcheryStore((s) => s.startLevel);
  const levelScore = useArcheryStore((s) => s.levelScore);
  const arrowsRemaining = useArcheryStore((s) => s.arrowsRemaining);
  const nextLevel = useArcheryStore((s) => s.nextLevel);
  const retryLevel = useArcheryStore((s) => s.retryLevel);

  const [lastHitText, setLastHitText] = useState<string | null>(null);

  const currentConfig = ARCHERY_LEVELS.find((l) => l.id === currentLevelIndex) || ARCHERY_LEVELS[0];

  const handleHit = (score: number, isBullseye: boolean) => {
    if (isBullseye) {
      setLastHitText('🎯 BULLSEYE! 10 PTS');
    } else if (score >= 9) {
      setLastHitText(`🌟 PERFECT! ${score} PTS`);
    } else if (score >= 7) {
      setLastHitText(`GREAT SHOT! ${score} PTS`);
    } else if (score > 0) {
      setLastHitText(`${score} POINTS`);
    } else {
      setLastHitText('❌ MISS!');
    }

    setTimeout(() => {
      setLastHitText(null);
    }, 1800);

    // Check if level ended after 5 arrows
    if (arrowsRemaining <= 1) {
      setTimeout(() => {
        archeryAudio.playLevelComplete();
        setStatus('LEVEL_COMPLETE');
      }, 2000);
    } else {
      setTimeout(() => {
        setStatus('PLAYING');
      }, 1800);
    }
  };

  // Calculate Stars
  let stars = 0;
  if (levelScore >= currentConfig.threeStarScore) stars = 3;
  else if (levelScore >= currentConfig.twoStarScore) stars = 2;
  else if (levelScore >= currentConfig.targetRequiredScore) stars = 1;

  const isSuccess = levelScore >= currentConfig.targetRequiredScore;

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-900 relative font-comic select-none">
      {/* 1. MAIN MENU & LEVEL SELECTION SCREEN */}
      {status === 'MENU' && (
        <div className="w-full h-full flex flex-col items-center justify-between p-6 bg-gradient-to-b from-emerald-800 via-green-900 to-slate-950 relative overflow-hidden">
          {/* Background Palm Leaves & Sunburst */}
          <div className="absolute -top-20 -left-20 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/3 -right-20 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl"></div>

          {/* Header & Back Button */}
          <div className="w-full flex items-center justify-between max-w-4xl z-10 pt-4">
            <button
              onClick={() => navigate('/games')}
              className="p-3 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30 active:scale-95 transition-all shadow-md"
            >
              <ArrowLeft size={32} />
            </button>
            <div className="flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 rounded-full px-5 py-2">
              <Trophy className="text-amber-400" size={24} />
              <span className="text-amber-300 font-bold text-lg">Archery Master 3D</span>
            </div>
          </div>

          {/* Title Banner */}
          <div className="text-center z-10 my-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className="relative inline-block"
            >
              <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-500 drop-shadow-[0_5px_15px_rgba(0,0,0,0.8)] tracking-wider">
                ARCHERY MASTER
              </h1>
              <p className="text-xl md:text-2xl text-emerald-300 font-bold tracking-widest mt-1 drop-shadow-md">
                3D BOW CHALLENGES
              </p>
            </motion.div>
          </div>

          {/* Level Grid */}
          <div className="w-full max-w-4xl flex-1 overflow-y-auto my-4 z-10 pr-2">
            <h2 className="text-2xl font-bold text-white mb-4 text-center">Select Challenge Range</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {ARCHERY_LEVELS.map((lvl) => (
                <motion.button
                  key={lvl.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => startLevel(lvl.id)}
                  className="bg-white/10 hover:bg-white/20 backdrop-blur-md border-2 border-white/20 hover:border-yellow-400 rounded-3xl p-4 flex flex-col items-center justify-between text-white shadow-xl transition-all relative overflow-hidden group"
                >
                  <div className="text-xs font-bold text-amber-400 uppercase">{lvl.distanceMeters}M RANGE</div>
                  <div className="text-3xl font-black my-2 text-white group-hover:text-yellow-300">
                    LVL {lvl.id}
                  </div>
                  <div className="text-xs text-white/70 font-nunito mb-2">{lvl.isMoving ? '🌀 Moving' : '🎯 Fixed'}</div>
                  <div className="flex gap-1">
                    <Star size={16} className="text-amber-400 fill-amber-400" />
                    <Star size={16} className="text-amber-400 fill-amber-400" />
                    <Star size={16} className="text-amber-400 fill-amber-400" />
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Big Quick Start Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => startLevel(1)}
            className="z-10 py-4 px-12 bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 text-slate-950 font-black text-2xl rounded-full shadow-[0_10px_30px_rgba(245,158,11,0.5)] border-4 border-yellow-200 flex items-center gap-3 transition-all mb-4"
          >
            <Play fill="currentColor" size={32} /> PLAY GAME
          </motion.button>
        </div>
      )}

      {/* 2. 3D GAMEPLAY VIEW (CANVAS & HUD) */}
      {(status === 'PLAYING' || status === 'AIMING' || status === 'FLYING' || status === 'HIT') && (
        <>
          <ArcheryCanvas onHit={handleHit} />
          <HUDOverlay onBack={() => setStatus('MENU')} lastHitText={lastHitText} />
        </>
      )}

      {/* 3. LEVEL COMPLETE / SUMMARY MODAL */}
      <AnimatePresence>
        {status === 'LEVEL_COMPLETE' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-gradient-to-b from-slate-800 to-slate-900 border-4 border-amber-500/50 rounded-3xl p-6 text-center text-white shadow-2xl overflow-hidden"
            >
              {/* Confetti Glow Background */}
              <div className="absolute -top-16 -left-16 w-48 h-48 bg-amber-500/20 rounded-full blur-2xl pointer-events-none"></div>

              <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500 drop-shadow-md mb-2">
                {isSuccess ? 'LEVEL CLEARED!' : 'TRY AGAIN!'}
              </h2>
              <p className="text-slate-300 font-nunito font-semibold mb-6">
                {currentConfig.name}
              </p>

              {/* Star Rating Display */}
              <div className="flex justify-center items-center gap-3 mb-6">
                {[1, 2, 3].map((starIdx) => (
                  <motion.div
                    key={starIdx}
                    initial={{ scale: 0 }}
                    animate={{ scale: starIdx <= stars ? 1 : 0.8 }}
                    transition={{ delay: starIdx * 0.2, type: 'spring' }}
                  >
                    <Star
                      size={48}
                      className={
                        starIdx <= stars
                          ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]'
                          : 'text-slate-600 fill-slate-700'
                      }
                    />
                  </motion.div>
                ))}
              </div>

              {/* Score breakdown card */}
              <div className="bg-slate-800/80 border border-white/10 rounded-2xl p-4 mb-6 text-center">
                <div className="text-sm text-slate-400 font-bold mb-1">TOTAL SCORE</div>
                <div className="text-5xl font-black text-yellow-400 mb-2">
                  {levelScore}
                </div>
                <div className="text-xs text-slate-300 font-nunito">
                  Target score needed: <span className="font-bold text-amber-300">{currentConfig.targetRequiredScore} pts</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                {isSuccess && currentLevelIndex < ARCHERY_LEVELS.length && (
                  <button
                    onClick={nextLevel}
                    className="w-full py-4 px-6 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xl rounded-full shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
                  >
                    NEXT LEVEL <ChevronRight size={24} />
                  </button>
                )}

                <button
                  onClick={retryLevel}
                  className="w-full py-3 px-6 bg-slate-700 hover:bg-slate-600 text-white font-bold text-lg rounded-full flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <RotateCcw size={20} /> REPLAY LEVEL
                </button>

                <button
                  onClick={() => setStatus('MENU')}
                  className="w-full py-3 px-6 bg-slate-800/60 hover:bg-slate-800 text-slate-300 font-semibold text-md rounded-full transition-colors"
                >
                  LEVEL SELECT
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
