import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, RotateCcw, Star, CircleDollarSign, Target, ShoppingCart } from 'lucide-react';
import { Match3Engine, type Tile } from '../components/match3/Match3Engine';
import { LEVELS, type LevelConfig } from '../components/match3/levels';
import { useMatch3Progress, type Match3ThemeId, type Match3CandySetId } from '../store/useMatch3Progress';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import { playSuccess } from '../utils/audio';
import { playNote, playErrorSound } from '../utils/synth';

type GameState = 'menu' | 'playing' | 'gameover' | 'levelwin';

const THEMES: Record<Match3ThemeId, { name: string, cost: number, bgClass: string, bgClassSolid: string, tileBg: string }> = {
  candy: { name: 'Candy', cost: 0, bgClass: 'from-pink-400 to-purple-500', bgClassSolid: 'bg-purple-50', tileBg: 'bg-purple-900/10' },
  ocean: { name: 'Ocean', cost: 300, bgClass: 'from-cyan-400 to-blue-600', bgClassSolid: 'bg-cyan-50', tileBg: 'bg-blue-900/20' },
  space: { name: 'Space', cost: 600, bgClass: 'from-indigo-900 to-slate-900', bgClassSolid: 'bg-slate-900', tileBg: 'bg-white/10' },
  jungle: { name: 'Jungle', cost: 200, bgClass: 'from-green-400 to-emerald-600', bgClassSolid: 'bg-green-50', tileBg: 'bg-emerald-900/10' },
  volcano: { name: 'Volcano', cost: 400, bgClass: 'from-red-500 to-orange-700', bgClassSolid: 'bg-orange-50', tileBg: 'bg-red-900/20' },
  winter: { name: 'Winter', cost: 500, bgClass: 'from-blue-200 to-cyan-400', bgClassSolid: 'bg-blue-50', tileBg: 'bg-cyan-900/10' }
};

