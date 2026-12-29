import React from 'react';
import { Play, Pause, Square, RotateCcw, Zap, Sparkles, Volume2, Save, VolumeX } from 'lucide-react';
import { useAnimationStore } from '../../store/useAnimationStore';
import { useSettingsStore } from '../../store/useSettingsStore';

interface Props {
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onReplay: () => void;
  onSave: () => void;
  onToggleEffects: () => void;
}

export const AnimationToolbar: React.FC<Props> = ({
  onPlay, onPause, onStop, onReplay, onSave, onToggleEffects
}) => {
  const { isPlaying, playbackSpeed, setPlaybackSpeed } = useAnimationStore();
  const { soundEnabled, toggleSound } = useSettingsStore();

  const handleSpeedToggle = () => {
    const speeds = [0.5, 1, 1.5, 2];
    const nextIndex = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
    setPlaybackSpeed(speeds[nextIndex]);
  };

  return (
    <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl px-3 sm:px-8 py-2 sm:py-4 rounded-full sm:rounded-[3rem] shadow-2xl border-2 sm:border-4 border-white/50 flex items-center gap-2 sm:gap-6 z-50 w-[95%] sm:w-auto justify-center overflow-x-auto no-scrollbar">
      
      {/* Play / Pause */}
      <button 
        onClick={isPlaying ? onPause : onPlay}
        className={`w-12 h-12 sm:w-20 sm:h-20 shrink-0 rounded-full flex items-center justify-center text-white shadow-lg transition-transform active:scale-95 ${isPlaying ? 'bg-orange-500' : 'bg-green-500'}`}
      >
        {isPlaying ? <Pause size={24} className="sm:w-10 sm:h-10" /> : <Play size={24} className="ml-1 sm:ml-2 sm:w-10 sm:h-10" />}
      </button>

      {/* Stop */}
      <button onClick={onStop} className="p-2 sm:p-4 shrink-0 rounded-full bg-red-100 text-red-500 hover:bg-red-200 transition-colors">
        <Square size={20} className="sm:w-7 sm:h-7" />
      </button>

      {/* Replay */}
      <button onClick={onReplay} className="p-2 sm:p-4 shrink-0 rounded-full bg-blue-100 text-blue-500 hover:bg-blue-200 transition-colors">
        <RotateCcw size={20} className="sm:w-7 sm:h-7" />
      </button>

      <div className="w-px h-8 sm:h-12 bg-slate-200 mx-1 sm:mx-2 shrink-0"></div>

      {/* Speed */}
      <button onClick={handleSpeedToggle} className="flex flex-col items-center justify-center w-12 h-12 sm:w-16 sm:h-16 shrink-0 rounded-full bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition-colors font-bold">
        <Zap size={16} className="sm:w-5 sm:h-5" />
        <span className="text-[10px] sm:text-sm mt-0.5 sm:mt-1">{playbackSpeed}x</span>
      </button>

      {/* Effects */}
      <button onClick={onToggleEffects} className="p-2 sm:p-4 shrink-0 rounded-full bg-purple-100 text-purple-500 hover:bg-purple-200 transition-colors">
        <Sparkles size={20} className="sm:w-7 sm:h-7" />
      </button>

      {/* Sound */}
      <button onClick={() => toggleSound()} className="p-2 sm:p-4 shrink-0 rounded-full bg-teal-100 text-teal-500 hover:bg-teal-200 transition-colors">
        {soundEnabled ? <Volume2 size={20} className="sm:w-7 sm:h-7" /> : <VolumeX size={20} className="sm:w-7 sm:h-7" />}
      </button>

      {/* Save is now in top bar on mobile, but keep here for desktop or hide on mobile */}
      <button onClick={onSave} className="hidden sm:block p-2 sm:p-4 shrink-0 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors">
        <Save size={20} className="sm:w-7 sm:h-7" />
      </button>

    </div>
  );
};
