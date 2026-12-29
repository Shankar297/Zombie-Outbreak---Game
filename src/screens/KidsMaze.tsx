import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Settings2, Star, Lightbulb, Clock, Lock, Map, Play, ShoppingCart, CircleDollarSign } from 'lucide-react';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import { playSuccess } from '../utils/audio';
import { playErrorSound, playNote } from '../utils/synth';
import { generateMaze, solveMaze, type Cell } from '../utils/mazeGenerator';
import { useMazeProgress, type MazeCharacterId, type MazeThemeId, type MazeShapeId, type Difficulty } from '../store/useMazeProgress';

const SIZES: Record<string, number> = {
  easy: 5,
  medium: 10,
  hard: 15,
  expert: 20,
  master: 25,
  legend: 30,
  mythic: 35,
  godlike: 40
};

const DIFFICULTY_ORDER: string[] = ['easy', 'medium', 'hard', 'expert', 'master', 'legend', 'mythic', 'godlike'];

const CHARACTERS: { id: MazeCharacterId, emoji: string, cost: number, name: string }[] = [
  { id: 'monkey', emoji: '🐒', cost: 0, name: 'Monkey' },
  { id: 'boy', emoji: '👦', cost: 100, name: 'Boy' },
  { id: 'girl', emoji: '👧', cost: 100, name: 'Girl' },
  { id: 'bunny', emoji: '🐰', cost: 50, name: 'Bunny' },
  { id: 'panda', emoji: '🐼', cost: 100, name: 'Panda' },
  { id: 'dino', emoji: '🦖', cost: 200, name: 'Dino' },
  { id: 'robot', emoji: '🤖', cost: 500, name: 'Robot' },
  { id: 'alien', emoji: '👽', cost: 200, name: 'Alien' },
  { id: 'ghost', emoji: '👻', cost: 300, name: 'Ghost' },
  { id: 'ninja', emoji: '🥷', cost: 300, name: 'Ninja' },
  { id: 'superhero', emoji: '🦸', cost: 500, name: 'Hero' },
  { id: 'mage', emoji: '🧙', cost: 500, name: 'Mage' },
  { id: 'fairy', emoji: '🧚', cost: 400, name: 'Fairy' },
  { id: 'vampire', emoji: '🧛', cost: 600, name: 'Vampire' },
  { id: 'mermaid', emoji: '🧜', cost: 450, name: 'Mermaid' },
  { id: 'zombie', emoji: '🧟', cost: 150, name: 'Zombie' },
  { id: 'astronaut', emoji: '👨‍🚀', cost: 800, name: 'Astronaut' },
  { id: 'clown', emoji: '🤡', cost: 250, name: 'Clown' },
  { id: 'cowboy', emoji: '🤠', cost: 350, name: 'Cowboy' },
  { id: 'unicorn', emoji: '🦄', cost: 1000, name: 'Unicorn' },
  { id: 'dragon', emoji: '🐉', cost: 1200, name: 'Dragon' },
  { id: 'tiger', emoji: '🐯', cost: 250, name: 'Tiger' },
  { id: 'lion', emoji: '🦁', cost: 300, name: 'Lion' },
  { id: 'frog', emoji: '🐸', cost: 50, name: 'Frog' },
  { id: 'fox', emoji: '🦊', cost: 400, name: 'Fox' },
  { id: 'cat', emoji: '🐱', cost: 200, name: 'Cat' },
  { id: 'dog', emoji: '🐶', cost: 150, name: 'Dog' },
  { id: 'bear', emoji: '🐻', cost: 350, name: 'Bear' },
  { id: 'koala', emoji: '🐨', cost: 400, name: 'Koala' },
  { id: 'penguin', emoji: '🐧', cost: 600, name: 'Penguin' },
  { id: 'pig', emoji: '🐷', cost: 100, name: 'Pig' },
  { id: 'mouse', emoji: '🐭', cost: 50, name: 'Mouse' },
  { id: 'chicken', emoji: '🐔', cost: 150, name: 'Chicken' },
  { id: 'octopus', emoji: '🐙', cost: 500, name: 'Octopus' },
  { id: 'crab', emoji: '🦀', cost: 300, name: 'Crab' },
  { id: 'snail', emoji: '🐌', cost: 100, name: 'Snail' }
];

