import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RefreshCw, Car, Apple, Dog, Star, Heart, Umbrella, Moon, Sun, Plane, Cat, Search } from 'lucide-react';
import { playTap, playSuccess } from '../utils/audio';

const ICONS = [Car, Apple, Dog, Star, Heart, Umbrella, Moon, Sun, Plane, Cat];

const COLORS = [
  { id: 'red', hex: '#ef4444', name: 'RED' },
  { id: 'blue', hex: '#3b82f6', name: 'BLUE' },
  { id: 'green', hex: '#22c55e', name: 'GREEN' },
  { id: 'yellow', hex: '#eab308', name: 'YELLOW' },
  { id: 'purple', hex: '#a855f7', name: 'PURPLE' },
];

interface HuntItem {
  id: string;
  iconIndex: number;
  color: typeof COLORS[0];
  x: number;
  y: number;
  rotation: number;
  scale: number;
  found: boolean;
}

export default function ColorHunt() {
  const navigate = useNavigate();
  const [items, setItems] = useState<HuntItem[]>([]);
  const [targetColor, setTargetColor] = useState(COLORS[0]);
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const [gameOver, setGameOver] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const totalTargets = items.filter(i => i.color.id === targetColor.id).length;
  const foundTargets = items.filter(i => i.color.id === targetColor.id && i.found).length;

  const initGame = useCallback(() => {
    // Generate 30 random items
    const newItems: HuntItem[] = [];
    for (let i = 0; i < 30; i++) {
      newItems.push({
        id: `item-${i}`,
        iconIndex: Math.floor(Math.random() * ICONS.length),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        x: Math.random() * 80 + 10, // 10% to 90%
        y: Math.random() * 80 + 10, // 10% to 90%
        rotation: Math.random() * 360,
        scale: Math.random() * 0.5 + 1.5, // 1.5 to 2.0 scale
        found: false
      });
    }

    // Pick a target color that actually exists in the items (at least 2)
    const colorCounts: Record<string, number> = {};
    newItems.forEach(i => {
      colorCounts[i.color.id] = (colorCounts[i.color.id] || 0) + 1;
    });
    
    const validColors = COLORS.filter(c => colorCounts[c.id] >= 2);
    const chosenColor = validColors.length > 0 
      ? validColors[Math.floor(Math.random() * validColors.length)]
      : COLORS[0];

    setTargetColor(chosenColor);
    setItems(newItems);
    setGameOver(false);
    
    // reset mouse to middle to start
    setMousePos({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (items.length > 0 && totalTargets > 0 && foundTargets === totalTargets && !gameOver) {
      playSuccess();
      setGameOver(true);
    }
  }, [foundTargets, totalTargets, items, gameOver]);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handlePointerLeave = () => {
    // Move flashlight off screen
    setMousePos({ x: -1000, y: -1000 });
  };

  const handleItemClick = (item: HuntItem) => {
    if (gameOver || item.found) return;

    if (item.color.id === targetColor.id) {
      playTap();
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, found: true } : i));
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-900 overflow-hidden relative selection:bg-transparent">
      
      {/* Header (always visible above the dark) */}
      <div className="p-4 flex items-center justify-between z-20 pt-8 bg-slate-800 shadow-md">
        <button 
          onClick={() => navigate('/games')} 
          className="p-3 bg-slate-700 rounded-full text-white hover:bg-slate-600 active:scale-95 transition-all shadow-md"
        >
          <ArrowLeft size={32} />
        </button>
        <div className="flex flex-col items-center flex-1">
          <div className="text-xl font-nunito font-bold text-slate-300">SPY MISSION</div>
          <h1 className="text-3xl font-comic font-bold text-white bg-slate-900 px-6 py-2 rounded-full border border-slate-700 shadow-inner mt-1">
            Find <span style={{ color: targetColor.hex }}>{targetColor.name}</span>!
          </h1>
        </div>
        <div className="text-2xl font-nunito font-bold text-white bg-slate-700 px-4 py-3 rounded-xl border border-slate-600">
          {foundTargets} / {totalTargets || 0}
        </div>
      </div>

      {/* Interactive Game Area */}
      <div 
        ref={containerRef}
        className="flex-1 relative cursor-crosshair overflow-hidden touch-none bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] bg-slate-900"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerMove}
      >
        {/* Background Decorative Pattern */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(#475569 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>
        </div>

        {/* Hidden Items */}
        {items.map(item => {
          const Icon = ICONS[item.iconIndex];
          if (item.found) return null;
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: item.scale }}
              exit={{ opacity: 0, scale: 0 }}
              style={{
                position: 'absolute',
                left: `${item.x}%`,
                top: `${item.y}%`,
                rotate: item.rotation,
                color: item.color.hex,
                filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.5))'
              }}
              onClick={() => handleItemClick(item)}
              className="active:scale-90 transition-transform cursor-pointer"
            >
              <Icon size={48} strokeWidth={2.5} />
            </motion.div>
          );
        })}

        {/* Flashlight Overlay - The "Darkness" with a hole cut out */}
        <div 
          className="absolute inset-0 pointer-events-none z-10 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle 120px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(15, 23, 42, 0.98) 100%)`,
          }}
        />
        
        {/* Flashlight Rim Glow */}
        <div 
          className="absolute pointer-events-none z-10 rounded-full border-4 border-yellow-200/30 opacity-60 mix-blend-overlay"
          style={{
            left: mousePos.x - 120,
            top: mousePos.y - 120,
            width: 240,
            height: 240,
            boxShadow: 'inset 0 0 40px rgba(253, 224, 71, 0.2)'
          }}
        />

        {/* Game Over Overlay */}
        <AnimatePresence>
          {gameOver && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            >
              <motion.div 
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-slate-800 p-8 rounded-3xl shadow-2xl flex flex-col items-center border-4 border-purple-500 max-w-sm w-full text-center"
              >
                <div className="w-20 h-20 bg-purple-500 rounded-full flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(168,85,247,0.6)]">
                  <Search size={40} className="text-white" />
                </div>
                <h2 className="text-4xl font-comic font-bold text-white mb-2">Mission Accomplished!</h2>
                <div className="text-lg font-nunito text-slate-300 mb-8">
                  You found all the {targetColor.name} objects!
                </div>
                
                <button 
                  onClick={initGame}
                  className="w-full bg-purple-600 text-white text-2xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-purple-500 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <RefreshCw size={28} /> Play Again
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
