import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Wind, Navigation, Crosshair } from 'lucide-react';
import { useArcheryStore } from '../store/useArcheryStore';
import { ARCHERY_LEVELS } from '../engine/levelConfigs';

interface HUDOverlayProps {
  onBack: () => void;
  lastHitText: string | null;
}

export const HUDOverlay: React.FC<HUDOverlayProps> = ({ onBack, lastHitText }) => {
  const currentLevelIndex = useArcheryStore((s) => s.currentLevel);
  const levelScore = useArcheryStore((s) => s.levelScore);
  const arrowsRemaining = useArcheryStore((s) => s.arrowsRemaining);
  const totalArrows = useArcheryStore((s) => s.totalArrows);
  const windSpeed = useArcheryStore((s) => s.windSpeed);
  const windAngle = useArcheryStore((s) => s.windAngle);
  const status = useArcheryStore((s) => s.status);
  const lastHit = useArcheryStore((s) => s.lastHit);
  const aimOffset = useArcheryStore((s) => s.aimOffset);
  const pullAmount = useArcheryStore((s) => s.pullAmount);

  const levelConfig = ARCHERY_LEVELS.find((l) => l.id === currentLevelIndex) || ARCHERY_LEVELS[0];

  // Convert local hit (x, y) coordinates (-0.65 to 0.65 meters) to percentage for 2D target landing graphic
  const hitMarkerX = lastHit ? 50 + (lastHit.x / 0.65) * 45 : 50;
  const hitMarkerY = lastHit ? 50 - (lastHit.y / 0.65) * 45 : 50;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 z-20 select-none">
      {/* Top Bar */}
      <div className="flex items-center justify-between w-full">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="pointer-events-auto p-3 bg-black/40 backdrop-blur-md text-white rounded-full hover:bg-black/60 active:scale-95 transition-all shadow-lg border border-white/20"
        >
          <ArrowLeft size={28} />
        </button>

        {/* Level & Distance Header */}
        <div className="bg-black/50 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-2 text-center shadow-lg">
          <h2 className="text-xl font-comic font-bold text-yellow-400 drop-shadow-md">
            {levelConfig.name}
          </h2>
          <div className="text-xs font-nunito font-semibold text-white/80 flex items-center justify-center gap-2">
            <span>Range: {levelConfig.distanceMeters}m</span>
            <span>•</span>
            <span>Target: {levelConfig.targetRequiredScore} pts</span>
          </div>
        </div>

        {/* Wind Indicator Gauge */}
        <div className="bg-black/50 backdrop-blur-md border border-white/20 rounded-2xl p-3 flex items-center gap-3 shadow-lg">
          <div className="relative w-10 h-10 flex items-center justify-center bg-white/10 rounded-full">
            <Wind size={20} className="text-cyan-400" />
            <motion.div
              style={{ rotate: windAngle }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <div className="w-1 h-5 bg-cyan-400 rounded-full origin-bottom transform -translate-y-2"></div>
            </motion.div>
          </div>
          <div>
            <div className="text-xs font-bold text-white/70">WIND</div>
            <div className="text-lg font-comic font-bold text-cyan-300">
              {windSpeed} <span className="text-xs">m/s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Crosshair Sight Scope Overlay & Dynamic Aim Direction Feedback (During AIMING) */}
      <AnimatePresence>
        {status === 'AIMING' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            {/* Scope Ring */}
            <div className="relative w-56 h-56 rounded-full border-4 border-yellow-400/80 shadow-[0_0_30px_rgba(250,204,21,0.6)] flex items-center justify-center bg-black/10 backdrop-blur-[1px]">
              <div className="w-28 h-28 rounded-full border-2 border-red-500/80"></div>
              <div className="absolute w-full h-[2px] bg-yellow-400/70"></div>
              <div className="absolute h-full w-[2px] bg-yellow-400/70"></div>
              <div className="w-4 h-4 bg-red-500 rounded-full animate-ping"></div>

              {/* Dynamic Aim Direction Arrow Indicator */}
              <motion.div
                animate={{
                  x: aimOffset.x * 60,
                  y: -aimOffset.y * 60,
                }}
                className="absolute flex items-center justify-center"
              >
                <Navigation size={36} className="text-yellow-300 fill-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.9)] transform -rotate-45" />
              </motion.div>
            </div>

            {/* Trajectory Direction Guidance Banner */}
            <div className="absolute bottom-28 bg-black/60 backdrop-blur-md px-6 py-2 rounded-full border border-yellow-400/40 text-yellow-300 font-comic font-bold text-sm flex items-center gap-2 shadow-lg">
              <Crosshair size={18} className="animate-spin" />
              <span>PULL: {Math.round(pullAmount * 100)}%</span>
              <span>•</span>
              <span>Aim Vector: {(aimOffset.x * 10).toFixed(1)}° X, {(aimOffset.y * 10).toFixed(1)}° Y</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Target Impact Close-up Callout & Landing Location Marker (During HIT) */}
      <AnimatePresence>
        {status === 'HIT' && lastHit && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-1/4 right-8 bg-black/80 backdrop-blur-md border-4 border-yellow-400 rounded-3xl p-4 shadow-2xl flex flex-col items-center gap-3 z-30"
          >
            <div className="text-xs font-bold text-yellow-300 uppercase tracking-wider">ARROW IMPACT LOCATION</div>
            
            {/* 2D Target Ring Graphic with Landing Arrow Pointer */}
            <div className="relative w-36 h-36 rounded-full border-4 border-amber-800 bg-amber-600 shadow-inner flex items-center justify-center overflow-hidden">
              {/* Concentric rings disc */}
              <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-black flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center">
                      <div className="w-4 h-4 rounded-full bg-yellow-400"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Red Pointer Marker pointing directly to where arrow landed */}
              <motion.div
                initial={{ scale: 2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', bounce: 0.6 }}
                style={{
                  left: `${hitMarkerX}%`,
                  top: `${hitMarkerY}%`,
                }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              >
                <div className="w-6 h-6 bg-red-600 border-2 border-white rounded-full flex items-center justify-center shadow-lg animate-bounce">
                  <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                </div>
              </motion.div>
            </div>

            {/* Score info badge */}
            <div className="text-center">
              <div className="text-2xl font-comic font-black text-yellow-400">
                {lastHit.isBullseye ? '🎯 BULLSEYE 10!' : `${lastHit.score} POINTS`}
              </div>
              <div className="text-xs font-nunito text-white/80">
                {(lastHit.distanceFromCenter * 100).toFixed(1)} cm from center
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hit Score Toast Banner */}
      <AnimatePresence>
        {lastHitText && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.7 }}
            animate={{ opacity: 1, y: 0, scale: 1.1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-yellow-500 to-amber-600 text-white font-comic font-bold text-3xl px-8 py-4 rounded-3xl shadow-2xl border-4 border-white/40 drop-shadow-xl text-center"
          >
            {lastHitText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Control & Status Panel */}
      <div className="flex items-end justify-between w-full">
        {/* Score Card */}
        <div className="bg-black/50 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-3 shadow-lg">
          <div className="text-xs font-bold text-white/70">TOTAL SCORE</div>
          <div className="text-3xl font-comic font-bold text-yellow-400">
            {levelScore} <span className="text-sm text-white/80">/ {levelConfig.targetRequiredScore}</span>
          </div>
        </div>

        {/* Drag to Aim Hint */}
        {status === 'PLAYING' && (
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="bg-black/40 backdrop-blur-md px-6 py-2 rounded-full border border-white/20 text-white font-comic text-sm tracking-wide shadow-md"
          >
            🎯 Drag & Hold anywhere to Aim!
          </motion.div>
        )}

        {/* Remaining Arrows Display */}
        <div className="bg-black/50 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-3 shadow-lg flex items-center gap-2">
          <div className="text-xs font-bold text-white/70 mr-1">ARROWS</div>
          {Array.from({ length: totalArrows }).map((_, idx) => (
            <div
              key={idx}
              className={`w-4 h-10 rounded-sm border transition-all ${
                idx < arrowsRemaining
                  ? 'bg-gradient-to-t from-red-600 to-amber-400 border-white shadow-[0_0_8px_rgba(245,158,11,0.8)]'
                  : 'bg-white/10 border-white/20 opacity-30'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