const THEMES: { id: MazeThemeId, name: string, goalEmoji: string, cost: number, bgClass: string, tileClass: string, wallColor: string }[] = [
  { id: 'jungle', name: 'Jungle', goalEmoji: '🍌', cost: 0, bgClass: 'bg-emerald-50', tileClass: 'bg-[#a3c978]', wallColor: '#166534' },
  { id: 'space', name: 'Space', goalEmoji: '⭐', cost: 400, bgClass: 'bg-indigo-950', tileClass: 'bg-indigo-800', wallColor: '#312e81' },
  { id: 'candy', name: 'Candy', goalEmoji: '🍭', cost: 600, bgClass: 'bg-pink-50', tileClass: 'bg-pink-300', wallColor: '#be185d' },
  { id: 'industrial', name: 'Industrial', goalEmoji: '⚙️', cost: 400, bgClass: 'bg-gray-700', tileClass: 'bg-gray-500', wallColor: '#1f2937' },
  { id: 'flowerpark', name: 'Flower Park', goalEmoji: '🌻', cost: 200, bgClass: 'bg-pink-400', tileClass: 'bg-pink-300', wallColor: '#db2777' },
  { id: 'heaven', name: 'Heaven', goalEmoji: '✨', cost: 800, bgClass: 'bg-sky-300', tileClass: 'bg-sky-100', wallColor: '#eab308' },
  { id: 'hell', name: 'Hell', goalEmoji: '🔥', cost: 800, bgClass: 'bg-red-800', tileClass: 'bg-red-950', wallColor: '#450a0a' }
];

const SHAPES: { id: MazeShapeId, name: string, cost: number }[] = [
  { id: 'square', name: 'Square', cost: 0 },
  { id: 'rectangle', name: 'Rectangle', cost: 0 },
];