const CANDY_SETS: Record<Match3CandySetId, { name: string, cost: number, palette: string[] }> = {
  fruits: { name: 'Fruits', cost: 0, palette: ['🍎', '🍌', '🍇', '🫐', '🍊', '🥥'] },
  sweets: { name: 'Sweets', cost: 250, palette: ['🍬', '🍭', '🍫', '🍩', '🍪', '🍰'] },
  animals: { name: 'Animals', cost: 500, palette: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊'] },
  sports: { name: 'Sports', cost: 150, palette: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐'] },
  faces: { name: 'Faces', cost: 100, palette: ['😀', '😂', '😍', '😋', '😎', '😡'] },
  cars: { name: 'Cars', cost: 300, palette: ['🚗', '🚕', '🚙', '🚌', '🏎️', '🚓'] },
  nature: { name: 'Nature', cost: 200, palette: ['🌲', '🌵', '🌸', '🍄', '🍁', '🍀'] },
  weather: { name: 'Weather', cost: 400, palette: ['☀️', '☁️', '⛈️', '❄️', '🌪️', '🌈'] },
  cosmos: { name: 'Cosmos', cost: 600, palette: ['🌍', '🌙', '⭐', '🚀', '🛸', '🪐'] },
  hearts: { name: 'Hearts', cost: 800, palette: ['❤️', '🧡', '💛', '💚', '💙', '💜'] },
  fastfood: { name: 'Fast Food', cost: 350, palette: ['🍔', '🍕', '🍟', '🌭', '🍿', '🌮'] },
  sea: { name: 'Sea Life', cost: 450, palette: ['🐟', '🐬', '🐳', '🐙', '🦀', '🐚'] },
  magic: { name: 'Magic', cost: 1000, palette: ['✨', '🔮', '🪄', '🧙', '🧚', '🦄'] }
};

export default function KidsCandyMatch() {
  const navigate = useNavigate();
  const { 
    unlockedLevelId, levelStars, coins, 
    unlockedThemes, unlockedCandySets,
    completeLevel, addCoins, loadState,
    unlockTheme, unlockCandySet
  } = useMatch3Progress();
  
  const [gameState, setGameState] = useState<GameState>('menu');
  const [currentLevel, setCurrentLevel] = useState<LevelConfig>(LEVELS[0]);
  
  // Game instance state
  const engine = useRef<Match3Engine | null>(null);
  const [grid, setGrid] = useState<(Tile | null)[][]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [collected, setCollected] = useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Selection
  const [selectedPos, setSelectedPos] = useState<{x: number, y: number} | null>(null);

  // Shop & Customization
  const [showShop, setShowShop] = useState(false);
  const [shopTab, setShopTab] = useState<'themes'|'candysets'>('candysets');
  const [activeTheme, setActiveTheme] = useState<Match3ThemeId>('candy');
  const [activeCandySet, setActiveCandySet] = useState<Match3CandySetId>('fruits');
  
  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  const [comboText, setComboText] = useState<{ text: string, id: number } | null>(null);
  
  const swipeStartRef = useRef<{ x: number, y: number, gridX: number, gridY: number } | null>(null);

  useEffect(() => { loadState(); }, []);

  const initGame = (level: LevelConfig) => {
    const palette = CANDY_SETS[activeCandySet].palette;
    engine.current = new Match3Engine(8, 8, level.colorsCount, palette);
    setCurrentLevel(level);
    setGrid([...engine.current.grid]);
    setMoves(level.moves);
    setScore(0);
    setCollected({});
    setGameState('playing');
    setIsProcessing(false);
    setSelectedPos(null);
  };

  const handleTileClick = async (x: number, y: number) => {
    if (isProcessing || !engine.current || gameState !== 'playing') return;

    if (!selectedPos) {
      setSelectedPos({ x, y });
      return;
    }

    const { x: sx, y: sy } = selectedPos;
    
    // Deselect if clicking same
    if (sx === x && sy === y) {
      setSelectedPos(null);
      return;
    }

    // Check if adjacent
    const isAdjacent = (Math.abs(sx - x) === 1 && sy === y) || (Math.abs(sy - y) === 1 && sx === x);
    
    if (isAdjacent) {
      setSelectedPos(null);
      await performSwapAndCascade(sx, sy, x, y);
    } else {
      // Select the new one if not adjacent
      setSelectedPos({ x, y });
    }
  };

  const handlePointerDown = (e: React.PointerEvent, x: number, y: number) => {
    if (isProcessing || gameState !== 'playing') return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    swipeStartRef.current = { x: e.clientX, y: e.clientY, gridX: x, gridY: y };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!swipeStartRef.current) return;
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    
    if (Math.abs(dx) > 30 || Math.abs(dy) > 30) {
      // Swiped
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && start.gridX < 7) {
          setSelectedPos(null);
          performSwapAndCascade(start.gridX, start.gridY, start.gridX + 1, start.gridY);
        } else if (dx < 0 && start.gridX > 0) {
          setSelectedPos(null);
          performSwapAndCascade(start.gridX, start.gridY, start.gridX - 1, start.gridY);
        }
      } else {
        if (dy > 0 && start.gridY < 7) {
          setSelectedPos(null);
          performSwapAndCascade(start.gridX, start.gridY, start.gridX, start.gridY + 1);
        } else if (dy < 0 && start.gridY > 0) {
          setSelectedPos(null);
          performSwapAndCascade(start.gridX, start.gridY, start.gridX, start.gridY - 1);
        }
      }
    } else {
      // Treat as a regular click
      handleTileClick(start.gridX, start.gridY);
    }
  };

  const performSwapAndCascade = async (x1: number, y1: number, x2: number, y2: number) => {
    if (!engine.current) return;
    setIsProcessing(true);

    const success = engine.current.swap(x1, y1, x2, y2);
    setGrid([...engine.current.grid.map(row => [...row])]);
    
    if (success) {
      playNote('C5', 0.1, 'xylophone');
      setMoves(m => m - 1);
      await new Promise(r => setTimeout(r, 300)); // wait for swap anim

      await processCascades();
    } else {
      // Invalid swap
      playErrorSound();
      await new Promise(r => setTimeout(r, 300));
    }
    
    setIsProcessing(false);
  };

  const processCascades = async () => {
    if (!engine.current) return;
    
    let hasMatches = true;
    let comboMultiplier = 1;
    let turnCollected: Record<string, number> = {};
    let turnScore = 0;

    while (hasMatches && engine.current) {
      const matches = engine.current.findMatches();
      if (matches.length === 0) {
        hasMatches = false;
        break;
      }

      // Pop matches
      const { removed, score: matchScore } = engine.current.processMatches(matches);
      
      // Update collections
      Object.entries(removed).forEach(([color, amount]) => {
        turnCollected[color] = (turnCollected[color] || 0) + amount;
      });
      turnScore += matchScore * comboMultiplier;

      let text = null;
      if (matches.length >= 5) text = 'Super!';
      else if (comboMultiplier === 2) text = 'Great!';
      else if (comboMultiplier === 3) text = 'Awesome!';
      else if (comboMultiplier > 3) text = 'Fabulous!';
      else if (matches.length === 4) text = 'Good!';

      if (text) {
        const id = Date.now();
        setComboText({ text, id });
        setTimeout(() => {
          setComboText(prev => prev?.id === id ? null : prev);
        }, 1500);
      }

      setGrid([...engine.current.grid.map(row => [...row])]);
      playNote('E5', 0.1, 'piano');
      
      await new Promise(r => setTimeout(r, 300));

      // Gravity
      engine.current.applyGravity();
      setGrid([...engine.current.grid.map(row => [...row])]);
      
      // Spawn new
      engine.current.spawnNewTiles();
      setGrid([...engine.current.grid.map(row => [...row])]);
      
      await new Promise(r => setTimeout(r, 300));
      
      comboMultiplier++;
    }

    // Apply accumulated rewards
    setScore(s => s + turnScore);
    setCollected(prev => {
      const next = { ...prev };
      Object.entries(turnCollected).forEach(([color, amount]) => {
        next[color] = (next[color] || 0) + amount;
      });
      return next;
    });
  };

  useEffect(() => {
    if (gameState !== 'playing' || isProcessing) return;

    let won = true;
    currentLevel.targets.forEach(target => {
      if (target.type === 'score' && score < target.amount) won = false;
      if (target.type === 'collect' && target.itemIndex !== undefined) {
        const itemEmoji = CANDY_SETS[activeCandySet].palette[target.itemIndex];
        if ((collected[itemEmoji] || 0) < target.amount) won = false;
      }
    });

    if (won) {
      handleLevelComplete(true);
    } else if (moves <= 0) {
      handleLevelComplete(false);
    }
  }, [isProcessing, score, collected, moves, gameState, currentLevel]);

  const handleLevelComplete = (won: boolean) => {
    setIsProcessing(true);
    if (won) {
      setGameState('levelwin');
      playSuccess();
      const stars = 3; // simplify star logic for now
      completeLevel(currentLevel.id, stars);
      addCoins(50);
    } else {
      setGameState('gameover');
      playErrorSound();
    }
  };


  const themeConfig = THEMES[activeTheme];

  return (
    <div className={`w-full h-full flex flex-col ${themeConfig.bgClassSolid} overflow-hidden relative selection:bg-transparent transition-colors duration-500`}>
      
      {/* Menu State */}
      <AnimatePresence>
        {gameState === 'menu' && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className={`absolute inset-0 z-20 bg-gradient-to-br ${themeConfig.bgClass} p-6 flex flex-col transition-colors duration-1000`}
          >
            <div className="flex justify-between items-center mb-8">
              <button onClick={() => navigate('/games')} className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full text-white transition-all shadow-md">
                <ArrowLeft size={32} />
              </button>
              <div className="flex items-center gap-2">
                <div className="bg-yellow-400 px-4 py-2 rounded-full font-bold font-nunito text-yellow-900 flex items-center gap-2 shadow-lg">
                  <CircleDollarSign size={20} /> {coins}
                </div>
                <button 
                  onClick={() => setShowShop(true)}
                  className="p-3 bg-pink-500 text-white hover:bg-pink-400 backdrop-blur-sm rounded-full transition-all shadow-md"
                >
                  <ShoppingCart size={24} />
                </button>
              </div>
            </div>

            <h1 className="text-5xl md:text-7xl font-comic font-bold text-white drop-shadow-lg text-center mb-12">
              Candy Match! 🍬
            </h1>

            <div className="flex-1 flex flex-col items-center gap-4 overflow-y-auto pb-20 max-w-lg mx-auto w-full">
              {LEVELS.map(level => {
                const isUnlocked = unlockedLevelId >= level.id;
                const stars = levelStars[level.id] || 0;
                
                return (
                  <button
                    key={level.id}
                    disabled={!isUnlocked}
                    onClick={() => initGame(level)}
                    className={`w-full p-6 rounded-3xl flex items-center justify-between transition-all ${
                      isUnlocked ? 'bg-white shadow-xl hover:scale-105 active:scale-95' : 'bg-white/40 opacity-70 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold font-comic ${isUnlocked ? 'bg-pink-100 text-pink-600' : 'bg-slate-200 text-slate-500'}`}>
                        {level.id}
                      </div>
                      <div className="text-left">
                        <div className={`text-xl font-bold font-nunito ${isUnlocked ? 'text-slate-800' : 'text-slate-600'}`}>
                          {level.title}
                        </div>
                        <div className="text-sm font-nunito text-slate-500 font-bold flex items-center gap-1">
                          <Target size={14} /> 
                          {level.targets[0].type === 'score' 
                            ? `Score ${level.targets[0].amount}` 
                            : `Collect ${level.targets[0].amount} ${level.targets[0].itemIndex !== undefined ? CANDY_SETS[activeCandySet].palette[level.targets[0].itemIndex] : ''}`}
                        </div>
                      </div>
                    </div>
                    {isUnlocked && (
                      <div className="flex gap-1">
                        {[1,2,3].map(s => (
                          <Star key={s} size={20} className={s <= stars ? 'fill-yellow-400 text-yellow-500' : 'fill-slate-200 text-slate-300'} />
                        ))}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
              <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-6 flex justify-between items-center text-white">
                <h2 className="text-3xl font-comic font-bold flex items-center gap-2">
                  <ShoppingCart size={32} /> Shop
                </h2>
                <div className="bg-white/20 px-4 py-2 rounded-full font-bold flex items-center gap-2">
                  <CircleDollarSign size={20} className="text-yellow-300" /> {coins}
                </div>
              </div>

              <div className="flex border-b border-slate-200">
                <button 
                  onClick={() => setShopTab('candysets')}
                  className={`flex-1 py-4 font-bold font-nunito text-lg transition-colors ${shopTab === 'candysets' ? 'text-pink-600 border-b-4 border-pink-500' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  Candy Sets
                </button>
                <button 
                  onClick={() => setShopTab('themes')}
                  className={`flex-1 py-4 font-bold font-nunito text-lg transition-colors ${shopTab === 'themes' ? 'text-purple-600 border-b-4 border-purple-500' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  Themes
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {shopTab === 'candysets' && (Object.entries(CANDY_SETS) as [Match3CandySetId, typeof CANDY_SETS[Match3CandySetId]][]).map(([id, set]) => {
                    let isUnlocked = unlockedCandySets.includes(id);
                    if (isPremium) isUnlocked = true;
                    const isActive = activeCandySet === id;
                    return (
                      <div key={id} className={`bg-white rounded-2xl p-4 flex flex-col items-center gap-3 border-4 transition-all ${isActive ? 'border-pink-500 shadow-md scale-105' : 'border-transparent shadow-sm'}`}>
                        <div className="text-3xl tracking-widest">{set.palette.slice(0,3).join('')}</div>
                        <div className="font-bold text-slate-700">{set.name}</div>
                        {isUnlocked ? (
                          <button 
                            onClick={() => setActiveCandySet(id)}
                            className={`w-full py-2 rounded-full font-bold text-sm ${isActive ? 'bg-pink-100 text-pink-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                          >
                            {isActive ? 'Equipped' : 'Equip'}
                          </button>
                        ) : (
                          <div className="w-full flex flex-col gap-2">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (coins >= set.cost) {
                                  if (unlockCandySet(id, set.cost)) {
                                    setActiveCandySet(id);
                                    playSuccess();
                                  }
                                } else {
                                  setShowUnlockModal(true);
                                }
                              }}
                              className={`w-full py-2 rounded-full font-bold text-sm flex items-center justify-center gap-1 ${coins >= set.cost ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-300' : 'bg-slate-200 text-slate-400 cursor-pointer hover:bg-slate-300'}`}
                            >
                              <CircleDollarSign size={16} /> {set.cost}
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {shopTab === 'themes' && (Object.entries(THEMES) as [Match3ThemeId, typeof THEMES[Match3ThemeId]][]).map(([id, theme]) => {
                    let isUnlocked = unlockedThemes.includes(id);
                    if (isPremium) isUnlocked = true;
                    const isActive = activeTheme === id;
                    return (
                      <div key={id} className={`bg-white rounded-2xl p-4 flex flex-col items-center gap-3 border-4 transition-all ${isActive ? 'border-purple-500 shadow-md scale-105' : 'border-transparent shadow-sm'}`}>
                        <div className={`w-full aspect-video rounded-xl bg-gradient-to-br ${theme.bgClass}`} />
                        <div className="font-bold text-slate-700">{theme.name}</div>
                        {isUnlocked ? (
                          <button 
                            onClick={() => setActiveTheme(id)}
                            className={`w-full py-2 rounded-full font-bold text-sm ${isActive ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                          >
                            {isActive ? 'Equipped' : 'Equip'}
                          </button>
                        ) : (
                          <div className="w-full flex flex-col gap-2">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (coins >= theme.cost) {
                                  if (unlockTheme(id, theme.cost)) {
                                    setActiveTheme(id);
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

                </div>
              </div>

              <div className="p-4 bg-white border-t border-slate-200">
                <button 
                  onClick={() => setShowShop(false)}
                  className="w-full bg-slate-800 text-white py-4 rounded-full font-bold font-nunito text-xl hover:bg-slate-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game UI */}
      {gameState !== 'menu' && (
        <div className="flex flex-col h-full z-10 relative">
          
          <div className="p-4 flex justify-between items-center bg-white/10 backdrop-blur-md shadow-sm z-10 border-b border-white/20">
            <button onClick={() => setGameState('menu')} className="p-2 bg-white rounded-full text-slate-600 hover:bg-slate-50 shadow-md">
              <ArrowLeft size={28} />
            </button>
            <div className="bg-white/80 px-6 py-2 rounded-full font-comic font-bold text-slate-800 text-xl border-4 border-white">
              Level {currentLevel.id}
            </div>
            <div className="bg-slate-800 text-white px-4 py-2 rounded-full font-bold font-nunito shadow-lg">
              Score: {score}
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-4 z-10 w-full max-w-lg mx-auto">
            
            {/* HUD */}
            <div className="w-full flex justify-between items-end mb-6">
              <div className="bg-white/90 backdrop-blur p-4 rounded-3xl shadow-lg border-2 border-white flex-1 mr-4">
                <div className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-wide">Targets</div>
                <div className="flex flex-wrap gap-3">
                  {currentLevel.targets.map((t, i) => {
                    const targetEmoji = t.type === 'collect' && t.itemIndex !== undefined ? CANDY_SETS[activeCandySet].palette[t.itemIndex] : null;
                    const current = t.type === 'collect' && targetEmoji ? (collected[targetEmoji] || 0) : score;
                    const done = current >= t.amount;
                    return (
                      <div key={i} className={`flex items-center gap-2 font-bold font-nunito px-3 py-1.5 rounded-full shadow-sm ${done ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>
                        {t.type === 'collect' ? targetEmoji : '🎯'}
                        {Math.min(current, t.amount)} / {t.amount}
                      </div>
                    )
                  })}
                </div>
              </div>
              
              <div className="bg-white/90 backdrop-blur p-4 rounded-3xl shadow-lg border-2 border-white flex flex-col items-center min-w-[100px]">
                <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">Moves</div>
                <div className={`text-4xl font-comic font-bold ${moves <= 5 ? 'text-red-500 animate-pulse' : 'text-slate-800'}`}>
                  {moves}
                </div>
              </div>
            </div>

            {/* Grid */}
            <div className={`${themeConfig.tileBg} p-2 rounded-2xl w-full aspect-square shadow-inner relative max-w-[500px] backdrop-blur-sm touch-none`}>
              {/* Background Cells for clicks and selection highlights */}
              <div className="absolute inset-2 grid grid-cols-8 grid-rows-8 gap-1 z-0">
                {Array.from({ length: 64 }).map((_, i) => {
                  const x = i % 8;
                  const y = Math.floor(i / 8);
                  const isSelected = selectedPos?.x === x && selectedPos?.y === y;
                  return (
                    <div 
                      key={i} 
                      className="bg-black/10 rounded-lg w-full h-full relative cursor-pointer"
                      onPointerDown={(e) => handlePointerDown(e, x, y)}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                    >
                      {isSelected && (
                        <div className="absolute inset-0 ring-4 ring-white rounded-lg z-20 animate-pulse pointer-events-none" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Foreground Candies */}
              <div className="absolute inset-2 grid grid-cols-8 grid-rows-8 gap-1 z-10 pointer-events-none">
                <AnimatePresence>
                  {grid.flatMap(row => row.map(tile => {
                    if (!tile) return null;
                    const isSelected = selectedPos?.x === tile.x && selectedPos?.y === tile.y;
                    return (
                      <motion.div
                        key={tile.id}
                        layout
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        className="flex items-center justify-center text-3xl sm:text-4xl lg:text-5xl drop-shadow-md transition-transform"
                        style={{ 
                          gridColumn: tile.x + 1, 
                          gridRow: tile.y + 1,
                          zIndex: isSelected ? 30 : 10
                        }}
                      >
                        {tile.color}
                      </motion.div>
                    );
                  }))}
                </AnimatePresence>
              </div>

              {/* Combo Text Overlay */}
              <AnimatePresence>
                {comboText && (
                  <motion.div
                    key={comboText.id}
                    initial={{ scale: 0.5, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 1.5, opacity: 0, y: -20 }}
                    transition={{ type: 'spring', bounce: 0.5 }}
                    className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
                  >
                    <span className="text-5xl md:text-6xl font-comic font-bold text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]" style={{ WebkitTextStroke: '2px #ec4899' }}>
                      {comboText.text}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
            
          </div>
        </div>
      )}

      {/* Popups */}
      <AnimatePresence>
        {(gameState === 'levelwin' || gameState === 'gameover') && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }} animate={{ scale: 1, y: 0 }}
              className="bg-white p-10 rounded-[3rem] w-full max-w-sm text-center shadow-2xl relative border-8 border-slate-100"
            >
              {gameState === 'levelwin' ? (
                <>
                  <div className="flex justify-center gap-2 mb-6">
                    <Star size={48} className="fill-yellow-400 text-yellow-500 animate-bounce" style={{ animationDelay: '0s' }} />
                    <Star size={56} className="fill-yellow-400 text-yellow-500 animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <Star size={48} className="fill-yellow-400 text-yellow-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                  <h2 className="text-5xl font-comic font-bold text-pink-500 mb-2">Level Cleared!</h2>
                  <p className="text-lg font-nunito font-bold text-slate-500 mb-8">+50 Coins</p>
                  
                  <button 
                    onClick={() => {
                      const nextLevel = LEVELS.find(l => l.id === currentLevel.id + 1);
                      if (nextLevel) {
                        initGame(nextLevel);
                      } else {
                        setGameState('menu');
                      }
                    }}
                    className="w-full bg-pink-500 text-white text-2xl font-bold font-nunito py-4 rounded-full shadow-[0_6px_0_rgb(219,39,119)] hover:translate-y-1 hover:shadow-[0_2px_0_rgb(219,39,119)] active:translate-y-2 active:shadow-none transition-all flex items-center justify-center gap-3"
                  >
                    <Play fill="currentColor" size={24} /> Next Level
                  </button>
                </>
              ) : (
                <>
                  <div className="text-6xl mb-6">😢</div>
                  <h2 className="text-4xl font-comic font-bold text-slate-700 mb-8">Out of Moves!</h2>
                  
                  <button 
                    onClick={() => initGame(currentLevel)}
                    className="w-full bg-green-500 text-white text-2xl font-bold font-nunito py-4 rounded-full shadow-[0_6px_0_rgb(21,128,61)] hover:translate-y-1 hover:shadow-[0_2px_0_rgb(21,128,61)] active:translate-y-2 active:shadow-none transition-all flex items-center justify-center gap-3 mb-4"
                  >
                    <RotateCcw size={24} /> Try Again
                  </button>
                  <button 
                    onClick={() => setGameState('menu')}
                    className="w-full bg-slate-200 text-slate-600 text-xl font-bold font-nunito py-4 rounded-full hover:bg-slate-300 transition-all"
                  >
                    Back to Map
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
