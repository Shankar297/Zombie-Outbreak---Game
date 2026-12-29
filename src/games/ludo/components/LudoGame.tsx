import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Lightbulb, Sparkles, Crown, User, Bot, Smile } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLudoStore } from '../store/useLudoStore';
import { useProgressionStore } from '../store/useProgressionStore';
import { useSubscriptionStore } from '../../../store/useSubscriptionStore';
import { UnlockModal } from '../../../components/UnlockModal';
import { GameLoop } from '../engine/GameLoop';
import { FeedbackEngine } from '../engine/FeedbackEngine';
import { THEMES } from '../constants/themes';
import type { GameState } from '../types';

export default function LudoGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  const gameLoopRef = useRef<GameLoop | null>(null);

  const { gameState, startGame, resetGame, playersConfig, activeThemeId, setTheme } = useLudoStore();
  
  const { isPremium } = useSubscriptionStore();
  const { freeGamesPlayed } = useProgressionStore();
  
  // Game Setup State
  const [setupMode, setSetupMode] = useState<'mode' | 'config'>('mode');
  const [isSinglePlayer, setIsSinglePlayer] = useState(true);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const EMOJI_OPTIONS = [
    '🐶','🐱','🦊','🐼','🐨','🦁','🐸','🐙',
    '🦄','🐲','👽','🤖','👑','🎃','⚡','🔥',
    '🍕','🍩','🌈','🎯','🚀','🎮','💎','🏆'
  ];
  
  // Temporary config state before starting
  const [tempConfigs, setTempConfigs] = useState<any[]>([
    { name: '', isAI: false },
    { name: '', isAI: true, difficulty: 'medium' }
  ]);

  // Engine state mirror for minimal UI overlays
  const [engineState, setEngineState] = useState<GameState | null>(null);

  // Track window size to compute exact board position (mirrors Renderer formula)
  const [windowSize, setWindowSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const onResize = () => setWindowSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Compute board bounds (must match Renderer.ts constructor exactly)
  const boardBounds = (() => {
    const { w, h } = windowSize;
    const topReserved = 130;
    const bottomReserved = 90;
    const availableHeight = h - topReserved - bottomReserved;
    const size = Math.min(w * 0.98, availableHeight);
    const x = (w - size) / 2;
    const y = topReserved + (availableHeight - size) / 2;
    return { x, y, size };
  })();

  // Engine Lifecycle
  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameLoopRef.current) {
        gameLoopRef.current.stop();
        gameLoopRef.current = null;
      }
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const handleStateChange = (newState: GameState) => {
      setEngineState(newState);
      if (newState.status === 'gameover' && engineState?.status !== 'gameover') {
         // Increment free games played
         useProgressionStore.getState().incrementFreeGamesPlayed();
         
         // Play Win Sound
         FeedbackEngine.playWin();
         
         // Handle win exactly once
         const isHumanWin = !newState.players.find(p => p.color === newState.winner)?.isAI;
         if (isHumanWin) {
           useProgressionStore.getState().recordWin();
         } else {
           useProgressionStore.getState().recordLoss();
         }
      }
    };

    const initEngine = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      if (!gameLoopRef.current) {
        const theme = THEMES[activeThemeId] || THEMES.classic;
        gameLoopRef.current = new GameLoop(ctx, canvas.width, canvas.height, playersConfig, theme, handleStateChange);
      } else {
        gameLoopRef.current.handleResize(canvas.width, canvas.height, ctx);
      }
      gameLoopRef.current.start();
    };

    window.addEventListener('resize', initEngine);
    initEngine();

    return () => {
      window.removeEventListener('resize', initEngine);
      if (gameLoopRef.current) {
        gameLoopRef.current.stop();
      }
    };
  }, [gameState, playersConfig]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!gameLoopRef.current) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    gameLoopRef.current.handleClick(x, y);
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-900 touch-none select-none">
      <canvas 
        ref={canvasRef} 
        className="block w-full h-full" 
        onClick={handleCanvasClick}
      />
      
      <style>{`
        @keyframes floatUpAndFade {
          0% { transform: translateY(20px) scale(0.5); opacity: 0; }
          20% { transform: translateY(0px) scale(1.2); opacity: 1; }
          80% { transform: translateY(-30px) scale(1); opacity: 1; }
          100% { transform: translateY(-50px) scale(0.8); opacity: 0; }
        }
      `}</style>

      {/* HUD Layer */}
      <div className="absolute top-0 left-0 right-0 pt-12 px-4 flex justify-between items-center pointer-events-none" style={{ paddingTop: 'max(3rem, env(safe-area-inset-top, 1rem) + 2.5rem)' }}>
        <div className="flex gap-2">
          <button 
            className="p-3 bg-white/10 backdrop-blur-md rounded-full shadow-md text-white pointer-events-auto hover:bg-white/20 active:scale-95 transition-all"
            onClick={() => {
              if (gameState === 'playing') {
                resetGame();
              } else {
                navigate('/games');
              }
            }}
          >
            <ArrowLeft size={32} />
          </button>
          
          {engineState && engineState.status === 'playing' && (
            <button 
              className={`p-3 backdrop-blur-md rounded-full shadow-md pointer-events-auto active:scale-95 transition-all ${
                engineState.hintsEnabled ? 'bg-amber-500/80 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
              onClick={() => {
                engineState.hintsEnabled = !engineState.hintsEnabled;
                setEngineState({...engineState});
              }}
            >
              <Lightbulb size={32} />
            </button>
          )}
        </div>
        
        {engineState && engineState.status === 'playing' && !isPremium && (
           <div className="bg-red-500/80 backdrop-blur-md rounded-2xl px-6 py-2 shadow-lg border border-white/10 flex items-center">
              <span className="text-white font-bold font-nunito uppercase text-xs tracking-wider">
                 Free Trial: 1 Game Only
              </span>
           </div>
        )}

        {engineState && engineState.status === 'playing' && (
          <div className="relative pointer-events-auto">
            <button 
              className={`p-3 backdrop-blur-md rounded-full shadow-md transition-all ${
                showEmojiPicker ? 'bg-pink-500 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <Smile size={32} />
            </button>
            
            {showEmojiPicker && (
              <div className="absolute top-16 right-0 bg-slate-800/90 backdrop-blur-md border border-slate-600 rounded-2xl p-2 flex flex-col gap-2 shadow-2xl animate-in slide-in-from-top-2">
                {['😂', '😎', '😡', '😭', '❤️', '🎲'].map(emoji => (
                  <button
                    key={emoji}
                    className="text-3xl hover:scale-125 transition-transform p-2"
                    onClick={() => {
                      const humanPlayer = engineState.players.find(p => !p.isAI);
                      if (humanPlayer && gameLoopRef.current) {
                         gameLoopRef.current.sendEmoji(humanPlayer.color, emoji);
                      }
                      setShowEmojiPicker(false);
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Emojis Layer */}
      {engineState && engineState.emojis && engineState.emojis.length > 0 && (
        <div className="absolute inset-0 pointer-events-none z-30">
          {engineState.emojis.map(e => {
            let positionClasses = '';
            switch(e.playerColor) {
              case 'red': positionClasses = 'top-32 left-16'; break;
              case 'green': positionClasses = 'top-32 right-16'; break;
              case 'yellow': positionClasses = 'bottom-32 right-16'; break;
              case 'blue': positionClasses = 'bottom-32 left-16'; break;
            }
            return (
              <div 
                key={e.id}
                className={`absolute ${positionClasses} text-6xl drop-shadow-xl z-30`}
                style={{
                  animation: 'floatUpAndFade 2s ease-out forwards'
                }}
              >
                {e.emoji}
              </div>
            )
          })}
        </div>
      )}

      {/* Player Profiles Layer - pinned to actual board corners */}
      {engineState && engineState.status === 'playing' && (() => {
        const { x: bx, y: by, size: bs } = boardBounds;
        const CORNER_OFFSET = 6; // px gap from board edge
        const corners: Record<string, React.CSSProperties> = {
          // Red home = top-left → panel just above the board top-left corner
          red:    { left: bx + CORNER_OFFSET,                            bottom: window.innerHeight - by + CORNER_OFFSET },
          // Green home = top-right → panel just above the board top-right corner
          green:  { right: window.innerWidth - (bx + bs) + CORNER_OFFSET, bottom: window.innerHeight - by + CORNER_OFFSET },
          // Blue home = bottom-left → panel just below the board bottom-left corner
          blue:   { left: bx + CORNER_OFFSET,                            top: by + bs + CORNER_OFFSET },
          // Yellow home = bottom-right → panel just below the board bottom-right corner
          yellow: { right: window.innerWidth - (bx + bs) + CORNER_OFFSET, top: by + bs + CORNER_OFFSET },
        };
        return (
          <div className="absolute inset-0 pointer-events-none">
            {engineState.players.map(player => {
              const isTurn = engineState.currentTurn === player.color;
              const theme = THEMES[activeThemeId] || THEMES.classic;
              const colorCode = theme[player.color].base;
              const isRight = player.color === 'green' || player.color === 'yellow';

              return (
                <div
                  key={player.color}
                  className={`absolute flex items-center gap-2 transition-all duration-300 ${
                    isRight ? 'flex-row-reverse' : ''
                  } ${
                    isTurn ? 'scale-110 opacity-100' : 'scale-90 opacity-60'
                  }`}
                  style={corners[player.color]}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 ${
                      isTurn ? 'animate-pulse' : ''
                    }`}
                    style={{
                      backgroundColor: `${colorCode}80`,
                      borderColor: colorCode,
                      boxShadow: isTurn ? `0 0 12px ${colorCode}` : 'none',
                      flexShrink: 0
                    }}
                  >
                    {player.isAI ? <Bot size={20} color="#fff" /> : <User size={20} color="#fff" />}
                  </div>
                  <div className={`flex flex-col ${isRight ? 'items-end' : 'items-start'}`}>
                    <span className="text-white font-bold font-nunito text-xs drop-shadow-md leading-tight">
                      {player.name}
                    </span>
                    {isTurn && (
                      <span className="text-xs font-bold font-nunito text-amber-400 animate-bounce leading-tight">
                        Playing...
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* Game Over Overlay */}
      {engineState?.status === 'gameover' && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center pointer-events-auto z-50 backdrop-blur-sm">
          <div className="relative bg-slate-800 border-4 border-amber-500 rounded-3xl p-8 max-w-lg w-full text-center animate-in zoom-in shadow-2xl shadow-amber-500/20">
            <Sparkles className="absolute -top-6 -left-6 w-12 h-12 text-amber-400 animate-pulse" />
            <Sparkles className="absolute -bottom-6 -right-6 w-12 h-12 text-amber-400 animate-pulse" />
            <Crown className="w-20 h-20 text-amber-500 mx-auto mb-2 animate-bounce drop-shadow-lg" />
            <h2 className="text-5xl font-comic font-bold text-amber-500 mb-2 drop-shadow-md">Winner!</h2>
            <p className="text-2xl text-white font-bold capitalize mb-6 drop-shadow-md">
              {engineState.winner} {engineState.players.find(p => p.color === engineState.winner)?.isAI ? '(AI)' : '(Player)'} Wins!
            </p>
            
            <div className="bg-slate-900 rounded-2xl p-4 mb-8">
               <h3 className="text-xl font-bold text-slate-300 mb-4 border-b border-slate-700 pb-2">Match Stats</h3>
               <div className="grid grid-cols-4 gap-2 text-sm font-bold text-slate-400 mb-2">
                 <div className="text-left">Player</div>
                 <div>Captures</div>
                 <div>Sixes</div>
                 <div>Home</div>
               </div>
               <div className="space-y-2 max-h-[30vh] overflow-y-auto">
                 {engineState.players.map(p => {
                   const s = engineState.stats[p.color] || { captures: 0, sixes: 0, tokensHome: 0 };
                   const theme = THEMES[activeThemeId] || THEMES.classic;
                   const colorHex = theme[p.color].base;
                   return (
                     <div key={p.color} className="grid grid-cols-4 gap-2 items-center bg-slate-800 p-2 rounded-xl">
                       <div className="text-left flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: colorHex }}></div>
                          <span className="text-white truncate">{p.name}</span>
                       </div>
                       <div className="text-amber-400">{s.captures}</div>
                       <div className="text-blue-400">{s.sixes}</div>
                       <div className="text-emerald-400">{s.tokensHome}/4</div>
                     </div>
                   );
                 })}
               </div>
            </div>

            <button 
              onClick={() => {
                if (!isPremium && freeGamesPlayed >= 1) {
                  setShowUnlockModal(true);
                } else {
                  resetGame();
                }
              }}
              className="w-full bg-blue-600 py-4 rounded-2xl text-white font-bold text-xl hover:bg-blue-500 active:scale-95 transition-all shadow-lg"
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      {/* Main Menu Overlay */}
      {gameState === 'idle' && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center pointer-events-auto backdrop-blur-md z-50">
          <div className="bg-slate-800 border-4 border-slate-700 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
            <h2 className="text-5xl font-comic font-bold text-amber-500 mb-6 drop-shadow-md">Premium Ludo</h2>
            
            {setupMode === 'mode' && (
              <>
                <p className="text-slate-300 mb-4 font-nunito">Select Game Mode:</p>
                <div className="flex flex-col gap-4 mb-8">
                  <button
                    onClick={() => {
                      setIsSinglePlayer(true);
                      setTempConfigs([
                        { name: '', isAI: false },
                        { name: '', isAI: true, difficulty: 'medium' }
                      ]);
                      setSetupMode('config');
                    }}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white font-bold text-xl active:scale-95 transition-all shadow-lg"
                  >
                    1 Player vs AI
                  </button>
                  <button
                    onClick={() => {
                      setIsSinglePlayer(false);
                      setTempConfigs([
                        { name: '', isAI: false },
                        { name: '', isAI: false }
                      ]);
                      setSetupMode('config');
                    }}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-2xl text-white font-bold text-xl active:scale-95 transition-all shadow-lg"
                  >
                    Pass & Play
                  </button>
                </div>
              </>
            )}

            {setupMode === 'config' && (
              <>
                <div className="flex justify-between items-center mb-4">
                   <p className="text-slate-300 font-nunito">Configure Players:</p>
                   <button 
                     onClick={() => {
                       if (tempConfigs.length < 4) {
                         setTempConfigs([...tempConfigs, isSinglePlayer 
                           ? { name: '', isAI: true, difficulty: 'medium' }
                           : { name: '', isAI: false }
                         ]);
                       }
                     }}
                     disabled={tempConfigs.length >= 4}
                     className="bg-slate-700 text-white px-3 py-1 rounded-lg text-sm font-bold disabled:opacity-50"
                   >
                     + Add Player
                   </button>
                </div>

                <div className="space-y-3 mb-6 text-left max-h-[40vh] overflow-y-auto">
                  {tempConfigs.map((cfg, i) => (
                    <div key={i} className="flex flex-col gap-2 bg-slate-700 p-3 rounded-xl border border-slate-600">
                      <div className="flex items-center gap-3">
                        <span className="text-amber-500 font-bold font-comic w-6">P{i + 1}</span>
                        <input 
                          type="text" 
                          placeholder={cfg.isAI ? `Jarvis ${i}` : `Player ${i + 1}`}
                          value={cfg.name}
                          onChange={(e) => {
                            const newCfg = [...tempConfigs];
                            newCfg[i].name = e.target.value;
                            setTempConfigs(newCfg);
                          }}
                          maxLength={10}
                          className="flex-1 bg-slate-800 text-white px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-nunito text-sm"
                        />
                        {i > 1 && (
                          <button 
                            onClick={() => setTempConfigs(tempConfigs.filter((_, idx) => idx !== i))}
                            className="text-red-400 hover:text-red-300 font-bold px-2"
                          >
                            X
                          </button>
                        )}
                      </div>
                      
                      {cfg.isAI && (
                        <div className="flex gap-2 mb-1">
                           {['easy', 'medium', 'hard'].map(diff => (
                             <button
                               key={diff}
                               onClick={() => {
                                  const newCfg = [...tempConfigs];
                                  newCfg[i].difficulty = diff;
                                  setTempConfigs(newCfg);
                               }}
                               className={`px-2 py-1 text-xs rounded-md font-bold capitalize transition-all ${
                                 cfg.difficulty === diff 
                                   ? 'bg-amber-500 text-slate-900' 
                                   : 'bg-slate-800 text-slate-400'
                               }`}
                             >
                               {diff}
                             </button>
                           ))}
                        </div>
                      )}

                      {/* Emoji Token Picker */}
                      <div className="mt-1">
                        <p className="text-xs text-slate-400 mb-1 font-nunito">Token Emoji (optional):</p>
                        <div className="flex flex-wrap gap-1">
                          {/* No emoji / circle option */}
                          <button
                            onClick={() => {
                              const newCfg = [...tempConfigs];
                              newCfg[i].emoji = undefined;
                              setTempConfigs(newCfg);
                            }}
                            className={`w-8 h-8 rounded-lg text-sm flex items-center justify-center border-2 transition-all ${
                              !cfg.emoji
                                ? 'border-amber-400 bg-amber-400/20'
                                : 'border-slate-600 bg-slate-800 hover:border-slate-500'
                            }`}
                            title="Default circle"
                          >
                            ⬤
                          </button>
                          {EMOJI_OPTIONS.map(em => {
                            const takenByOther = tempConfigs.some((c, idx) => idx !== i && c.emoji === em);
                            const isSelected = cfg.emoji === em;
                            return (
                              <button
                                key={em}
                                disabled={takenByOther}
                                onClick={() => {
                                  const newCfg = [...tempConfigs];
                                  newCfg[i].emoji = isSelected ? undefined : em;
                                  setTempConfigs(newCfg);
                                }}
                                className={`w-8 h-8 rounded-lg text-base flex items-center justify-center border-2 transition-all ${
                                  takenByOther
                                    ? 'border-slate-700 bg-slate-800/50 opacity-30 cursor-not-allowed'
                                    : isSelected
                                    ? 'border-amber-400 bg-amber-400/20 scale-110'
                                    : 'border-slate-600 bg-slate-800 hover:border-slate-400 hover:scale-105'
                                }`}
                                title={takenByOther ? 'Already taken' : em}
                              >
                                {em}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mb-6 flex flex-col gap-2">
                  <p className="text-slate-300 font-nunito text-left">Select Theme:</p>
                  <div className="flex gap-2 flex-wrap">
                    {Object.values(THEMES).map(theme => (
                      <button
                        key={theme.id}
                        onClick={() => setTheme(theme.id)}
                        className={`px-3 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                          activeThemeId === theme.id 
                            ? 'border-amber-500 bg-amber-500/20 text-amber-500' 
                            : 'border-slate-600 bg-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {theme.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => setSetupMode('mode')}
                    className="flex-1 py-3 bg-slate-600 rounded-xl text-white font-bold hover:bg-slate-500 active:scale-95 transition-all shadow-md"
                  >
                    Back
                  </button>
                  <button 
                    onClick={() => {
                       if (!isPremium && freeGamesPlayed >= 1) {
                         setShowUnlockModal(true);
                         return;
                       }
                       FeedbackEngine.playStart();
                       startGame(tempConfigs.map((c, i) => ({
                         ...c,
                         name: c.name.trim() || (c.isAI ? `Bot ${i}` : `Player ${i + 1}`)
                       })));
                       setSetupMode('mode');
                    }}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 rounded-xl text-white font-bold hover:bg-blue-500 active:scale-95 transition-all shadow-md"
                  >
                    <Check size={20} /> Play
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      
      {showUnlockModal && (
        <UnlockModal
          isOpen={showUnlockModal}
          onClose={() => {
            setShowUnlockModal(false);
            navigate('/games'); // Send back to games hub if they refuse to unlock
          }}
        />
      )}
    </div>
  );
}
