import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Trophy, Flame, Target as TargetIcon, Award, ArrowLeft } from 'lucide-react';
import { useTargetArcheryStore } from '../store/gameStore';

interface GameOverProps {
  onBack: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({ onBack }) => {
  const score = useTargetArcheryStore((s) => s.score);
  const highScore = useTargetArcheryStore((s) => s.highScore);
  const maxCombo = useTargetArcheryStore((s) => s.maxCombo);
  const bullseyes = useTargetArcheryStore((s) => s.bullseyes);
  const hits = useTargetArcheryStore((s) => s.hits);
  const accuracy = useTargetArcheryStore((s) => s.accuracy);
  const resetGame = useTargetArcheryStore((s) => s.resetGame);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md font-comic select-none">
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-4 border-amber-500/60 rounded-3xl p-6 text-center text-white shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        {/* Top Glow Accent */}
        <div className="absolute -top-16 -left-16 w-48 h-48 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />

        <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300 drop-shadow-md mb-1">
          ROUND RESULT
        </h2>
        <p className="text-slate-400 font-nunito font-semibold text-sm mb-5">
          5 Arrow Shots Completed!
        </p>

        {/* Score Display Card */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 mb-5 shadow-inner">
          <div className="text-xs font-bold text-slate-400 tracking-wider mb-1">TOTAL SCORE</div>
          <div className="text-5xl font-black text-amber-400 drop-shadow-lg mb-1">
            {score}
          </div>
          {score >= highScore && score > 0 && (
            <div className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1 animate-pulse">
              <Trophy size={14} /> NEW HIGH SCORE!
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6 font-nunito text-left">
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 flex items-center gap-3">
            <TargetIcon size={24} className="text-emerald-400" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">TARGET HITS</div>
              <div className="text-lg font-bold text-white">{hits} / 5</div>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 flex items-center gap-3">
            <Trophy size={24} className="text-yellow-400" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">BULLSEYES</div>
              <div className="text-lg font-bold text-white">{bullseyes}</div>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 flex items-center gap-3">
            <Flame size={24} className="text-orange-500" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">BEST COMBO</div>
              <div className="text-lg font-bold text-white">{maxCombo}x</div>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 flex items-center gap-3">
            <Award size={24} className="text-cyan-400" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">ACCURACY</div>
              <div className="text-lg font-bold text-white">{accuracy}%</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={resetGame}
            className="w-full py-4 px-6 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xl rounded-full shadow-[0_10px_25px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2 transition-all active:scale-95 border-2 border-yellow-200"
          >
            <RotateCcw size={24} /> PLAY AGAIN
          </button>

          <button
            onClick={onBack}
            className="w-full py-3 px-6 bg-slate-800/70 hover:bg-slate-800 text-slate-300 font-semibold text-sm rounded-full transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft size={18} /> EXIT TO GAMES HUB
          </button>
        </div>
      </motion.div>
    </div>
  );
};
