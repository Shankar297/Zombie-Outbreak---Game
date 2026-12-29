import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, Settings2, Music, CheckCircle, RotateCcw } from 'lucide-react';
import { playNote, playErrorSound } from '../utils/synth';
import { playSuccess } from '../utils/audio';
import { useAutoLandscape } from '../utils/orientation';

type GameMode = 'free' | 'learn' | 'playalong';
type Difficulty = 'easy' | 'medium' | 'hard';

const KEYS = [
  { note: 'C4', color: 'bg-red-400', type: 'white' },
  { note: 'C#4', color: 'bg-slate-800', type: 'black' },
  { note: 'D4', color: 'bg-orange-400', type: 'white' },
  { note: 'D#4', color: 'bg-slate-800', type: 'black' },
  { note: 'E4', color: 'bg-yellow-400', type: 'white' },
  { note: 'F4', color: 'bg-green-400', type: 'white' },
  { note: 'F#4', color: 'bg-slate-800', type: 'black' },
  { note: 'G4', color: 'bg-teal-400', type: 'white' },
  { note: 'G#4', color: 'bg-slate-800', type: 'black' },
  { note: 'A4', color: 'bg-blue-400', type: 'white' },
  { note: 'A#4', color: 'bg-slate-800', type: 'black' },
  { note: 'B4', color: 'bg-indigo-400', type: 'white' },
  { note: 'C5', color: 'bg-purple-400', type: 'white' },
];

