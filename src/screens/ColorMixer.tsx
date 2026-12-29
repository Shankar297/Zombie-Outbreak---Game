import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getNearestColorName, mixColors } from '../utils/colors';
import { speakMixResult, playSuccess, playTap } from '../utils/audio';
import ColorPalette from '../components/ColorPalette';

export default function ColorMixer() {
  const navigate = useNavigate();
  const [slot1, setSlot1] = useState<string | null>(null);
  const [slot2, setSlot2] = useState<string | null>(null);
  const [result, setResult] = useState<{ hex: string; name: string } | null>(null);
  const [isMixing, setIsMixing] = useState(false);

  // We use a dummy active color just so the palette knows what to highlight.
  // Actually, we don't really want to highlight a single color, but it's fine.
  const [activeColor, setActiveColor] = useState<string>('#FFFFFF');

  const handleColorSelect = (hex: string) => {
    playTap();
    setActiveColor(hex);
    if (!slot1) {
      setSlot1(hex);
    } else if (!slot2) {
      setSlot2(hex);
      handleMix(slot1, hex);
    } else {
      // Reset and start new mix
      setSlot1(hex);
      setSlot2(null);
      setResult(null);
    }
  };

  const handleMix = (c1Hex: string, c2Hex: string) => {
    setIsMixing(true);
    const c1Name = getNearestColorName(c1Hex);
    const c2Name = getNearestColorName(c2Hex);
    
    setTimeout(() => {
      const mixResult = mixColors(c1Name, c2Name);
      if (mixResult) {
        setResult(mixResult);
        speakMixResult(c1Name, c2Name, mixResult.name);
        playSuccess();
      } else {
        // Fallback for unknown mix: just average them
        const r1 = parseInt(c1Hex.slice(1,3), 16);
        const g1 = parseInt(c1Hex.slice(3,5), 16);
        const b1 = parseInt(c1Hex.slice(5,7), 16);
        
        const r2 = parseInt(c2Hex.slice(1,3), 16);
        const g2 = parseInt(c2Hex.slice(3,5), 16);
        const b2 = parseInt(c2Hex.slice(5,7), 16);
        
        const rM = Math.floor((r1 + r2) / 2).toString(16).padStart(2, '0');
        const gM = Math.floor((g1 + g2) / 2).toString(16).padStart(2, '0');
        const bM = Math.floor((b1 + b2) / 2).toString(16).padStart(2, '0');
        
        const hex = `#${rM}${gM}${bM}`;
        const name = getNearestColorName(hex);
        
        setResult({ hex, name });
        speakMixResult(c1Name, c2Name, name);
        playSuccess();
      }
      setIsMixing(false);
    }, 1000);
  };

  const clearMix = () => {
    playTap();
    setSlot1(null);
    setSlot2(null);
    setResult(null);
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50">
      <div className="p-4 bg-white shadow-sm flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/home')} className="p-3 bg-slate-100 rounded-full text-slate-700 active:scale-95">
            <ArrowLeft size={28} />
          </button>
          <h1 className="text-2xl font-comic font-bold text-slate-800">Color Mixer</h1>
        </div>
        <button onClick={clearMix} className="p-3 bg-slate-100 rounded-full text-slate-700 active:scale-95 flex items-center gap-2 px-4 font-bold font-nunito">
          <RefreshCw size={24} /> Clear
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-12">
        <div className="flex items-center justify-center gap-4 sm:gap-8">
          {/* Slot 1 */}
          <div className="flex flex-col items-center gap-4">
            <div 
              className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-8 border-white shadow-xl flex items-center justify-center bg-slate-200 transition-colors"
              style={{ backgroundColor: slot1 || undefined }}
            >
              {!slot1 && <span className="text-slate-400 font-bold text-4xl">?</span>}
            </div>
            <span className="font-comic font-bold text-xl text-slate-700">
              {slot1 ? getNearestColorName(slot1) : 'Color 1'}
            </span>
          </div>

          <span className="text-4xl sm:text-6xl font-bold text-slate-400">+</span>

          {/* Slot 2 */}
          <div className="flex flex-col items-center gap-4">
            <div 
              className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-8 border-white shadow-xl flex items-center justify-center bg-slate-200 transition-colors"
              style={{ backgroundColor: slot2 || undefined }}
            >
              {!slot2 && <span className="text-slate-400 font-bold text-4xl">?</span>}
            </div>
            <span className="font-comic font-bold text-xl text-slate-700">
              {slot2 ? getNearestColorName(slot2) : 'Color 2'}
            </span>
          </div>

          <span className="text-4xl sm:text-6xl font-bold text-slate-400">=</span>

          {/* Result Slot */}
          <div className="flex flex-col items-center gap-4 relative">
            <AnimatePresence>
              {isMixing && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 1, rotate: 360 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="absolute inset-0 m-auto w-32 h-32 flex items-center justify-center text-6xl pointer-events-none"
                >
                  ✨
                </motion.div>
              )}
            </AnimatePresence>
            
            <motion.div 
              animate={result ? { scale: [1, 1.2, 1] } : {}}
              className="w-32 h-32 sm:w-48 sm:h-48 rounded-[3rem] border-8 border-white shadow-2xl flex items-center justify-center bg-slate-200 transition-colors"
              style={{ backgroundColor: result?.hex || undefined }}
            >
              {!result && !isMixing && <span className="text-slate-400 font-bold text-5xl">?</span>}
            </motion.div>
            <span className="font-comic font-bold text-2xl text-slate-800">
              {result ? result.name : 'Magic Color'}
            </span>
          </div>
        </div>

        {!slot1 && (
          <h2 className="text-2xl font-nunito text-slate-500 animate-pulse mt-8 text-center">
            Pick two colors from below to mix them!
          </h2>
        )}
      </div>

      <div className="bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.05)] w-full min-h-[140px] flex items-center justify-center z-10">
        <ColorPalette activeColor={activeColor} onColorSelect={handleColorSelect} />
      </div>
    </div>
  );
}
