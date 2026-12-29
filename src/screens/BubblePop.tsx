import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { playSuccess, playTap } from '../utils/audio';

// Jungle-themed background and bubble colors
const COLORS = [
  { id: 'red', hex: '#ef4444', name: 'RED' },
  { id: 'blue', hex: '#3b82f6', name: 'BLUE' },
  { id: 'green', hex: '#22c55e', name: 'GREEN' },
  { id: 'yellow', hex: '#eab308', name: 'YELLOW' },
  { id: 'purple', hex: '#a855f7', name: 'PURPLE' },
];

interface Bubble {
  id: string;
  color: typeof COLORS[0];
  x: number;
  size: number;
  speed: number;
}

export default function BubblePop() {
  const navigate = useNavigate();
  const [score, setScore] = useState(0);
  const [targetColor, setTargetColor] = useState(COLORS[0]);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30); // 30 seconds game
  const [comboText, setComboText] = useState<{ text: string, id: number } | null>(null);
  
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const bubbleIdCounter = useRef(0);

  // Pick a new target color randomly
  const pickNewTarget = useCallback(() => {
    const nextColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    setTargetColor(nextColor);
    
    // Popup for new target
    const id = Date.now();
    setComboText({ text: `Pop ${nextColor.name}!`, id });
    setTimeout(() => {
      setComboText(prev => prev?.id === id ? null : prev);
    }, 1500);
  }, []);

  // Initialize Game
  useEffect(() => {
    pickNewTarget();
  }, [pickNewTarget]);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) {
      setGameOver(true);
      playSuccess();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // Spawn Bubbles
  useEffect(() => {
    if (gameOver) return;

    const spawnInterval = setInterval(() => {
      setBubbles(prev => {
        if (prev.length > 15) return prev; // Max bubbles on screen
        
        const newBubble: Bubble = {
          id: `bubble-${bubbleIdCounter.current++}`,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          x: Math.random() * 80 + 10, // 10% to 90% width
          size: Math.random() * 40 + 60, // 60px to 100px
          speed: Math.random() * 3 + 1, // 1s (fast) to 4s (slow) duration
        };
        return [...prev, newBubble];
      });
    }, 800);

    return () => clearInterval(spawnInterval);
  }, [gameOver]);

  // Clean up bubbles that go off screen
  useEffect(() => {
    if (gameOver) return;
    const cleanupInterval = setInterval(() => {
      setBubbles(prev => prev.slice(-20)); // Keep array from growing infinitely if they aren't unmounted properly
    }, 5000);
    return () => clearInterval(cleanupInterval);
  }, [gameOver]);

  const handlePop = (bubble: Bubble) => {
    if (gameOver) return;
    
    // Play sound
    playTap();

    // Check if correct
    if (bubble.color.id === targetColor.id) {
      const newScore = score + 10;
      setScore(newScore);
      
      if (newScore % 50 === 0 && newScore > 0) {
        const texts = ['Great!', 'Awesome!', 'Super!', 'Fantastic!', 'Brilliant!', 'Unstoppable!'];
        const text = texts[Math.floor(Math.random() * texts.length)];
        const id = Date.now();
        setComboText({ text, id });
        setTimeout(() => {
          setComboText(prev => prev?.id === id ? null : prev);
        }, 1500);
      }

      // Pick new target every 30 points
      if (newScore % 30 === 0) {
        pickNewTarget();
      }
    } else {
      setScore(s => Math.max(0, s - 5));
    }

    // Remove bubble
    setBubbles(prev => prev.filter(b => b.id !== bubble.id));
  };

  const restartGame = () => {
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    setBubbles([]);
    pickNewTarget();
  };

  return (
    <div className="w-full h-full flex flex-col bg-green-50 overflow-hidden relative selection:bg-transparent">
      {/* Jungle Background Elements */}
      <div className="absolute bottom-0 left-0 w-full h-1/3 bg-green-700/20 rounded-t-[100px] z-0"></div>
      <div className="absolute top-10 right-10 w-24 h-24 bg-yellow-400 rounded-full opacity-80 z-0"></div>
      {/* Decorative vines/leaves can go here */}

      {/* Header Info */}
      <div className="p-4 flex items-center justify-between z-10 pt-8 bg-green-600 shadow-md text-white rounded-b-3xl">
        <button 
          onClick={() => navigate('/games')} 
          className="p-3 bg-white/20 rounded-full hover:bg-white/30 active:scale-95 transition-all"
        >
          <ArrowLeft size={32} />
        </button>
        
        <div className="flex flex-col items-center flex-1">
          <div className="text-xl font-nunito font-bold opacity-90">Time: {timeLeft}s</div>
          <div className="text-3xl font-comic font-bold bg-white text-green-700 px-6 py-2 rounded-full shadow-inner mt-2">
            Pop <span style={{ color: targetColor.hex }}>{targetColor.name}</span>!
          </div>
        </div>

        <div className="text-3xl font-comic font-bold bg-white/20 px-6 py-3 rounded-2xl border-2 border-white/30">
          ⭐ {score}
        </div>
      </div>

      {/* Game Area */}
      <div ref={gameAreaRef} className="flex-1 relative z-10 overflow-hidden cursor-crosshair">
        <AnimatePresence>
          {comboText && !gameOver && (
            <motion.div
              key={comboText.id}
              initial={{ scale: 0.5, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.5, opacity: 0, y: -20 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
            >
              <span className="text-6xl md:text-8xl font-comic font-bold text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]" style={{ WebkitTextStroke: '2px #ec4899' }}>
                {comboText.text}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {!gameOver && bubbles.map((bubble) => (
            <motion.div
              key={bubble.id}
              initial={{ y: '100vh', opacity: 0, scale: 0.5 }}
              animate={{ y: '-20vh', opacity: 1, scale: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ 
                duration: bubble.speed, 
                ease: 'linear',
                opacity: { duration: 0.2 },
                scale: { duration: 0.2 }
              }}
              onAnimationComplete={() => {
                setBubbles(prev => prev.filter(b => b.id !== bubble.id));
              }}
              onPointerDown={(e) => {
                e.preventDefault();
                handlePop(bubble);
              }}
              className="absolute shadow-lg rounded-full flex items-center justify-center border-4 border-white/50 backdrop-blur-sm"
              style={{
                left: `${bubble.x}%`,
                width: bubble.size,
                height: bubble.size,
                backgroundColor: `${bubble.color.hex}99`, // transparent hex
                touchAction: 'none'
              }}
            >
              <div className="w-1/3 h-1/3 bg-white/40 rounded-full absolute top-2 left-2 blur-[2px]"></div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Game Over Overlay */}
        <AnimatePresence>
          {gameOver && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center z-50"
            >
              <motion.div 
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center border-8 border-green-500 max-w-sm w-full mx-4"
              >
                <h2 className="text-5xl font-comic font-bold text-slate-800 mb-2">Time's Up!</h2>
                <div className="text-2xl font-nunito text-slate-600 mb-6">You scored</div>
                <div className="text-7xl font-comic font-bold text-green-500 mb-8">{score}</div>
                
                <button 
                  onClick={restartGame}
                  className="w-full bg-green-500 text-white text-2xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-green-600 active:scale-95 transition-all flex items-center justify-center gap-3"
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
