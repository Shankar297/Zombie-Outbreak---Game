import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RefreshCw, Star, Hexagon, Circle, Square, Triangle, Sparkles } from 'lucide-react';
import { playTap, playSuccess } from '../utils/audio';

const SHAPES = [Star, Hexagon, Circle, Square, Triangle];
const COLORS = [
  '#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#ec4899'
];
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const NUMBERS = '123456789'.split('');

type ItemType = 'shape' | 'letter' | 'number';

interface MemoryItem {
  id: string;
  type: ItemType;
  value: any; // character or icon component
  color: string;
  isPlaced: boolean;
}

export default function MemoryGame() {
  const navigate = useNavigate();
  
  const [gameState, setGameState] = useState<'MEMORIZE' | 'RECALL' | 'SUCCESS'>('MEMORIZE');
  const [timeLeft, setTimeLeft] = useState(5);
  
  const [sequence, setSequence] = useState<MemoryItem[]>([]);
  const [shuffledOptions, setShuffledOptions] = useState<MemoryItem[]>([]);
  const [slots, setSlots] = useState<(MemoryItem | null)[]>([]);
  
  const [isError, setIsError] = useState(false);

  // Generate sequence
  const initGame = useCallback(() => {
    const newSequence: MemoryItem[] = [];
    const itemCount = 4; // Let's start with 4 items

    for (let i = 0; i < itemCount; i++) {
      const typeRand = Math.random();
      let type: ItemType = 'shape';
      let value: any = SHAPES[0];
      
      if (typeRand < 0.33) {
        type = 'letter';
        value = LETTERS[Math.floor(Math.random() * LETTERS.length)];
      } else if (typeRand < 0.66) {
        type = 'number';
        value = NUMBERS[Math.floor(Math.random() * NUMBERS.length)];
      } else {
        type = 'shape';
        value = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      }

      newSequence.push({
        id: `item-${i}-${Date.now()}`,
        type,
        value,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        isPlaced: false,
      });
    }

    setSequence(newSequence);
    // Shuffle the options
    const shuffled = [...newSequence].sort(() => Math.random() - 0.5);
    setShuffledOptions(shuffled);
    setSlots(Array(itemCount).fill(null));
    
    setGameState('MEMORIZE');
    setTimeLeft(5);
    setIsError(false);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  // Memorize Timer
  useEffect(() => {
    if (gameState === 'MEMORIZE') {
      if (timeLeft > 0) {
        const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
        return () => clearTimeout(timer);
      } else {
        setGameState('RECALL');
      }
    }
  }, [gameState, timeLeft]);

  // Check sequence when slots are full
  useEffect(() => {
    if (gameState === 'RECALL') {
      const isFull = slots.every(s => s !== null);
      if (isFull) {
        // Verify
        const isCorrect = slots.every((s, idx) => s && s.id === sequence[idx].id);
        if (isCorrect) {
          playSuccess();
          setGameState('SUCCESS');
        } else {
          // Wrong sequence, reset after a short delay
          setIsError(true);
          setTimeout(() => {
            setSlots(Array(sequence.length).fill(null));
            setShuffledOptions(prev => prev.map(p => ({ ...p, isPlaced: false })));
            setIsError(false);
          }, 1000);
        }
      }
    }
  }, [slots, gameState, sequence]);

  const handleOptionClick = (item: MemoryItem) => {
    if (gameState !== 'RECALL' || item.isPlaced || isError) return;

    playTap();
    // Find first empty slot
    const emptyIndex = slots.findIndex(s => s === null);
    if (emptyIndex !== -1) {
      const newSlots = [...slots];
      newSlots[emptyIndex] = item;
      setSlots(newSlots);

      setShuffledOptions(prev => 
        prev.map(p => p.id === item.id ? { ...p, isPlaced: true } : p)
      );
    }
  };

  const handleSlotClick = (slotItem: MemoryItem | null, index: number) => {
    if (gameState !== 'RECALL' || !slotItem || isError) return;
    
    playTap();
    // Remove from slot
    const newSlots = [...slots];
    newSlots[index] = null;
    setSlots(newSlots);

    // Return to options
    setShuffledOptions(prev => 
      prev.map(p => p.id === slotItem.id ? { ...p, isPlaced: false } : p)
    );
  };

  const renderItemContent = (item: MemoryItem) => {
    if (item.type === 'shape') {
      const Icon = item.value;
      return <Icon size={50} color="white" fill="white" />;
    } else {
      return <span className="text-5xl font-comic font-bold text-white">{item.value}</span>;
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-pink-50 overflow-hidden relative selection:bg-transparent">
      {/* Header */}
      <div className="p-4 flex items-center justify-between z-10 pt-8 bg-white/60 shadow-sm backdrop-blur-md">
        <button 
          onClick={() => navigate('/games')} 
          className="p-3 bg-white rounded-full text-pink-600 shadow-md hover:bg-slate-50 active:scale-95 transition-all"
        >
          <ArrowLeft size={32} />
        </button>
        <div className="flex flex-col items-center flex-1">
          <h1 className="text-3xl font-comic font-bold text-pink-700 drop-shadow-sm">
            Memory Match!
          </h1>
        </div>
        <div className="w-14" /> {/* Spacer */}
      </div>

      {/* Main Game Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 z-10 relative">
        
        {/* State: MEMORIZE */}
        <AnimatePresence mode="wait">
          {gameState === 'MEMORIZE' && (
            <motion.div 
              key="memorize"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2, filter: 'blur(10px)' }}
              className="flex flex-col items-center"
            >
              <h2 className="text-4xl font-nunito font-bold text-slate-700 mb-8 bg-white px-8 py-3 rounded-full shadow-lg border-4 border-pink-200">
                Memorize! <span className="text-pink-600 font-black ml-2">{timeLeft}s</span>
              </h2>
              <div className="flex gap-4 p-6 bg-white/50 rounded-3xl backdrop-blur-sm border-4 border-white">
                {sequence.map((item) => (
                  <motion.div 
                    key={item.id}
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="w-24 h-24 rounded-2xl flex items-center justify-center shadow-xl border-4 border-white/50"
                    style={{ backgroundColor: item.color, boxShadow: `0 10px 15px -3px ${item.color}40` }}
                  >
                    {renderItemContent(item)}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* State: RECALL */}
          {gameState === 'RECALL' && (
            <motion.div 
              key="recall"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center w-full max-w-2xl"
            >
              <h2 className="text-3xl font-nunito font-bold text-slate-700 mb-8 bg-white px-8 py-2 rounded-full shadow-md border-2 border-blue-200">
                Put them in order!
              </h2>

              {/* Slots */}
              <motion.div 
                className="flex gap-4 mb-16 p-6 bg-blue-100/50 rounded-3xl border-4 border-blue-200/50"
                animate={isError ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
              >
                {slots.map((slot, idx) => (
                  <div 
                    key={`slot-${idx}`} 
                    onClick={() => handleSlotClick(slot, idx)}
                    className={`w-24 h-24 rounded-2xl border-4 border-dashed border-blue-300 flex items-center justify-center transition-all ${slot ? 'cursor-pointer scale-105 border-solid' : 'bg-white/40'}`}
                    style={slot ? { backgroundColor: slot.color, borderColor: 'white', boxShadow: `0 10px 15px -3px ${slot.color}40` } : {}}
                  >
                    {slot && (
                      <motion.div layoutId={`item-${slot.id}`}>
                        {renderItemContent(slot)}
                      </motion.div>
                    )}
                  </div>
                ))}
              </motion.div>

              {/* Options */}
              <div className="flex gap-4 flex-wrap justify-center p-6 bg-white rounded-3xl shadow-lg border-4 border-slate-100 w-full">
                {shuffledOptions.map(item => (
                  <div key={item.id} className="w-24 h-24 relative">
                    {!item.isPlaced && (
                      <motion.div
                        layoutId={`item-${item.id}`}
                        onClick={() => handleOptionClick(item)}
                        className="w-full h-full rounded-2xl flex items-center justify-center cursor-pointer shadow-lg border-4 border-white hover:scale-105 active:scale-95 transition-transform"
                        style={{ backgroundColor: item.color, boxShadow: `0 10px 15px -3px ${item.color}40` }}
                      >
                        {renderItemContent(item)}
                      </motion.div>
                    )}
                    {/* Placeholder when dragged/placed */}
                    {item.isPlaced && (
                      <div className="w-full h-full rounded-2xl bg-slate-100 border-4 border-slate-200" />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Success Overlay */}
      <AnimatePresence>
        {gameState === 'SUCCESS' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            {/* Celebration Sparks background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, rotate: 0 }}
                  animate={{ 
                    scale: [0, 1.5, 0], 
                    rotate: 180,
                    x: (Math.random() - 0.5) * 500,
                    y: (Math.random() - 0.5) * 500
                  }}
                  transition={{ duration: 2, repeat: Infinity, delay: Math.random() * 2 }}
                  className="absolute"
                >
                  <Sparkles size={40} className="text-yellow-400" />
                </motion.div>
              ))}
            </div>

            <motion.div 
              initial={{ scale: 0.5, y: 100 }}
              animate={{ scale: 1, y: 0, rotate: [-2, 2, -2, 2, 0] }}
              transition={{ type: 'spring', bounce: 0.6, duration: 0.8 }}
              className="bg-gradient-to-br from-pink-400 to-purple-500 p-10 rounded-[3rem] shadow-2xl flex flex-col items-center border-8 border-white max-w-md w-full text-center relative"
            >
              <div className="absolute -top-12 -right-12 text-yellow-300">
                <Star size={80} fill="currentColor" className="animate-spin-slow" />
              </div>

              <h2 className="text-5xl font-comic font-black text-white mb-4 drop-shadow-lg">
                You are Amazing!
              </h2>
              <div className="text-xl font-nunito font-bold text-white/90 mb-8">
                You remembered the whole sequence perfectly!
              </div>
              
              <button 
                onClick={initGame}
                className="w-full bg-yellow-400 text-yellow-900 text-2xl font-black font-nunito py-4 rounded-full shadow-xl hover:bg-yellow-300 active:scale-95 transition-all flex items-center justify-center gap-3 border-4 border-yellow-200"
              >
                <RefreshCw size={28} /> Play Again!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