export default function KidsMaze() {
  const navigate = useNavigate();
  const { 
    unlockedDifficulties, bestTimes, coins,
    unlockedCharacters, unlockedThemes, unlockedShapes,
    unlockDifficulty, updateBestTime, addStars, addCoins,
    unlockCharacter, unlockTheme, loadState 
  } = useMazeProgress();

  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [goalPos, setGoalPos] = useState({ x: 0, y: 0 });
  const [hintPath, setHintPath] = useState<{x: number, y: number}[]>([]);
  
  // Customization State
  const [activeCharacter, setActiveCharacter] = useState<MazeCharacterId>('monkey');
  const [activeTheme, setActiveTheme] = useState<MazeThemeId>('jungle');
  const [activeShape, setActiveShape] = useState<MazeShapeId>('square');

  // Game state
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [shopTab, setShopTab] = useState<'characters'|'themes'|'shapes'|'levels'>('characters');

  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  // Metrics
  const [startTime, setStartTime] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [moves, setMoves] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  
  // Settings
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Swipe detection refs
  const touchStart = useRef<{x: number, y: number} | null>(null);

  useEffect(() => { loadState(); }, []);

  // Timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, startTime]);

  const initGame = (lvl: Difficulty = difficulty) => {
    let w = SIZES[lvl];
    let h = SIZES[lvl];
    if (activeShape === 'rectangle') {
      w = SIZES[lvl];
      h = Math.max(4, Math.floor(SIZES[lvl] * 0.65)); // Give it a landscape aspect
    }
    
    const { grid: newGrid, start, end } = generateMaze(w, h);
    setGrid(newGrid);
    setPlayerPos(start);
    setGoalPos(end);
    setHintPath([]);
    setMoves(0);
    setHintsUsed(0);
    setStartTime(Date.now());
    setElapsedTime(0);
    setIsPlaying(true);
    setShowFeedback(false);
    setDifficulty(lvl);
  };

  // Generate initial maze on mount if no grid
  useEffect(() => {
    if (grid.length === 0) {
      initGame('easy');
    }
  }, []);

  const movePlayer = (dx: number, dy: number) => {
    if (!isPlaying) return;
    
    const { x, y } = playerPos;
    const currentCell = grid[y][x];

    let canMove = false;
    if (dy === -1 && !currentCell.top) canMove = true;
    else if (dx === 1 && !currentCell.right) canMove = true;
    else if (dy === 1 && !currentCell.bottom) canMove = true;
    else if (dx === -1 && !currentCell.left) canMove = true;

    if (canMove) {
      const newX = x + dx;
      const newY = y + dy;
      
      setPlayerPos({ x: newX, y: newY });
      setMoves(m => m + 1);
      if (soundEnabled) playNote('C4', 0.2, 'xylophone'); // tiny footstep sound
      
      // Clear hints that player steps on
      if (hintPath.length > 0) {
        setHintPath(prev => prev.filter(p => !(p.x === newX && p.y === newY)));
      }

      // Check win
      if (newX === goalPos.x && newY === goalPos.y) {
        handleWin();
      }
    } else {
      if (soundEnabled) playErrorSound();
    }
  };

  const handleWin = () => {
    setIsPlaying(false);
    playSuccess();
    
    const finalTime = Math.floor((Date.now() - startTime) / 1000);
    updateBestTime(difficulty, finalTime);
    
    // Earn stars (3 max, reduced by hints/time)
    let earnedStars = 3;
    if (hintsUsed > 2) earnedStars -= 1;
    if (hintsUsed > 5) earnedStars -= 1;
    addStars(earnedStars);
    
    // Earn coins
    const coinsEarned = 10 * (DIFFICULTY_ORDER.indexOf(difficulty) + 1);
    addCoins(coinsEarned);

    // Unlock next difficulty
    const idx = DIFFICULTY_ORDER.indexOf(difficulty);
    if (idx !== -1 && idx + 1 < DIFFICULTY_ORDER.length) {
      unlockDifficulty(DIFFICULTY_ORDER[idx + 1]);
    }

    setShowFeedback(true);
  };

  const showHint = () => {
    if (!isPlaying) return;
    const path = solveMaze(grid, playerPos.x, playerPos.y, goalPos.x, goalPos.y);
    
    // Show next 5 steps max
    setHintPath(path.slice(1, 6));
    setHintsUsed(h => h + 1);
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying) return;
      if (e.key === 'ArrowUp') movePlayer(0, -1);
      else if (e.key === 'ArrowRight') movePlayer(1, 0);
      else if (e.key === 'ArrowDown') movePlayer(0, 1);
      else if (e.key === 'ArrowLeft') movePlayer(-1, 0);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, playerPos, grid]);

  // Swipe controls
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current || !isPlaying) return;
    
    const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    const dx = touchEnd.x - touchStart.current.x;
    const dy = touchEnd.y - touchStart.current.y;
    
    if (Math.abs(dx) > Math.abs(dy)) {
      if (Math.abs(dx) > 30) {
        if (dx > 0) movePlayer(1, 0);
        else movePlayer(-1, 0);
      }
    } else {
      if (Math.abs(dy) > 30) {
        if (dy > 0) movePlayer(0, 1);
        else movePlayer(0, -1);
      }
    }
    touchStart.current = null;
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };


  const currentThemeData = THEMES.find(t => t.id === activeTheme) || THEMES[0];
  const currentCharacterData = CHARACTERS.find(c => c.id === activeCharacter) || CHARACTERS[0];

  return (
    <div className={`w-full h-full flex flex-col ${currentThemeData.bgClass} overflow-hidden relative selection:bg-transparent transition-colors duration-500`}
         onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-full h-40 bg-white/10 rounded-b-[60px] blur-3xl z-0 pointer-events-none"></div>
      
      {/* Header */}
      <div className="p-4 flex items-center justify-between z-10 pt-8 bg-white/20 backdrop-blur-md shadow-sm">
        <button 
          onClick={() => navigate('/games')} 
          className="p-3 bg-white rounded-full text-emerald-600 hover:bg-emerald-50 transition-all shadow-md"
        >
          <ArrowLeft size={32} />
        </button>
        
        <h1 className={`text-2xl md:text-4xl font-comic font-bold drop-shadow-sm flex items-center gap-2 ${activeTheme === 'space' ? 'text-white' : 'text-emerald-800'}`}>
          <Map size={36} className={activeTheme === 'space' ? 'text-indigo-400' : 'text-emerald-500'} />
          Maze
        </h1>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-full font-bold font-nunito shadow-sm text-sm">
            <CircleDollarSign size={18} className="text-yellow-600" />
            {coins}
          </div>
          <button 
            onClick={() => setShowShop(true)} 
            className="p-2 bg-pink-100 text-pink-600 rounded-full hover:bg-pink-200 transition-all shadow-md"
          >
            <ShoppingCart size={24} />
          </button>
          <button 
            onClick={() => setShowSettings(!showSettings)} 
            className="p-2 bg-white rounded-full text-emerald-600 hover:bg-emerald-50 transition-all shadow-md"
          >
            <Settings2 size={24} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center z-10 mt-2 px-4 w-full max-w-2xl mx-auto">
        
        {/* Top Info Bar */}
        <div className="w-full flex justify-between items-center bg-white/80 backdrop-blur-md px-6 py-3 rounded-3xl shadow-sm mb-4">
          <div className="flex items-center gap-2 text-emerald-800 font-bold font-nunito">
            <Clock size={20} />
            {formatTime(elapsedTime)}
          </div>
          
          <button 
            onClick={showHint}
            className="flex items-center gap-2 bg-yellow-400 text-yellow-900 px-4 py-2 rounded-full font-bold font-nunito shadow-md hover:bg-yellow-300 active:scale-95 transition-all"
          >
            <Lightbulb size={20} />
            Hint
          </button>
          
          <div className="text-emerald-800 font-bold font-nunito">
            Moves: {moves}
          </div>
        </div>

        {/* The Maze Grid */}
        <div className={`relative p-2 w-full max-h-[60vh] bg-black/5 rounded-xl shadow-inner flex items-center justify-center ${activeShape === 'square' ? 'aspect-square max-w-[60vh]' : 'aspect-[3/2] max-w-[80vh]'}`}>
          {grid.length > 0 && (
            <div 
              className={`grid shadow-xl transition-colors duration-500 w-full h-full`}
              style={{ 
                gridTemplateColumns: `repeat(${grid[0].length}, 1fr)`,
                gridTemplateRows: `repeat(${grid.length}, 1fr)`,
                backgroundColor: currentThemeData.wallColor,
              }}
            >
              {grid.map((row, y) => 
                row.map((cell, x) => {
                  const isPlayer = playerPos.x === x && playerPos.y === y;
                  const isGoal = x === goalPos.x && y === goalPos.y;
                  const isHint = hintPath.some(p => p.x === x && p.y === y);
                  
                  if (!cell.isActive) {
                    return <div key={`${x}-${y}`} className="opacity-0" />;
                  }

                  return (
                    <div 
                      key={`${x}-${y}`}
                      className={`relative box-border flex items-center justify-center ${currentThemeData.tileClass}`}
                      style={{
                        borderTop: cell.top ? `4px solid ${currentThemeData.wallColor}` : '4px solid transparent',
                        borderRight: cell.right ? `4px solid ${currentThemeData.wallColor}` : '4px solid transparent',
                        borderBottom: cell.bottom ? `4px solid ${currentThemeData.wallColor}` : '4px solid transparent',
                        borderLeft: cell.left ? `4px solid ${currentThemeData.wallColor}` : '4px solid transparent',
                      }}
                    >
                      {isHint && !isPlayer && <div className="absolute inset-0 bg-yellow-300/50 rounded-full scale-50 animate-pulse" />}
                      {isGoal && !isPlayer && (
                        <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="text-2xl lg:text-3xl">
                          {currentThemeData.goalEmoji}
                        </motion.div>
                      )}
                      {isPlayer && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-2xl lg:text-4xl drop-shadow-md z-10">
                          {currentCharacterData.emoji}
                        </motion.div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Swipe instructions for desktop/tablet visually */}
        <div className={`mt-6 font-nunito font-bold text-center ${activeTheme === 'space' ? 'text-white/60' : 'text-emerald-700/60'}`}>
          Swipe anywhere on the screen<br/>or use Arrow Keys to move!
        </div>

      </div>

      {/* Shop Overlay */}
      <AnimatePresence>
        {showShop && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="bg-gradient-to-r from-pink-400 to-purple-500 p-6 flex justify-between items-center text-white">
                <h2 className="text-3xl font-comic font-bold flex items-center gap-2">
                  <ShoppingCart size={32} /> Customizer
                </h2>
                <div className="bg-white/20 px-4 py-2 rounded-full font-bold flex items-center gap-2">
                  <CircleDollarSign size={20} className="text-yellow-300" /> {coins}
                </div>
              </div>

              <div className="flex border-b border-slate-200">
                <button 
                  onClick={() => setShopTab('characters')}
                  className={`flex-1 py-4 font-bold font-nunito text-lg transition-colors ${shopTab === 'characters' ? 'text-pink-600 border-b-4 border-pink-500' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  Characters
                </button>
                <button 
                  onClick={() => setShopTab('themes')}
                  className={`flex-1 py-4 font-bold font-nunito text-lg transition-colors ${shopTab === 'themes' ? 'text-purple-600 border-b-4 border-purple-500' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  Themes
                </button>
                <button 
                  onClick={() => setShopTab('shapes')}
                  className={`flex-1 py-4 font-bold font-nunito text-lg transition-colors ${shopTab === 'shapes' ? 'text-blue-600 border-b-4 border-blue-500' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  Shapes
                </button>
                <button 
                  onClick={() => setShopTab('levels')}
                  className={`flex-1 py-4 font-bold font-nunito text-lg transition-colors ${shopTab === 'levels' ? 'text-emerald-600 border-b-4 border-emerald-500' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  Levels
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {shopTab === 'characters' && CHARACTERS.map(char => {
                    let isUnlocked = unlockedCharacters.includes(char.id);
                    if (isPremium) isUnlocked = true;
                    const isActive = activeCharacter === char.id;
                    return (
                      <div key={char.id} className={`bg-white rounded-2xl p-4 flex flex-col items-center gap-3 border-4 transition-all ${isActive ? 'border-pink-500 shadow-md scale-105' : 'border-transparent shadow-sm'}`}>
                        <div className="text-5xl">{char.emoji}</div>
                        {isUnlocked ? (
                          <button 
                            onClick={() => setActiveCharacter(char.id)}
                            className={`w-full py-2 rounded-full font-bold text-sm ${isActive ? 'bg-pink-100 text-pink-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                          >
                            {isActive ? 'Selected' : 'Select'}
                          </button>
                        ) : (
                          <div className="w-full flex flex-col gap-2">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (coins >= char.cost) {
                                  if (unlockCharacter(char.id, char.cost)) {
                                    setActiveCharacter(char.id);
                                    playSuccess();
                                  }
                                } else {
                                  setShowUnlockModal(true);
                                }
                              }}
                              className={`w-full py-2 rounded-full font-bold text-sm flex items-center justify-center gap-1 ${coins >= char.cost ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-300' : 'bg-slate-200 text-slate-400 cursor-pointer hover:bg-slate-300'}`}
                            >
                              <CircleDollarSign size={16} /> {char.cost}
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {shopTab === 'themes' && THEMES.map(theme => {
                    let isUnlocked = unlockedThemes.includes(theme.id);
                    if (isPremium) isUnlocked = true;
                    const isActive = activeTheme === theme.id;
                    return (
                      <div key={theme.id} className={`bg-white rounded-2xl p-4 flex flex-col items-center gap-3 border-4 transition-all ${isActive ? 'border-purple-500 shadow-md scale-105' : 'border-transparent shadow-sm'}`}>
                        <div className={`w-full aspect-square rounded-xl flex items-center justify-center text-4xl ${theme.tileClass}`}>
                          {theme.goalEmoji}
                        </div>
                        <div className="font-bold text-slate-700">{theme.name}</div>
                        {isUnlocked ? (
                          <button 
                            onClick={() => setActiveTheme(theme.id)}
                            className={`w-full py-2 rounded-full font-bold text-sm ${isActive ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                          >
                            {isActive ? 'Selected' : 'Select'}
                          </button>
                        ) : (
                          <div className="w-full flex flex-col gap-2">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (coins >= theme.cost) {
                                  if (unlockTheme(theme.id, theme.cost)) {
                                    setActiveTheme(theme.id);
                                    playSuccess();
                                  }
                                } else {
                                  setShowUnlockModal(true);
                                }
                              }}
                              className={`w-full py-2 rounded-full font-bold text-sm flex items-center justify-center gap-1 ${coins >= theme.cost ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-300' : 'bg-slate-200 text-slate-400 cursor-pointer hover:bg-slate-300'}`}
                            >
                              <CircleDollarSign size={16} /> {theme.cost}
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {shopTab === 'shapes' && SHAPES.map(shape => {
                    const isUnlocked = unlockedShapes.includes(shape.id);
                    const isActive = activeShape === shape.id;
                    return (
                      <div key={shape.id} className={`bg-white rounded-2xl p-4 flex flex-col items-center gap-3 border-4 transition-all ${isActive ? 'border-blue-500 shadow-md scale-105' : 'border-transparent shadow-sm'}`}>
                        <div className="w-full aspect-square rounded-xl flex items-center justify-center bg-slate-50">
                           <div className={shape.id === 'rectangle' ? 'w-16 h-10 border-4 border-blue-400' : 'w-16 h-16 border-4 border-blue-400'} />
                        </div>
                        <div className="font-bold text-slate-700">{shape.name}</div>
                        {isUnlocked ? (
                          <button 
                            onClick={() => { setActiveShape(shape.id); initGame(difficulty); }}
                            className={`w-full py-2 rounded-full font-bold text-sm ${isActive ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                          >
                            {isActive ? 'Selected' : 'Select'}
                          </button>
                        ) : (
                          <div className="w-full flex flex-col gap-2">
                            <span className="text-sm text-slate-400 font-bold text-center">Locked</span>
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {shopTab === 'levels' && DIFFICULTY_ORDER.map(level => {
                    const isUnlocked = unlockedDifficulties.includes(level);
                    const isActive = difficulty === level;
                    return (
                      <div key={level} className={`bg-white rounded-2xl p-4 flex flex-col items-center gap-3 border-4 transition-all ${isActive ? 'border-emerald-500 shadow-md scale-105' : 'border-transparent shadow-sm'}`}>
                        <div className={`w-full aspect-square rounded-xl flex flex-col items-center justify-center bg-slate-50`}>
                          {!isUnlocked ? <Lock size={40} className="text-slate-300 mb-2" /> : <Map size={40} className="text-emerald-400 mb-2" />}
                          <span className="font-bold text-slate-700 capitalize">{level}</span>
                          <span className="text-xs text-slate-400 font-bold">{SIZES[level]}x{SIZES[level]}</span>
                        </div>
                        {isUnlocked ? (
                          <button 
                            onClick={() => { initGame(level); setShowShop(false); }}
                            className={`w-full py-2 rounded-full font-bold text-sm ${isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                          >
                            {isActive ? 'Selected' : 'Play'}
                          </button>
                        ) : (
                          <div className="w-full flex flex-col gap-2">
                            <span className="text-sm text-slate-400 font-bold text-center">Locked</span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="p-4 bg-white border-t border-slate-200">
                <button 
                  onClick={() => setShowShop(false)}
                  className="w-full bg-slate-800 text-white py-4 rounded-full font-bold font-nunito text-xl hover:bg-slate-700 transition-colors"
                >
                  Close Shop
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Overlay */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowSettings(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-3xl font-comic font-bold text-emerald-800 mb-6 flex items-center gap-2">
                <Settings2 className="text-emerald-500" /> Settings
              </h2>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xl font-nunito font-bold text-slate-600">Sound Effects</span>
                  <button onClick={() => setSoundEnabled(!soundEnabled)} className={`w-16 h-8 rounded-full transition-colors relative ${soundEnabled ? 'bg-green-500' : 'bg-slate-300'}`}>
                    <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-all ${soundEnabled ? 'left-9' : 'left-1'}`} />
                  </button>
                </div>
                
                <div className="bg-slate-50 p-4 rounded-xl">
                  <span className="text-sm font-bold text-slate-500 uppercase block mb-1">Best Times</span>
                  <div className="grid grid-cols-2 gap-2 text-sm font-nunito font-bold text-slate-700">
                    <div>Easy: {bestTimes.easy ? formatTime(bestTimes.easy) : '--'}</div>
                    <div>Medium: {bestTimes.medium ? formatTime(bestTimes.medium) : '--'}</div>
                    <div>Hard: {bestTimes.hard ? formatTime(bestTimes.hard) : '--'}</div>
                    <div>Expert: {bestTimes.expert ? formatTime(bestTimes.expert) : '--'}</div>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => setShowSettings(false)}
                className="w-full mt-8 bg-slate-800 text-white py-4 rounded-full font-bold font-nunito text-xl hover:bg-slate-700 transition-colors shadow-lg"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion Feedback */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }} animate={{ scale: 1, y: 0 }}
              className="bg-white p-10 rounded-3xl shadow-2xl flex flex-col items-center border-8 border-emerald-400 max-w-sm w-full text-center"
            >
              <div className="flex gap-2 mb-6">
                <Star size={48} className="fill-yellow-400 text-yellow-500 animate-bounce" style={{ animationDelay: '0s' }} />
                <Star size={56} className="fill-yellow-400 text-yellow-500 animate-bounce" style={{ animationDelay: '0.1s' }} />
                <Star size={48} className="fill-yellow-400 text-yellow-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
              
              <h2 className="text-5xl font-comic font-bold text-emerald-600 mb-2">Awesome!</h2>
              <p className="text-xl font-nunito text-slate-600 mb-2">
                Level Cleared!
              </p>
              
              <div className="flex items-center gap-2 bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full font-bold font-nunito shadow-sm mb-6">
                <CircleDollarSign size={20} /> +{10 * (DIFFICULTY_ORDER.indexOf(difficulty) + 1)} Coins
              </div>

              <div className="bg-emerald-50 w-full p-4 rounded-2xl mb-8">
                <div className="flex justify-between font-nunito font-bold text-slate-700 mb-2">
                  <span>Time:</span>
                  <span>{formatTime(elapsedTime)}</span>
                </div>
                <div className="flex justify-between font-nunito font-bold text-slate-700 mb-2">
                  <span>Moves:</span>
                  <span>{moves}</span>
                </div>
                <div className="flex justify-between font-nunito font-bold text-slate-700">
                  <span>Hints:</span>
                  <span>{hintsUsed}</span>
                </div>
              </div>
              
              <div className="flex flex-col gap-4 w-full">
                <button 
                  onClick={() => {
                    const idx = DIFFICULTY_ORDER.indexOf(difficulty);
                    if (idx < DIFFICULTY_ORDER.length - 1 && unlockedDifficulties.includes(DIFFICULTY_ORDER[idx + 1])) {
                      initGame(DIFFICULTY_ORDER[idx + 1]);
                    } else {
                      initGame(difficulty); // Next random maze same difficulty
                    }
                  }}
                  className="w-full bg-emerald-500 text-white text-2xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-emerald-600 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Play size={24} /> Next Maze
                </button>
                
                <button 
                  onClick={() => navigate('/games')}
                  className="w-full bg-slate-200 text-slate-700 text-xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-slate-300 active:scale-95 transition-all"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
