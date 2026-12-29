import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, Settings2, RotateCcw, Trophy, Star, CircleDollarSign } from 'lucide-react';
import { useRunnerProgress, type CharacterId, type ThemeId } from '../store/useRunnerProgress';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import { RunnerEngine } from '../components/runner/GameEngine';
import { playSuccess } from '../utils/audio';
import { playNote, playErrorSound } from '../utils/synth';

const CHARACTERS: Record<CharacterId, { emoji: string, name: string, cost: number }> = {
  boy: { emoji: '👦', name: 'Boy', cost: 0 },
  girl: { emoji: '👧', name: 'Girl', cost: 0 },
  bunny: { emoji: '🐰', name: 'Bunny', cost: 50 },
  panda: { emoji: '🐼', name: 'Panda', cost: 100 },
  dino: { emoji: '🦖', name: 'Dino', cost: 200 },
  robot: { emoji: '🤖', name: 'Robot', cost: 500 },
  alien: { emoji: '👽', name: 'Alien', cost: 200 },
  ghost: { emoji: '👻', name: 'Ghost', cost: 300 },
  ninja: { emoji: '🥷', name: 'Ninja', cost: 300 },
  superhero: { emoji: '🦸', name: 'Hero', cost: 500 },
  mage: { emoji: '🧙', name: 'Mage', cost: 500 },
  fairy: { emoji: '🧚', name: 'Fairy', cost: 400 },
  vampire: { emoji: '🧛', name: 'Vampire', cost: 600 },
  mermaid: { emoji: '🧜', name: 'Mermaid', cost: 450 },
  zombie: { emoji: '🧟', name: 'Zombie', cost: 150 },
  astronaut: { emoji: '👨‍🚀', name: 'Astronaut', cost: 800 },
  clown: { emoji: '🤡', name: 'Clown', cost: 250 },
  cowboy: { emoji: '🤠', name: 'Cowboy', cost: 350 },
  unicorn: { emoji: '🦄', name: 'Unicorn', cost: 1000 },
  dragon: { emoji: '🐉', name: 'Dragon', cost: 1200 },
  tiger: { emoji: '🐯', name: 'Tiger', cost: 250 },
  lion: { emoji: '🦁', name: 'Lion', cost: 300 },
  monkey: { emoji: '🐵', name: 'Monkey', cost: 100 },
  frog: { emoji: '🐸', name: 'Frog', cost: 50 },
  fox: { emoji: '🦊', name: 'Fox', cost: 400 },
  cat: { emoji: '🐱', name: 'Cat', cost: 200 },
  dog: { emoji: '🐶', name: 'Dog', cost: 150 },
  bear: { emoji: '🐻', name: 'Bear', cost: 350 },
  koala: { emoji: '🐨', name: 'Koala', cost: 400 },
  penguin: { emoji: '🐧', name: 'Penguin', cost: 600 },
  pig: { emoji: '🐷', name: 'Pig', cost: 100 },
  mouse: { emoji: '🐭', name: 'Mouse', cost: 50 },
  chicken: { emoji: '🐔', name: 'Chicken', cost: 150 },
  octopus: { emoji: '🐙', name: 'Octopus', cost: 500 },
  crab: { emoji: '🦀', name: 'Crab', cost: 300 },
  snail: { emoji: '🐌', name: 'Snail', cost: 100 }
};

const THEMES: Record<ThemeId, { name: string, cost: number, bg: string }> = {
  jungle: { name: 'Jungle', cost: 0, bg: 'bg-emerald-500' },
  space: { name: 'Space', cost: 300, bg: 'bg-slate-900' },
  industrial: { name: 'Industrial', cost: 400, bg: 'bg-gray-700' },
  flowerpark: { name: 'Flower Park', cost: 200, bg: 'bg-pink-400' },
  heaven: { name: 'Heaven', cost: 800, bg: 'bg-sky-300' },
  hell: { name: 'Hell', cost: 800, bg: 'bg-red-800' }
};

