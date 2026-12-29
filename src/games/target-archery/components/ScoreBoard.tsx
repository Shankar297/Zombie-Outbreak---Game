import React from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Pause, Play, Trophy, Flame, ArrowLeft, Target as TargetIcon } from 'lucide-react';
import { useTargetArcheryStore } from '../store/gameStore';

interface ScoreBoardProps {
  onBack: () => void;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({ onBack }) => {
  const score = useTargetArcheryStore((s) => s.score);
  const highScore = useTargetArcheryStore((s) => s.highScore);
  const combo = useTargetArcheryStore((s) => s.combo);
  const shots = useTargetArcheryStore((s) => s.shots);
  const isMuted = useTargetArcheryStore((s) => s.isMuted);
  const toggleMute = useTargetArcheryStore((s) => s.toggleMute);
  const gameState = useTargetArcheryStore((s) => s.gameState);
  const pauseGame = useTargetArcheryStore((s) => s.pauseGame);
  const resumeGame = useTargetArcheryStore((s) => s.resumeGame);

  const totalShots = 5;
  const remainingShots = Math.max(0, totalShots - shots);

  return (
    <div className="w-full flex items-center justify-between p-4 z-30 pointer-events-auto select-none">
      {/* Back Button & Score Display */}
      <div className="flex items-center gap-2">
        <button
          onClick={onBack}
          className="p-3 bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md border border-slate-700/60 text-slate-200 rounded-full shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={22} />
        </button>

        <div className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 rounded-2xl px-4 py-2 shadow-xl">
          <div>
            <div className="text-[10px] font-bold text-slate-400 tracking-wider">SCORE</div>
            <div className="text-3xl font-comic font-black text-amber-400 drop-shadow-md">
              {score}
            </div>
          </div>

          <div className="h-8 w-[1px] bg-slate-700/80" />

          <div className="flex items-center gap-1.5">
            <Trophy className="text-amber-500" size={18} />
            <div>
              <div className="text-[10px] font-bold text-slate-400">BEST</div>
              <div className="text-lg font-comic font-bold text-slate-200">
                {highScore}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Center: 5 Arrow Chances Pill */}
      <div className="flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-full px-3.5 py-1.5 shadow-xl">
        <span className="text-[10px] font-mono font-bold text-slate-300 mr-1 hidden sm:inline">
          SHOTS ({remainingShots}/5)
        </span>
        {[1, 2, 3, 4, 5].map((index) => {
          const isAvailable = index <= remainingShots;
          return (
            <div
              key={index}
              className={`p-0.5 rounded-full transition-all ${
                isAvailable
                  ? 'text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,1)] scale-110'
                  : 'text-slate-700 opacity-30 scale-90'
              }`}
            >
              <TargetIcon size={18} />
            </div>
          );
        })}
      </div>

      {/* Top Right: Combo Pill & Controls */}
      <div className="flex items-center gap-2">
        {combo > 1 && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.05, opacity: 1 }}
            className="hidden md:flex bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-comic font-black text-sm px-3 py-1 rounded-full shadow-lg items-center gap-1 border border-yellow-300"
          >
            <Flame size={16} className="fill-slate-950 text-slate-950 animate-bounce" />
            <span>{combo}x</span>
          </motion.div>
        )}

        <button
          onClick={toggleMute}
          className="p-3 bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md border border-slate-700/60 text-slate-200 rounded-full shadow-md transition-all active:scale-95"
        >
          {isMuted ? <VolumeX size={22} className="text-red-400" /> : <Volume2 size={22} className="text-emerald-400" />}
        </button>

        {gameState === 'PLAYING' ? (
          <button
            onClick={pauseGame}
            className="p-3 bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md border border-slate-700/60 text-slate-200 rounded-full shadow-md transition-all active:scale-95"
          >
            <Pause size={22} />
          </button>
        ) : (
          <button
            onClick={resumeGame}
            className="p-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-full shadow-md transition-all active:scale-95"
          >
            <Play size={22} fill="currentColor" />
          </button>
        )}
      </div>
    </div>
  );
};
