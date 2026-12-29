import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CloudRain, Snowflake, Sparkles } from 'lucide-react';
import { useAnimationStore } from '../../store/useAnimationStore';
import { SoundManager } from '../../engine/SoundManager';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  particleEngine: any;
}

export const EffectsModal: React.FC<Props> = ({ isOpen, onClose, particleEngine }) => {
  const { activeEffect, setActiveEffect } = useAnimationStore();

  const handleSelect = (effect: string | null) => {
    setActiveEffect(effect);
    particleEngine?.setEffect(effect);
    SoundManager.playPop();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white rounded-[3rem] p-8 max-w-lg w-full mx-4 shadow-2xl relative"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-3xl font-comic font-bold text-center mb-8 text-slate-800">Choose Magic Effect!</h2>

            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => handleSelect('none')}
                className={`p-6 rounded-3xl flex flex-col items-center justify-center border-4 transition-all ${!activeEffect || activeEffect === 'none' ? 'border-blue-500 bg-blue-50' : 'border-slate-100 bg-slate-50 hover:border-blue-300'}`}
              >
                <div className="w-16 h-16 rounded-full bg-slate-200 mb-4" />
                <span className="font-comic text-xl font-bold text-slate-600">None</span>
              </button>

              <button 
                onClick={() => handleSelect('rain')}
                className={`p-6 rounded-3xl flex flex-col items-center justify-center border-4 transition-all ${activeEffect === 'rain' ? 'border-blue-500 bg-blue-50' : 'border-slate-100 bg-slate-50 hover:border-blue-300'}`}
              >
                <CloudRain size={64} className="text-blue-400 mb-4" />
                <span className="font-comic text-xl font-bold text-slate-600">Rain</span>
              </button>

              <button 
                onClick={() => handleSelect('snow')}
                className={`p-6 rounded-3xl flex flex-col items-center justify-center border-4 transition-all ${activeEffect === 'snow' ? 'border-blue-500 bg-blue-50' : 'border-slate-100 bg-slate-50 hover:border-blue-300'}`}
              >
                <Snowflake size={64} className="text-sky-300 mb-4" />
                <span className="font-comic text-xl font-bold text-slate-600">Snow</span>
              </button>

              <button 
                onClick={() => handleSelect('magic')}
                className={`p-6 rounded-3xl flex flex-col items-center justify-center border-4 transition-all ${activeEffect === 'magic' ? 'border-blue-500 bg-blue-50' : 'border-slate-100 bg-slate-50 hover:border-blue-300'}`}
              >
                <Sparkles size={64} className="text-purple-400 mb-4" />
                <span className="font-comic text-xl font-bold text-slate-600">Magic</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