export default function KidsRunner() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<RunnerEngine | null>(null);
  
  const { 
    coins, bestScore, unlockedCharacters, unlockedThemes, playMode,
    addCoins, updateBestScore, unlockCharacter, unlockTheme, 
    setPlayMode, loadState 
  } = useRunnerProgress();
  
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover' | 'settings' | 'shop'>('menu');
  const [currentScore, setCurrentScore] = useState(0);
  const [runCoins, setRunCoins] = useState(0); // Coins earned this run
  
  const [comboText, setComboText] = useState<{ text: string, id: number } | null>(null);
  const lastPopupScoreRef = useRef(0);
  
  const [selectedChar, setSelectedChar] = useState<CharacterId>('boy');
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('jungle');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [babyMode, setBabyMode] = useState(false);

  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  useEffect(() => { loadState(); }, []);

  // Initialize engine when in playing state
  useEffect(() => {
    if (gameState === 'playing' && canvasRef.current) {
      if (engineRef.current) {
        engineRef.current.destroy();
      }
      
      engineRef.current = new RunnerEngine(canvasRef.current, {
        theme: selectedTheme,
        character: CHARACTERS[selectedChar].emoji,
        playMode,
        babyMode,
        onScoreUpdate: (score) => {
          setCurrentScore(score);
        },
        onCoinCollect: () => {
          setRunCoins(c => c + 1);
          if (soundEnabled) {
            if (babyMode) playNote('C5', 0.1, 'piano');
            else playNote('E5', 0.1, 'xylophone');
          }
        },
        onGameOver: () => {
          setGameState('gameover');
          if (soundEnabled) playErrorSound();
        },
        onJump: () => {
          if (soundEnabled) {
            if (babyMode) playNote('G4', 0.1, 'xylophone');
            else playNote('C4', 0.2, 'piano');
          }
        }
      });
      
      engineRef.current.start();
    }
    
    return () => {
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
    };
  }, [gameState, babyMode]);

  // Handle Game Over Side Effects
  useEffect(() => {
    if (gameState === 'gameover') {
      if (!babyMode) {
        if (currentScore > bestScore) {
          playSuccess(); // new high score
        }
        updateBestScore(currentScore);
        if (runCoins > 0) {
          addCoins(runCoins);
        }
      }
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState !== 'playing') {
      lastPopupScoreRef.current = 0;
      return;
    }
    
    const milestones = [50, 100, 150, 200, 300, 500, 800, 1200, 1500];
    const texts = ['Good!', 'Great!', 'Awesome!', 'Super!', 'Fabulous!', 'Incredible!', 'Unstoppable!', 'Legendary!', 'Godlike!'];
    
    for (let i = milestones.length - 1; i >= 0; i--) {
      if (currentScore >= milestones[i] && lastPopupScoreRef.current < milestones[i]) {
        lastPopupScoreRef.current = milestones[i];
        const id = Date.now();
        setComboText({ text: texts[i], id });
        setTimeout(() => {
          setComboText(prev => prev?.id === id ? null : prev);
        }, 1500);
        break;
      }
    }
  }, [currentScore, gameState]);

  const startGame = () => {
    setCurrentScore(0);
    setRunCoins(0);
    setGameState('playing');
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    // Only jump if we touch the canvas, ignore UI buttons
    if (gameState === 'playing' && engineRef.current && (e.target as HTMLElement).tagName === 'CANVAS') {
      e.preventDefault();
      const direction = e.clientX < window.innerWidth / 2 ? 'left' : 'right';
      engineRef.current.jump(direction);
    }
  };


  return (
    <div className="w-full h-full flex flex-col bg-slate-900 overflow-hidden relative selection:bg-transparent touch-none">
      
      {/* Game Canvas Overlay */}
      {gameState === 'playing' && (
        <div className="absolute inset-0 z-0" onPointerDown={handlePointerDown}>
          <canvas 
            ref={canvasRef}
            className="w-full h-full block"
          />
        </div>
      )}

      {/* Playing UI overlay */}
      {gameState === 'playing' && (
        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-10 pointer-events-none">
          <div className="flex gap-4">
            <button 
              onClick={() => setGameState('gameover')}
              className="bg-red-500/90 text-white backdrop-blur-md w-12 h-12 rounded-full shadow-lg pointer-events-auto font-bold text-xl border-4 border-red-300 flex items-center justify-center hover:bg-red-400 active:scale-95 transition-all"
            >
              ✕
            </button>
            <div className="bg-white/90 backdrop-blur-md px-6 py-2 rounded-full shadow-lg pointer-events-auto font-comic font-bold text-slate-800 text-xl border-4 border-slate-200">
              Score: {currentScore}
            </div>
            <div className="bg-yellow-400 px-6 py-2 rounded-full shadow-lg pointer-events-auto font-comic font-bold text-yellow-900 text-xl border-4 border-yellow-200 flex items-center gap-2">
              <CircleDollarSign size={24} /> {runCoins}
            </div>
          </div>
        </div>
      )}
      
      {/* Motivational Popup */}
      <AnimatePresence>
        {comboText && gameState === 'playing' && (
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

      {/* Main Menu */}
      <AnimatePresence>
        {gameState === 'menu' && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center ${THEMES[selectedTheme].bg} transition-colors duration-1000`}
          >
            <div className="absolute top-6 left-6">
              <button onClick={() => navigate('/games')} className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full text-white transition-all shadow-md">
                <ArrowLeft size={32} />
              </button>
            </div>
            <div className="absolute top-6 right-6 flex gap-4">
              <div className="bg-yellow-400 px-4 py-2 rounded-full font-bold font-nunito text-yellow-900 flex items-center gap-2 shadow-lg">
                <CircleDollarSign size={20} /> {coins}
              </div>
              <button onClick={() => setGameState('settings')} className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full text-white transition-all shadow-md">
                <Settings2 size={24} />
              </button>
            </div>

            <motion.h1 
              animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}
              className="text-6xl md:text-8xl font-comic font-bold text-white drop-shadow-xl mb-6 text-center"
            >
              Endless<br/>Runner!
            </motion.h1>

            <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm mb-12 flex items-center shadow-lg w-64 relative">
              <div 
                className="absolute top-2 bottom-2 w-[calc(50%-8px)] bg-white rounded-full transition-all duration-300 shadow-sm"
                style={{ left: playMode === 'horizontal' ? '8px' : 'calc(50% + 4px)' }}
              />
              <button 
                onClick={() => setPlayMode('horizontal')}
                className={`flex-1 py-3 text-center z-10 font-bold font-nunito transition-colors ${playMode === 'horizontal' ? 'text-indigo-600' : 'text-white'}`}
              >
                Horizontal
              </button>
              <button 
                onClick={() => setPlayMode('vertical')}
                className={`flex-1 py-3 text-center z-10 font-bold font-nunito transition-colors ${playMode === 'vertical' ? 'text-indigo-600' : 'text-white'}`}
              >
                Vertical
              </button>
            </div>

            <button 
              onClick={() => setBabyMode(!babyMode)}
              className={`mb-12 px-6 py-2 rounded-full font-bold font-nunito flex items-center gap-2 transition-colors ${babyMode ? 'bg-pink-500 text-white shadow-md ring-4 ring-pink-300' : 'bg-white/20 text-white hover:bg-white/30'}`}
            >
              👶 Baby Mode: {babyMode ? 'ON' : 'OFF'}
            </button>

            <button 
              onClick={startGame}
              className="bg-green-500 text-white text-4xl font-comic font-bold px-12 py-6 rounded-full shadow-[0_10px_0_rgb(21,128,61)] hover:translate-y-2 hover:shadow-[0_2px_0_rgb(21,128,61)] transition-all active:shadow-none mb-8 flex items-center gap-4"
            >
              <Play size={40} fill="currentColor" /> Play
            </button>

            <button 
              onClick={() => setGameState('shop')}
              className="bg-white/20 text-white font-nunito font-bold px-8 py-3 rounded-full hover:bg-white/30 transition-all flex items-center gap-2 shadow-md"
            >
              <Star size={20} /> Change Character & Theme
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over Screen */}
      <AnimatePresence>
        {gameState === 'gameover' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <div className="bg-white p-8 md:p-12 rounded-[3rem] max-w-lg w-full text-center shadow-2xl relative overflow-hidden border-8 border-slate-100">
              
              <h2 className="text-5xl font-comic font-bold text-slate-800 mb-8">{babyMode ? 'Good Job!' : 'Game Over!'}</h2>
              
              {!babyMode && (
                <div className="bg-slate-50 p-6 rounded-3xl mb-8 border-4 border-slate-100">
                  <div className="text-xl font-nunito text-slate-500 font-bold mb-1">Score</div>
                  <div className="text-6xl font-comic font-bold text-indigo-500 mb-6">{currentScore}</div>
                  
                  <div className="flex justify-between items-center border-t-2 border-slate-200 pt-6 px-4">
                    <div>
                      <div className="text-sm font-nunito text-slate-400 font-bold">Best Score</div>
                      <div className="text-2xl font-comic font-bold text-slate-700 flex items-center gap-2 justify-center">
                        <Trophy size={20} className="text-yellow-500" /> {Math.max(currentScore, bestScore)}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-nunito text-slate-400 font-bold">Coins Earned</div>
                      <div className="text-2xl font-comic font-bold text-yellow-500 flex items-center gap-2 justify-center">
                        <CircleDollarSign size={20} /> {runCoins}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-4">
                <button 
                  onClick={startGame}
                  className="w-full bg-green-500 text-white text-2xl font-bold font-nunito py-5 rounded-full shadow-[0_6px_0_rgb(21,128,61)] hover:translate-y-1 hover:shadow-[0_2px_0_rgb(21,128,61)] active:translate-y-2 active:shadow-none transition-all flex items-center justify-center gap-3"
                >
                  <RotateCcw size={28} /> Play Again
                </button>
                <button 
                  onClick={() => setGameState('menu')}
                  className="w-full bg-slate-200 text-slate-700 text-xl font-bold font-nunito py-4 rounded-full hover:bg-slate-300 transition-all"
                >
                  Main Menu
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shop / Character Select */}
      <AnimatePresence>
        {gameState === 'shop' && (
          <motion.div 
            initial={{ opacity: 0, y: '100%' }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: '100%' }}
            className="absolute inset-0 z-40 bg-slate-100 flex flex-col p-6 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-8">
              <button onClick={() => setGameState('menu')} className="p-3 bg-white rounded-full text-slate-600 hover:bg-slate-200 shadow-sm">
                <ArrowLeft size={28} />
              </button>
              <h2 className="text-3xl font-comic font-bold text-slate-800">Customize</h2>
              <div className="bg-yellow-400 px-4 py-2 rounded-full font-bold font-nunito text-yellow-900 flex items-center gap-2 shadow-sm">
                <CircleDollarSign size={20} /> {coins}
              </div>
            </div>

            <h3 className="text-2xl font-nunito font-bold text-slate-700 mb-4">Characters</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
              {(Object.entries(CHARACTERS) as [CharacterId, typeof CHARACTERS[CharacterId]][]).map(([id, char]) => {
                let isUnlocked = unlockedCharacters.includes(id);
                if (isPremium) isUnlocked = true;
                const isSelected = selectedChar === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      if (isUnlocked) setSelectedChar(id);
                      else if (coins >= char.cost) {
                        if (unlockCharacter(id, char.cost)) {
                          setSelectedChar(id);
                          playSuccess();
                        }
                      } else {
                        setShowUnlockModal(true);
                      }
                    }}
                    className={`p-6 rounded-3xl flex flex-col items-center gap-3 transition-all ${
                      isSelected ? 'bg-indigo-500 text-white ring-4 ring-indigo-300 scale-105' : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-6xl">{char.emoji}</div>
                    <div className="font-bold font-nunito text-lg">{char.name}</div>
                    {!isUnlocked && (
                      <div className="w-full flex flex-col gap-2 mt-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (coins >= char.cost) {
                              if (unlockCharacter(id, char.cost)) {
                                setSelectedChar(id);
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
                  </button>
                );
              })}
            </div>

            <h3 className="text-2xl font-nunito font-bold text-slate-700 mb-4">Themes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-20">
              {(Object.entries(THEMES) as [ThemeId, typeof THEMES[ThemeId]][]).map(([id, theme]) => {
                let isUnlocked = unlockedThemes.includes(id);
                if (isPremium) isUnlocked = true;
                const isSelected = selectedTheme === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      if (isUnlocked) setSelectedTheme(id);
                      else if (coins >= theme.cost) {
                        if (unlockTheme(id, theme.cost)) {
                          setSelectedTheme(id);
                          playSuccess();
                        }
                      } else {
                        setShowUnlockModal(true);
                      }
                    }}
                    className={`p-6 rounded-3xl flex items-center justify-between transition-all ${theme.bg} ${
                      isSelected ? 'ring-4 ring-white scale-[1.02]' : 'opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div className="font-bold font-nunito text-white text-2xl drop-shadow-md">{theme.name}</div>
                    {!isUnlocked ? (
                      <div className="flex flex-col gap-2 min-w-[120px]">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (coins >= theme.cost) {
                              if (unlockTheme(id, theme.cost)) {
                                setSelectedTheme(id);
                                playSuccess();
                              }
                            } else {
                              setShowUnlockModal(true);
                            }
                          }}
                          className={`w-full py-2 rounded-full font-bold text-sm flex items-center justify-center gap-1 ${coins >= theme.cost ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-300' : 'bg-white/20 text-white/50 cursor-pointer hover:bg-white/30'}`}
                        >
                          <CircleDollarSign size={16} /> {theme.cost}
                        </button>
                      </div>
                    ) : isSelected && (
                      <div className="bg-white text-slate-900 px-4 py-1 rounded-full text-sm font-bold">Equipped</div>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Screen */}
      <AnimatePresence>
        {gameState === 'settings' && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setGameState('menu')}
          >
            <div className="bg-white p-8 rounded-3xl max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
              <h2 className="text-3xl font-comic font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Settings2 className="text-indigo-500" /> Settings
              </h2>
              <div className="flex items-center justify-between mb-8">
                <span className="text-xl font-nunito font-bold text-slate-600">Sound Effects</span>
                <button onClick={() => setSoundEnabled(!soundEnabled)} className={`w-16 h-8 rounded-full transition-colors relative ${soundEnabled ? 'bg-green-500' : 'bg-slate-300'}`}>
                  <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-all ${soundEnabled ? 'left-9' : 'left-1'}`} />
                </button>
              </div>
              <button onClick={() => setGameState('menu')} className="w-full bg-slate-800 text-white py-4 rounded-full font-bold font-nunito text-xl hover:bg-slate-700">
                Done
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
