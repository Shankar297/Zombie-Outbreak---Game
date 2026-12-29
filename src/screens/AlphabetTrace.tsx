import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Stage, Layer, Line } from 'react-konva';
import { ArrowLeft, Eraser, Check } from 'lucide-react';
import { playTap, playSuccess } from '../utils/audio';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface Stroke {
  color: string;
  size: number;
  points: number[];
}

const COLORS = [
  '#ef4444', // red
  '#3b82f6', // blue
  '#22c55e', // green
  '#eab308', // yellow
  '#a855f7', // purple
  '#f97316', // orange
  '#ec4899', // pink
  '#000000', // black
];

export default function AlphabetTrace() {
  const navigate = useNavigate();
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  const [isRandomMode, setIsRandomMode] = useState(false);
  const [lines, setLines] = useState<Stroke[]>([]);
  const [color, setColor] = useState(COLORS[0]);
  const [isDrawing, setIsDrawing] = useState(false);
  
  // Timer and Feedback states
  const [timeSpent, setTimeSpent] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);

  // Timer loop
  useEffect(() => {
    if (showFeedback) return;
    const timer = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [showFeedback]);

  const goNextLetter = useCallback(() => {
    let nextIndex = currentLetterIndex;
    if (isRandomMode) {
      nextIndex = Math.floor(Math.random() * ALPHABET.length);
    } else {
      nextIndex = (currentLetterIndex + 1) % ALPHABET.length;
    }
    setCurrentLetterIndex(nextIndex);
    setLines([]);
    setTimeSpent(0);
    setShowFeedback(false);
  }, [currentLetterIndex, isRandomMode]);

  const retryLetter = useCallback(() => {
    setLines([]);
    setTimeSpent(0);
    setShowFeedback(false);
  }, []);

  const handleMouseDown = (e: any) => {
    setIsDrawing(true);
    const pos = e.target.getStage().getPointerPosition();
    setLines([...lines, { color, size: 20, points: [pos.x, pos.y] }]);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing) return;
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    
    let lastLine = lines[lines.length - 1];
    if (lastLine) {
      lastLine.points = lastLine.points.concat([point.x, point.y]);
      lines.splice(lines.length - 1, 1, lastLine);
      setLines(lines.concat());
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    playTap();
    setLines([]);
  };

  const handleDone = () => {
    playSuccess();
    let msg = "";
    if (timeSpent <= 10) {
      msg = "Wow nice!";
    } else if (timeSpent <= 20) {
      msg = "Good!";
    } else if (timeSpent <= 30) {
      msg = "Good but make fast!";
    } else {
      msg = "You have to trace faster!";
    }
    setFeedbackMessage(msg);
    setShowFeedback(true);
  };

  const currentLetter = ALPHABET[currentLetterIndex];

  return (
    <div className="w-full h-full flex flex-col bg-blue-50 overflow-hidden relative selection:bg-transparent">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-200 rounded-full opacity-50 blur-3xl -translate-y-1/2 translate-x-1/2 z-0"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-200 rounded-full opacity-50 blur-3xl translate-y-1/2 -translate-x-1/2 z-0"></div>

      {/* Header */}
      <div className="p-4 flex items-center justify-between z-10 pt-8 shadow-sm bg-white/60 backdrop-blur-sm">
        <button 
          onClick={() => navigate('/games')} 
          className="p-3 bg-white rounded-full text-blue-600 shadow-md hover:bg-slate-50 active:scale-95 transition-all"
        >
          <ArrowLeft size={32} />
        </button>
        <div className="flex flex-col items-center flex-1">
          <h1 className="text-3xl font-comic font-bold text-blue-800">
            Trace the ABCs!
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <div className="text-lg font-nunito font-bold text-slate-500 bg-white px-4 py-1 rounded-full shadow-sm">
              Timer: {timeSpent}s
            </div>
            
            {/* Mode Toggle Buttons */}
            <div className="flex bg-white/60 p-1 rounded-full shadow-sm ml-2">
              <button
                onClick={() => { playTap(); setIsRandomMode(false); }}
                className={`px-4 py-1 rounded-full text-sm font-bold font-nunito transition-colors ${
                  !isRandomMode 
                    ? 'bg-blue-500 text-white shadow-md' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Sequence
              </button>
              <button
                onClick={() => { playTap(); setIsRandomMode(true); }}
                className={`px-4 py-1 rounded-full text-sm font-bold font-nunito transition-colors ${
                  isRandomMode 
                    ? 'bg-purple-500 text-white shadow-md' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Random
              </button>
            </div>
          </div>
        </div>
        <button onClick={clearCanvas} className="p-3 bg-white rounded-full text-red-500 shadow-md hover:bg-slate-50 active:scale-95 transition-all">
          <Eraser size={32} />
        </button>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 z-10 h-full">
        {/* Colors */}
        <div className="flex gap-3 mb-6 bg-white p-3 rounded-full shadow-md">
          {COLORS.map(c => (
            <button
              key={c}
              onClick={() => { playTap(); setColor(c); }}
              className={`w-10 h-10 rounded-full transition-transform ${color === c ? 'scale-125 shadow-lg border-2 border-white' : 'hover:scale-110 shadow-inner'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        {/* Canvas & Letter Container */}
        <div className="relative w-full max-w-lg aspect-square bg-white rounded-3xl shadow-xl flex items-center justify-center overflow-hidden border-8 border-blue-200" ref={containerRef}>
          {/* The Letter */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            <span 
              className="font-comic font-bold text-slate-200" 
              style={{ 
                fontSize: '280px', 
                lineHeight: 1, 
                WebkitTextStroke: '6px #cbd5e1', 
                color: 'transparent',
                borderStyle: 'dashed'
              }}
            >
              {currentLetter}
            </span>
          </div>

          {/* Drawing Canvas */}
          <div className="absolute inset-0 cursor-crosshair">
            <Stage
              width={containerRef.current?.offsetWidth || 400}
              height={containerRef.current?.offsetHeight || 400}
              onMouseDown={handleMouseDown}
              onMousemove={handleMouseMove}
              onMouseup={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchMove={handleMouseMove}
              onTouchEnd={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <Layer>
                {lines.map((line, i) => (
                  <Line
                    key={i}
                    points={line.points}
                    stroke={line.color}
                    strokeWidth={line.size}
                    tension={0.5}
                    lineCap="round"
                    lineJoin="round"
                  />
                ))}
              </Layer>
            </Stage>
          </div>
        </div>

        {/* Navigation - Done Button */}
        <div className="flex items-center justify-center gap-8 mt-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDone}
            className="px-8 py-4 bg-green-500 text-white rounded-full shadow-lg font-nunito font-bold text-2xl flex items-center gap-3 hover:bg-green-600"
          >
            <Check size={32} /> Done Tracing!
          </motion.button>
        </div>
      </div>

      {/* Feedback Overlay */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center border-8 border-blue-400 max-w-sm w-full text-center"
            >
              <h2 className="text-4xl font-comic font-bold text-blue-600 mb-2">{feedbackMessage}</h2>
              <div className="text-xl font-nunito text-slate-600 mb-8">
                Time: {timeSpent} seconds
              </div>
              
              <div className="flex flex-col gap-4 w-full">
                <button 
                  onClick={goNextLetter}
                  className="w-full bg-blue-500 text-white text-2xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-blue-600 active:scale-95 transition-all"
                >
                  Next Letter
                </button>
                
                <button 
                  onClick={retryLetter}
                  className="w-full bg-orange-400 text-white text-2xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-orange-500 active:scale-95 transition-all"
                >
                  Retry Again
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