const SONGS = {
  twinkle: {
    name: 'Twinkle Twinkle',
    notes: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4']
  },
  mary: {
    name: 'Mary Had a Little Lamb',
    notes: ['E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4', 'D4', 'D4', 'D4', 'E4', 'G4', 'G4']
  },
  birthday: {
    name: 'Happy Birthday',
    notes: ['C4', 'C4', 'D4', 'C4', 'F4', 'E4', 'C4', 'C4', 'D4', 'C4', 'G4', 'F4']
  },
  jingle: {
    name: 'Jingle Bells',
    notes: ['E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'G4', 'C4', 'D4', 'E4']
  }
};

export default function KidsPiano() {
  const navigate = useNavigate();
  
  const [mode, setMode] = useState<GameMode>('free');
  const [currentSongId, setCurrentSongId] = useState<keyof typeof SONGS | null>(null);
  const [songProgress, setSongProgress] = useState(0);
  const [isPlayingAuto, setIsPlayingAuto] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  
  // Settings
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  
  // Visual state
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
  
  // Auto-play ref to allow cancelling
  const autoPlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  useAutoLandscape(true);

  // Clear any running autoplay when unmounting or changing modes
  useEffect(() => {
    return () => {
      stopAutoPlay();
    };
  }, []);

  const stopAutoPlay = () => {
    if (autoPlayTimerRef.current) {
      clearTimeout(autoPlayTimerRef.current);
    }
    setIsPlayingAuto(false);
  };

  const pressKey = (note: string) => {
    // Add to active keys for visual feedback
    setActiveKeys(prev => {
      const next = new Set(prev);
      next.add(note);
      return next;
    });
    
    // Play sound
    if (soundEnabled) {
      playNote(note, 0.5);
    }
    
    // Remove after short delay
    setTimeout(() => {
      setActiveKeys(prev => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
    }, 200);

    // Game Logic
    if (mode === 'learn' || mode === 'playalong') {
      if (isPlayingAuto || !currentSongId) return;
      
      const songNotes = SONGS[currentSongId].notes;
      const expectedNote = songNotes[songProgress];
      
      if (note === expectedNote) {
        // Correct!
        if (songProgress + 1 >= songNotes.length) {
          // Song finished!
          setTimeout(() => {
            playSuccess();
            setShowFeedback(true);
          }, 300);
        } else {
          setSongProgress(songProgress + 1);
        }
      } else {
        // Incorrect
        if (difficulty === 'hard') {
          // In hard mode, they might have to restart or we just play error
          if (soundEnabled) playErrorSound();
        }
      }
    }
  };

  const playSongMelody = async (songId: keyof typeof SONGS) => {
    stopAutoPlay();
    setIsPlayingAuto(true);
    setSongProgress(0);
    
    const notes = SONGS[songId].notes;
    let delay = 0;
    const speed = difficulty === 'easy' ? 800 : difficulty === 'medium' ? 600 : 400;
    
    for (let i = 0; i < notes.length; i++) {
      autoPlayTimerRef.current = setTimeout(() => {
        if (!isPlayingAuto) return;
        
        // Visuals
        setActiveKeys(new Set([notes[i]]));
        if (soundEnabled) playNote(notes[i], 0.5);
        
        setTimeout(() => setActiveKeys(new Set()), speed * 0.7);
        
        if (i === notes.length - 1) {
          setIsPlayingAuto(false);
        }
      }, delay);
      delay += speed;
    }
  };

  const startSong = (songId: keyof typeof SONGS) => {
    setCurrentSongId(songId);
    setSongProgress(0);
    setShowFeedback(false);
    
    if (mode === 'playalong') {
      playSongMelody(songId);
    }
  };

  const renderPianoKeyboard = () => {
    // Separate white and black keys for correct layout overlap
    const whiteKeys = KEYS.filter(k => k.type === 'white');
    
    let expectedNote = '';
    if (currentSongId && !isPlayingAuto && (mode === 'learn' || mode === 'playalong')) {
      expectedNote = SONGS[currentSongId].notes[songProgress];
    }
    
    return (
      <div className="relative flex justify-center w-full max-w-5xl h-64 md:h-80 mx-auto px-4 mt-8">
        {whiteKeys.map((wk, i) => {
          const isActive = activeKeys.has(wk.note);
          const isExpected = (difficulty === 'easy' || difficulty === 'medium') && expectedNote === wk.note;
          
          return (
            <div key={wk.note} className="relative flex-1 group">
              <button
                onPointerDown={(e) => {
                  // Prevent touch events from simulating mouse events
                  e.preventDefault();
                  pressKey(wk.note);
                }}
                className={`
                  w-full h-full border-2 border-slate-300 rounded-b-2xl shadow-md transition-all duration-75 relative overflow-hidden
                  ${isActive ? `${wk.color} border-slate-400 scale-[0.98]` : 'bg-white hover:bg-slate-50'}
                  ${isExpected && !isActive ? 'animate-pulse ring-4 ring-yellow-400 z-10' : ''}
                `}
              >
                {showLabels && (
                  <div className="absolute bottom-4 left-0 w-full text-center">
                    <span className={`font-nunito font-bold text-xl ${isActive ? 'text-white' : 'text-slate-400'}`}>
                      {wk.note.replace(/\d/g, '')}
                    </span>
                  </div>
                )}
              </button>
              
              {/* Check if there's a black key that follows this white key */}
              {i < whiteKeys.length - 1 && KEYS.find(k => k.type === 'black' && KEYS.indexOf(k) > KEYS.indexOf(wk) && KEYS.indexOf(k) < KEYS.indexOf(whiteKeys[i+1])) && (() => {
                const bk = KEYS.find(k => k.type === 'black' && KEYS.indexOf(k) > KEYS.indexOf(wk) && KEYS.indexOf(k) < KEYS.indexOf(whiteKeys[i+1]))!;
                const isBkActive = activeKeys.has(bk.note);
                const isBkExpected = (difficulty === 'easy' || difficulty === 'medium') && expectedNote === bk.note;
                
                return (
                  <button
                    key={bk.note}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      pressKey(bk.note);
                    }}
                    className={`
                      absolute top-0 -right-[25%] w-[50%] h-[60%] border-x-4 border-b-8 border-slate-900 rounded-b-xl shadow-xl z-20 transition-all duration-75
                      ${isBkActive ? 'bg-slate-700 scale-[0.98] border-b-4 translate-y-1' : 'bg-slate-800 hover:bg-slate-700'}
                      ${isBkExpected && !isBkActive ? 'animate-pulse ring-4 ring-yellow-400' : ''}
                    `}
                  >
                    {showLabels && (
                      <div className="absolute bottom-2 left-0 w-full text-center">
                        <span className={`font-nunito font-bold text-sm ${isBkActive ? 'text-white' : 'text-slate-300'}`}>
                          {bk.note.replace(/\d/g, '')}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })()}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-indigo-50 overflow-hidden relative selection:bg-transparent">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-40 bg-indigo-600 rounded-b-[60px] opacity-90 z-0"></div>
      
      {/* Header */}
      <div className="p-4 flex items-center justify-between z-10 pt-8">
        <button 
          onClick={() => navigate('/games')} 
          className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-all shadow-sm"
        >
          <ArrowLeft size={32} />
        </button>
        
        <h1 className="text-4xl font-comic font-bold text-white drop-shadow-md flex items-center gap-3">
          <Music size={40} className="text-yellow-300" />
          Kids Piano
        </h1>
        
        <button 
          onClick={() => setShowSettings(!showSettings)} 
          className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-all shadow-sm"
        >
          <Settings2 size={32} />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col z-10 mt-4 overflow-y-auto pb-8">
        
        {/* Mode Selector */}
        <div className="flex justify-center gap-4 mb-6 px-4">
          <button
            onClick={() => { setMode('free'); setCurrentSongId(null); }}
            className={`px-6 py-3 rounded-full font-nunito font-bold text-xl shadow-md transition-all ${
              mode === 'free' ? 'bg-yellow-400 text-yellow-900 scale-105' : 'bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            Free Play
          </button>
          <button
            onClick={() => { setMode('learn'); }}
            className={`px-6 py-3 rounded-full font-nunito font-bold text-xl shadow-md transition-all ${
              mode === 'learn' ? 'bg-green-400 text-green-900 scale-105' : 'bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            Learn
          </button>
          <button
            onClick={() => { setMode('playalong'); }}
            className={`px-6 py-3 rounded-full font-nunito font-bold text-xl shadow-md transition-all ${
              mode === 'playalong' ? 'bg-purple-400 text-purple-900 scale-105' : 'bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            Play Along
          </button>
        </div>

        {/* Song Selector (if in learn or playalong mode) */}
        <AnimatePresence>
          {(mode === 'learn' || mode === 'playalong') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex justify-center flex-wrap gap-3 mb-6 px-4"
            >
              {(Object.keys(SONGS) as Array<keyof typeof SONGS>).map(songId => (
                <button
                  key={songId}
                  onClick={() => startSong(songId)}
                  className={`px-4 py-2 rounded-2xl font-nunito font-bold shadow-sm flex items-center gap-2 transition-all ${
                    currentSongId === songId 
                      ? 'bg-blue-500 text-white border-2 border-blue-600' 
                      : 'bg-white text-slate-600 border-2 border-transparent hover:bg-slate-50'
                  }`}
                >
                  <Play size={18} fill={currentSongId === songId ? "currentColor" : "none"} />
                  {SONGS[songId].name}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Piano Keyboard */}
        {renderPianoKeyboard()}
        
        {/* Progress indicator for songs */}
        {currentSongId && (mode === 'learn' || mode === 'playalong') && (
          <div className="mt-8 flex flex-col items-center max-w-lg mx-auto px-6 w-full">
            <h3 className="text-xl font-nunito font-bold text-indigo-900 mb-2">
              Playing: {SONGS[currentSongId].name}
            </h3>
            <div className="w-full bg-indigo-200 h-4 rounded-full overflow-hidden shadow-inner">
              <motion.div 
                className="h-full bg-green-500"
                initial={{ width: 0 }}
                animate={{ width: `${(songProgress / SONGS[currentSongId].notes.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            {isPlayingAuto && (
              <div className="mt-4 text-purple-600 font-bold font-nunito animate-pulse">
                Listen closely...
              </div>
            )}
          </div>
        )}

      </div>

      {/* Settings Overlay */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowSettings(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-3xl font-comic font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Settings2 className="text-indigo-500" />
                Settings
              </h2>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xl font-nunito font-bold text-slate-600">Sound</span>
                  <button 
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`w-16 h-8 rounded-full transition-colors relative ${soundEnabled ? 'bg-green-500' : 'bg-slate-300'}`}
                  >
                    <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-all ${soundEnabled ? 'left-9' : 'left-1'}`} />
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xl font-nunito font-bold text-slate-600">Show Labels</span>
                  <button 
                    onClick={() => setShowLabels(!showLabels)}
                    className={`w-16 h-8 rounded-full transition-colors relative ${showLabels ? 'bg-green-500' : 'bg-slate-300'}`}
                  >
                    <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-all ${showLabels ? 'left-9' : 'left-1'}`} />
                  </button>
                </div>
                
                <div>
                  <span className="text-xl font-nunito font-bold text-slate-600 mb-3 block">Difficulty</span>
                  <div className="flex bg-slate-100 p-1 rounded-full">
                    {['easy', 'medium', 'hard'].map(level => (
                      <button
                        key={level}
                        onClick={() => setDifficulty(level as Difficulty)}
                        className={`flex-1 py-2 rounded-full font-bold font-nunito capitalize transition-colors ${
                          difficulty === level ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => setShowSettings(false)}
                className="w-full mt-8 bg-slate-800 text-white py-4 rounded-full font-bold font-nunito text-xl hover:bg-slate-700 transition-colors shadow-lg"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion Feedback */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white p-10 rounded-3xl shadow-2xl flex flex-col items-center border-8 border-yellow-400 max-w-sm w-full text-center"
            >
              <div className="bg-yellow-100 p-4 rounded-full mb-4">
                <CheckCircle size={64} className="text-yellow-500" />
              </div>
              <h2 className="text-5xl font-comic font-bold text-indigo-600 mb-2">Awesome!</h2>
              <p className="text-xl font-nunito text-slate-600 mb-8">
                You played the song perfectly!
              </p>
              
              <div className="flex flex-col gap-4 w-full">
                <button 
                  onClick={() => currentSongId && startSong(currentSongId)}
                  className="w-full bg-green-500 text-white text-2xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-green-600 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw size={24} /> Play Again
                </button>
                
                <button 
                  onClick={() => setShowFeedback(false)}
                  className="w-full bg-slate-200 text-slate-700 text-2xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-slate-300 active:scale-95 transition-all"
                >
                  Choose Another
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
