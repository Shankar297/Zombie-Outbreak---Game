import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Lock } from 'lucide-react';
import { COLOR_DICTIONARY, getNearestColorName } from '../utils/colors';
import { speakColorName, playSuccess, playTap } from '../utils/audio';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from './UnlockModal';

interface ColorPaletteProps {
  activeColor: string;
  onColorSelect: (hex: string) => void;
}

export default function ColorPalette({ activeColor, onColorSelect }: ColorPaletteProps) {
  const [activeName, setActiveName] = useState('Red');
  const [sparkleId, setSparkleId] = useState<string | null>(null);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const { isPremium } = useSubscriptionStore();

  useEffect(() => {
    // When activeColor changes externally, update name but don't play sound
    setActiveName(getNearestColorName(activeColor));
  }, [activeColor]);

  const handleSelect = (hex: string, name: string, isLocked: boolean) => {
    if (isLocked) {
      playTap();
      setShowUnlockModal(true);
      return;
    }
    onColorSelect(hex);
    setActiveName(name);
    setSparkleId(hex); // trigger sparkle
    playSuccess();
    speakColorName(name);
    
    setTimeout(() => {
      setSparkleId(null);
    }, 1000);
  };

  return (
    <div className="flex flex-col items-center w-full pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-4">
      {/* Active Color Display Prominent */}
      <div className="h-14 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeColor}
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            className="px-6 py-2 rounded-full shadow-md border-4 border-slate-100 flex items-center gap-3 z-20 bg-white"
          >
            <div className="w-6 h-6 rounded-full shadow-inner" style={{ backgroundColor: activeColor }} />
            <span className="font-comic font-bold text-lg text-slate-800">{activeName}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative w-full flex items-center">
        <div className="flex gap-4 overflow-x-auto w-full px-8 py-4 no-scrollbar scroll-smooth">

        {COLOR_DICTIONARY.map((c, index) => {
          const isActive = activeColor.toLowerCase() === c.hex.toLowerCase();
          const isSparkling = sparkleId === c.hex;
          const isLocked = !isPremium && index >= 5;

          return (
            <div key={c.hex} className="flex flex-col items-center gap-2 relative">
              <button
                onClick={() => handleSelect(c.hex, c.name, isLocked)}
                className={`relative w-16 h-16 rounded-full shadow-md border-4 transition-all duration-300 ${
                  isActive ? 'scale-125 border-slate-300 z-10 shadow-xl' : 'border-white hover:scale-110'
                } ${isLocked ? 'opacity-50 grayscale' : ''}`}
                style={{ backgroundColor: c.hex }}
              >
                {isLocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full pointer-events-none">
                    <Lock size={24} className="text-white drop-shadow-md" />
                  </div>
                )}
                {/* Sparkle Effect */}
                {isSparkling && !isLocked && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5, rotate: 0 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5], rotate: 180 }}
                    transition={{ duration: 0.8 }}
                    className="absolute -inset-4 pointer-events-none text-3xl"
                  >
                    ✨
                  </motion.div>
                )}
              </button>
              <span className={`font-nunito font-bold text-sm transition-colors whitespace-nowrap ${isActive ? 'text-primary' : 'text-slate-500'}`}>
                {c.name}
              </span>
            </div>
          );
        })}
        </div>
        
        {/* Mobile swipe indicator */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none bg-white/95 px-3 py-2 rounded-full shadow-md md:hidden animate-pulse flex items-center justify-center border border-slate-200">
          <span className="text-xs font-nunito font-bold text-slate-500 mr-1">Swipe for more color</span>
          <ChevronRight size={16} className="text-slate-500" />
        </div>
      </div>
      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
