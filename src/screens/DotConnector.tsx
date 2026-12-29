import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RefreshCw, Star, Grid, ChevronRight, Trophy, Sparkles, Lightbulb, RotateCcw } from 'lucide-react';
import { playTap, playSuccess } from '../utils/audio';
import { LEVELS, type DotPair } from '../data/dotConnectorLevels';

export function DotConnector() {
  const navigate = useNavigate();
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [completedLevels, setCompletedLevels] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('dot_connector_completed');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const levelConfig = LEVELS[currentLevelIdx];
  const gridSize = levelConfig.size;

  // State mapping each color ID to its path of [row, col] coordinates
  const [paths, setPaths] = useState<Record<string, [number, number][]>>({});
  const [activeColorId, setActiveColorId] = useState<string | null>(null);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showLevelModal, setShowLevelModal] = useState(false);

  // Active Hint State: stores color ID currently being shown as an animated guide hint
  const [activeHintColorId, setActiveHintColorId] = useState<string | null>(null);
  const [hintMessage, setHintMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDraggingRef = useRef<boolean>(false);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize paths when level changes
  const initLevel = useCallback(() => {
    setPaths({});
    setActiveColorId(null);
    setActiveHintColorId(null);
    setShowWinModal(false);
    setHintMessage(null);
  }, []);

  useEffect(() => {
    initLevel();
  }, [currentLevelIdx, initLevel]);

  // Helper to check if two points match
  const isSamePoint = (p1: [number, number], p2: [number, number]) => p1[0] === p2[0] && p1[1] === p2[1];

  // Helper to check if a point is an endpoint for a color
  const getEndpointColor = (r: number, c: number): DotPair | undefined => {
    return levelConfig.pairs.find(p => isSamePoint(p.start, [r, c]) || isSamePoint(p.end, [r, c]));
  };

  // Helper to check if path for a color connects its start & end endpoints
  const isColorConnected = useCallback((pair: DotPair, currentPaths: Record<string, [number, number][]>) => {
    const path = currentPaths[pair.id];
    if (!path || path.length < 2) return false;
    const first = path[0];
    const last = path[path.length - 1];
    return (
      (isSamePoint(first, pair.start) && isSamePoint(last, pair.end)) ||
      (isSamePoint(first, pair.end) && isSamePoint(last, pair.start))
    );
  }, []);

  // Compute stats (flows connected & grid coverage)
  const connectedCount = levelConfig.pairs.filter(p => isColorConnected(p, paths)).length;
  const totalFlows = levelConfig.pairs.length;
  
  const filledCellsCount = new Set(
    Object.values(paths).flatMap(p => p.map(([r, c]) => `${r},${c}`))
  ).size;
  const totalCells = gridSize * gridSize;
  const coveragePercent = Math.round((filledCellsCount / totalCells) * 100);

  // Check win condition
  useEffect(() => {
    if (connectedCount === totalFlows && totalFlows > 0) {
      playSuccess();
      setShowWinModal(true);
      if (!completedLevels.includes(levelConfig.level)) {
        const nextCompleted = [...completedLevels, levelConfig.level];
        setCompletedLevels(nextCompleted);
        try {
          localStorage.setItem('dot_connector_completed', JSON.stringify(nextCompleted));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [connectedCount, totalFlows, levelConfig.level, completedLevels]);

  // Hint Button Handler: Shows in-game visual guide path instead of auto-completing
  const handleHint = () => {
    // Find first unconnected color pair
    const unconnected = levelConfig.pairs.find(p => !isColorConnected(p, paths));
    if (!unconnected) {
      setHintMessage('All dots are already connected!');
      setTimeout(() => setHintMessage(null), 2500);
      return;
    }

    playTap();
    // Toggle or show visual guide hint on canvas for this color
    setActiveHintColorId(unconnected.id);
    setHintMessage(`Hint Guide: Follow the glowing dashed path for ${unconnected.colorName}!`);

    // Auto dismiss hint message toast after 4 seconds
    setTimeout(() => {
      setHintMessage(null);
    }, 4000);
  };

  // Render Canvas
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cellSize = width / gridSize;

    // Clear background (Sleek dark puzzle grid aesthetic)
    ctx.fillStyle = '#151C28';
    ctx.fillRect(0, 0, width, height);

    // 1. Draw cell background highlights for active player paths
    Object.entries(paths).forEach(([colorId, path]) => {
      const pair = levelConfig.pairs.find(p => p.id === colorId);
      if (!pair) return;

      ctx.fillStyle = pair.bgTint;
      path.forEach(([r, c]) => {
        const x = c * cellSize;
        const y = r * cellSize;
        ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
      });
    });

    // 2. Draw Grid Lines
    ctx.strokeStyle = '#2A364B';
    ctx.lineWidth = 1.5;

    for (let i = 0; i <= gridSize; i++) {
      // Horizontal lines
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(width, i * cellSize);
      ctx.stroke();

      // Vertical lines
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, height);
      ctx.stroke();
    }

    // 3. Draw Player Path Lines
    Object.entries(paths).forEach(([colorId, path]) => {
      const pair = levelConfig.pairs.find(p => p.id === colorId);
      if (!pair || path.length === 0) return;

      ctx.strokeStyle = pair.color;
      ctx.lineWidth = cellSize * 0.38;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      path.forEach(([r, c], idx) => {
        const cx = c * cellSize + cellSize / 2;
        const cy = r * cellSize + cellSize / 2;
        if (idx === 0) {
          ctx.moveTo(cx, cy);
        } else {
          ctx.lineTo(cx, cy);
        }
      });
      ctx.stroke();
    });

    // 4. Draw Animated In-Game Hint Guide Path (if hint is active)
    if (activeHintColorId) {
      const hintPair = levelConfig.pairs.find(p => p.id === activeHintColorId);
      if (hintPair) {
        ctx.save();
        ctx.strokeStyle = hintPair.color;
        ctx.lineWidth = cellSize * 0.24;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Glowing effect
        ctx.shadowColor = hintPair.color;
        ctx.shadowBlur = 14;

        // Animated crawling dash offset
        const offset = (Date.now() / 40) % 16;
        ctx.setLineDash([8, 8]);
        ctx.lineDashOffset = -offset;

        ctx.beginPath();
        hintPair.solution.forEach(([r, c], idx) => {
          const cx = c * cellSize + cellSize / 2;
          const cy = r * cellSize + cellSize / 2;
          if (idx === 0) {
            ctx.moveTo(cx, cy);
          } else {
            ctx.lineTo(cx, cy);
          }
        });
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Draw Endpoint Dots
    levelConfig.pairs.forEach(pair => {
      const isConnected = isColorConnected(pair, paths);

      [pair.start, pair.end].forEach(([r, c]) => {
        const cx = c * cellSize + cellSize / 2;
        const cy = r * cellSize + cellSize / 2;
        const radius = cellSize * 0.32;

        // Outer glow on connection
        if (isConnected) {
          ctx.beginPath();
          ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
          ctx.fillStyle = pair.bgTint;
          ctx.fill();
        }

        // Main Dot Circle
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = pair.color;
        ctx.shadowColor = pair.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0; // reset

        // Inner 3D Highlight Shine
        ctx.beginPath();
        ctx.arc(cx - radius * 0.3, cy - radius * 0.3, radius * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fill();
      });
    });
  }, [gridSize, levelConfig.pairs, paths, isColorConnected, activeHintColorId]);

  // Animation Loop for hint line & Canvas resizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const displayWidth = parent.clientWidth;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = displayWidth * dpr;
    canvas.height = displayWidth * dpr;

    let running = true;
    const loop = () => {
      if (!running) return;
      drawCanvas();
      if (activeHintColorId) {
        animationFrameRef.current = requestAnimationFrame(loop);
      }
    };

    loop();

    return () => {
      running = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [drawCanvas, activeHintColorId]);

  // Touch / Pointer Event Handlers for Dragging Paths
  const getCellFromPointer = (e: React.PointerEvent): [number, number] | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return null;

    const cellSize = rect.width / gridSize;
    const c = Math.floor(x / cellSize);
    const r = Math.floor(y / cellSize);

    if (r >= 0 && r < gridSize && c >= 0 && c < gridSize) {
      return [r, c];
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const cell = getCellFromPointer(e);
    if (!cell) return;

    const [r, c] = cell;
    const endpoint = getEndpointColor(r, c);

    if (endpoint) {
      // Start dragging from an endpoint
      playTap();
      isDraggingRef.current = true;
      setActiveColorId(endpoint.id);
      
      // If user starts drawing on the hint color, hide the hint
      if (activeHintColorId === endpoint.id) {
        setActiveHintColorId(null);
      }

      setPaths(prev => ({
        ...prev,
        [endpoint.id]: [[r, c]]
      }));
    } else {
      // Check if clicking on an existing path segment
      for (const pair of levelConfig.pairs) {
        const path = paths[pair.id];
        if (path) {
          const idx = path.findIndex(p => isSamePoint(p, [r, c]));
          if (idx !== -1) {
            playTap();
            isDraggingRef.current = true;
            setActiveColorId(pair.id);
            if (activeHintColorId === pair.id) {
              setActiveHintColorId(null);
            }
            // Truncate path up to this clicked point
            setPaths(prev => ({
              ...prev,
              [pair.id]: path.slice(0, idx + 1)
            }));
            break;
          }
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !activeColorId) return;
    const cell = getCellFromPointer(e);
    if (!cell) return;

    const [r, c] = cell;

    setPaths(prev => {
      const currentPath = prev[activeColorId] || [];
      if (currentPath.length === 0) return prev;

      const lastPoint = currentPath[currentPath.length - 1];
      if (isSamePoint(lastPoint, [r, c])) return prev;

      // Check orthogonal adjacency (|r2-r1| + |c2-c1| === 1)
      const isOrthogonal = Math.abs(r - lastPoint[0]) + Math.abs(c - lastPoint[1]) === 1;
      if (!isOrthogonal) return prev;

      // Backtracking: If moving onto the second to last point, pop the last point
      if (currentPath.length >= 2 && isSamePoint(currentPath[currentPath.length - 2], [r, c])) {
        return {
          ...prev,
          [activeColorId]: currentPath.slice(0, currentPath.length - 1)
        };
      }

      // Check if current active path has already reached its target endpoint
      const activePair = levelConfig.pairs.find(p => p.id === activeColorId);
      if (activePair) {
        const startEndpoint = activePair.start;
        const endEndpoint = activePair.end;
        const firstPoint = currentPath[0];
        const targetEndpoint = isSamePoint(firstPoint, startEndpoint) ? endEndpoint : startEndpoint;

        // If path already ended on target, don't extend past it
        if (isSamePoint(lastPoint, targetEndpoint)) return prev;
      }

      // Cut any OTHER color's path that passes through [r, c]
      const newPaths: Record<string, [number, number][]> = { ...prev };
      Object.keys(newPaths).forEach(cId => {
        if (cId === activeColorId) return;
        const othPath = newPaths[cId];
        if (othPath) {
          const cutIdx = othPath.findIndex(p => isSamePoint(p, [r, c]));
          if (cutIdx !== -1) {
            newPaths[cId] = othPath.slice(0, cutIdx);
          }
        }
      });

      // Cannot land on another color's endpoint
      const otherEndpoint = getEndpointColor(r, c);
      if (otherEndpoint && otherEndpoint.id !== activeColorId) {
        return newPaths;
      }

      // Append new point to active path
      newPaths[activeColorId] = [...currentPath, [r, c]];
      return newPaths;
    });
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    setActiveColorId(null);
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-900 overflow-hidden relative select-none">
      {/* Top Navigation & Level Header */}
      <div className="p-4 flex items-center justify-between z-10 pt-8 bg-slate-800/80 backdrop-blur-md border-b border-slate-700 shadow-md">
        <button 
          onClick={() => navigate('/games')} 
          className="p-3 bg-slate-700 text-white rounded-full hover:bg-slate-600 active:scale-95 transition-all shadow-md"
        >
          <ArrowLeft size={28} />
        </button>

        <div className="flex flex-col items-center">
          <h1 className="text-2xl font-comic font-bold text-yellow-400 drop-shadow-sm flex items-center gap-2">
            <Sparkles size={24} className="text-yellow-400 animate-pulse" /> Dot Connector
          </h1>
          <button 
            onClick={() => setShowLevelModal(true)}
            className="flex items-center gap-1 text-sm font-nunito font-bold text-slate-300 bg-slate-700/60 px-3 py-1 rounded-full hover:bg-slate-700 transition-colors mt-1"
          >
            <Grid size={14} className="text-teal-400" /> Level {levelConfig.level} / {LEVELS.length} <ChevronRight size={14} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Hint Button */}
          <button 
            onClick={handleHint}
            className="p-3 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full hover:bg-amber-500/30 active:scale-95 transition-all shadow-md flex items-center justify-center"
            title="Get Hint Guide"
          >
            <Lightbulb size={24} className="text-amber-400 drop-shadow animate-pulse" />
          </button>

          {/* Restart Level Button */}
          <button 
            onClick={initLevel}
            className="p-3 bg-slate-700 text-slate-200 rounded-full hover:bg-slate-600 active:scale-95 transition-all shadow-md"
            title="Restart Level"
          >
            <RotateCcw size={24} />
          </button>
        </div>
      </div>

      {/* Toast Hint Notification */}
      <AnimatePresence>
        {hintMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 z-40 bg-amber-500 text-slate-950 font-nunito font-bold text-sm sm:text-base px-6 py-2 rounded-full shadow-2xl flex items-center gap-2 border-2 border-amber-300 text-center"
          >
            <Lightbulb size={20} className="fill-current shrink-0" /> {hintMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Game Board Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 z-10">
        {/* Level Info Bar */}
        <div className="w-full max-w-md flex items-center justify-between bg-slate-800/90 rounded-2xl p-4 mb-4 border border-slate-700 shadow-lg font-nunito">
          <div className="flex flex-col items-center">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Flows</span>
            <span className="text-xl font-bold text-emerald-400">{connectedCount} / {totalFlows}</span>
          </div>

          <div className="h-8 w-[1px] bg-slate-700" />

          <div className="flex flex-col items-center">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Board Size</span>
            <span className="text-xl font-bold text-blue-400">{gridSize} x {gridSize}</span>
          </div>

          <div className="h-8 w-[1px] bg-slate-700" />

          <div className="flex flex-col items-center">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pipe Coverage</span>
            <span className="text-xl font-bold text-amber-400">{coveragePercent}%</span>
          </div>
        </div>

        {/* Square Canvas Container */}
        <div className="w-full max-w-md aspect-square bg-slate-800 rounded-3xl p-3 shadow-2xl border-4 border-slate-700 flex items-center justify-center touch-none">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-full rounded-2xl cursor-crosshair shadow-inner"
          />
        </div>
      </div>

      {/* Level Select Modal */}
      <AnimatePresence>
        {showLevelModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-slate-800 border-2 border-slate-700 w-full max-w-lg rounded-3xl p-6 shadow-2xl flex flex-col max-h-[85vh]"
            >
              <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-3">
                <h2 className="text-2xl font-comic font-bold text-white flex items-center gap-2">
                  <Grid className="text-teal-400" /> Select Level
                </h2>
                <button 
                  onClick={() => setShowLevelModal(false)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold rounded-full transition-colors"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5 overflow-y-auto p-2">
                {LEVELS.map((lvl, idx) => {
                  const isCompleted = completedLevels.includes(lvl.level);
                  const isCurrent = idx === currentLevelIdx;

                  return (
                    <button
                      key={lvl.level}
                      onClick={() => {
                        playTap();
                        setCurrentLevelIdx(idx);
                        setShowLevelModal(false);
                      }}
                      className={`h-14 rounded-2xl font-comic font-bold text-lg flex flex-col items-center justify-center border-2 transition-all ${
                        isCurrent
                          ? 'bg-amber-500 border-amber-300 text-white shadow-lg scale-105'
                          : isCompleted
                          ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300 hover:bg-emerald-600/50'
                          : 'bg-slate-700/50 border-slate-600 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <span>{lvl.level}</span>
                      <span className="text-[9px] font-nunito text-slate-400">{lvl.size}x{lvl.size}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Victory / Level Complete Modal */}
      <AnimatePresence>
        {showWinModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            {/* Confetti Sparks Background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
              {[...Array(16)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, rotate: 0 }}
                  animate={{ 
                    scale: [0, 1.5, 0], 
                    rotate: 360,
                    x: (Math.random() - 0.5) * 600,
                    y: (Math.random() - 0.5) * 600
                  }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: Math.random() * 2 }}
                  className="absolute"
                >
                  <Sparkles size={36} className="text-yellow-400" />
                </motion.div>
              ))}
            </div>

            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className="bg-gradient-to-b from-slate-800 to-slate-900 border-4 border-amber-400/60 p-8 rounded-[2.5rem] shadow-2xl max-w-sm w-full text-center flex flex-col items-center relative z-10"
            >
              <div className="w-20 h-20 bg-amber-400/20 rounded-full flex items-center justify-center mb-4 border-2 border-amber-400 animate-bounce">
                <Trophy size={48} className="text-amber-400 drop-shadow-md" />
              </div>

              <h2 className="text-4xl font-comic font-extrabold text-white mb-2 drop-shadow-md">
                Level Complete!
              </h2>

              <p className="text-slate-300 font-nunito font-semibold mb-6">
                Awesome job! You connected all the dots perfectly!
              </p>

              <div className="flex gap-2 mb-6 text-amber-400">
                <Star size={40} fill="currentColor" className="drop-shadow-lg" />
                <Star size={48} fill="currentColor" className="drop-shadow-lg -mt-2 animate-pulse" />
                <Star size={40} fill="currentColor" className="drop-shadow-lg" />
              </div>

              <div className="w-full flex flex-col gap-3">
                {currentLevelIdx < LEVELS.length - 1 ? (
                  <button
                    onClick={() => {
                      playTap();
                      setCurrentLevelIdx(prev => prev + 1);
                    }}
                    className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-comic font-bold text-2xl rounded-full shadow-xl hover:from-emerald-400 hover:to-teal-400 active:scale-95 transition-all flex items-center justify-center gap-2 border-2 border-emerald-300"
                  >
                    Next Level <ChevronRight size={28} />
                  </button>
                ) : (
                  <div className="text-xl font-comic font-bold text-amber-300 py-2">
                    🏆 You Beat All 50 Levels! 🏆
                  </div>
                )}

                <button
                  onClick={initLevel}
                  className="w-full py-3 bg-slate-700 text-slate-200 font-nunito font-bold text-lg rounded-full hover:bg-slate-600 transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw size={20} /> Replay Level
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default DotConnector;
