import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, Settings2, Music, CheckCircle, RotateCcw, Star, Lock } from 'lucide-react';
import { playNote, playErrorSound } from '../utils/synth';
import { playSuccess } from '../utils/audio';
import { useXylophoneProgress } from '../store/useXylophoneProgress';
import { ScreenOrientation } from '@capacitor/screen-orientation';

type GameMode = 'free' | 'learn' | 'playalong' | 'memory';
type Difficulty = 'easy' | 'medium' | 'hard';

const BARS = [
  { note: 'C4', color: 'bg-red-500' },
  { note: 'D4', color: 'bg-orange-500' },
  { note: 'E4', color: 'bg-yellow-400' },
  { note: 'F4', color: 'bg-green-500' },
  { note: 'G4', color: 'bg-teal-500' },
  { note: 'A4', color: 'bg-blue-500' },
  { note: 'B4', color: 'bg-indigo-500' },
  { note: 'C5', color: 'bg-purple-500' },
];

const SONGS = {
  twinkle: { name: 'Twinkle Twinkle', notes: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4'] },
  mary: { name: 'Mary Had a Little Lamb', notes: ['E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4', 'D4', 'D4', 'D4', 'E4', 'G4', 'G4'] },
  birthday: { name: 'Happy Birthday', notes: ['C4', 'C4', 'D4', 'C4', 'F4', 'E4', 'C4', 'C4', 'D4', 'C4', 'G4', 'F4'] },
  jingle: { name: 'Jingle Bells', notes: ['E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'G4', 'C4', 'D4', 'E4'] },
  macdonald: { name: 'Old MacDonald', notes: ['G4', 'G4', 'G4', 'D4', 'E4', 'E4', 'D4', 'B4', 'B4', 'A4', 'A4', 'G4'] },
};

const SONG_ORDER = Object.keys(SONGS) as Array<keyof typeof SONGS>;

export default function KidsXylophone() {
  const navigate = useNavigate();
  const { unlockedSongs, highScores, stars, unlockSong, updateScore, addStars, loadState } = useXylophoneProgress();
  
  useEffect(() => { loadState(); }, []);

  const [mode, setMode] = useState<GameMode>('free');
  const [currentSongId, setCurrentSongId] = useState<keyof typeof SONGS | null>(null);
  const [songProgress, setSongProgress] = useState(0);
  const [isPlayingAuto, setIsPlayingAuto] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  
  // Memory Mode State
  const [memorySequence, setMemorySequence] = useState<string[]>([]);
  const [memoryProgress, setMemoryProgress] = useState(0);
  
  // Settings
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  
  // Visual state
  const [activeBars, setActiveBars] = useState<Set<string>>(new Set());
  const [malletPositions, setMalletPositions] = useState<Record<string, number>>({});
  
  const autoPlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  useEffect(() => {
    ScreenOrientation.lock({ orientation: 'landscape' }).catch(() => {});
    return () => {
      ScreenOrientation.unlock().catch(() => {});
      stopAutoPlay();
    };
  }, []);

  const stopAutoPlay = () => {
    if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
    setIsPlayingAuto(false);
  };

  const playBar = (note: string) => {
    if (soundEnabled) playNote(note, 0.6, 'xylophone');
    
    // Add active bar state
    setActiveBars(prev => {
      const next = new Set(prev);
      next.add(note);
      return next;
    });
    
    // Add a mallet "strike" effect using a timestamp to trigger re-renders
    setMalletPositions(prev => ({ ...prev, [note]: Date.now() }));
    
    setTimeout(() => {
      setActiveBars(prev => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
    }, 200);

    // Mode Logic
    if (isPlayingAuto) return;
    
    if (mode === 'learn' || mode === 'playalong') {
      if (!currentSongId) return;
      const songNotes = SONGS[currentSongId].notes;
      if (note === songNotes[songProgress]) {
        // Correct
        if (songProgress + 1 >= songNotes.length) {
          handleSongComplete(currentSongId);
        } else {
          setSongProgress(songProgress + 1);
        }
      } else {
        if (difficulty === 'hard' && soundEnabled) playErrorSound();
      }
    } else if (mode === 'memory') {
      if (memorySequence.length === 0) return;
      
      if (note === memorySequence[memoryProgress]) {
        if (memoryProgress + 1 >= memorySequence.length) {
          // Round won!
          setTimeout(() => {
            const nextScore = memorySequence.length;
            updateScore('memory', nextScore);
            addStars(1); // 1 star per successful round
            startMemoryRound(nextScore + 1);
          }, 800);
        } else {
          setMemoryProgress(memoryProgress + 1);
        }
      } else {
        // Failed
        if (soundEnabled) playErrorSound();
        setFeedbackMessage(`Oops! You got ${memorySequence.length - 1} right!`);
        setShowFeedback(true);
      }
    }
  };

  const handleSongComplete = (songId: string) => {
    playSuccess();
    addStars(5);
    setFeedbackMessage('Fantastic!');
    
    // Unlock next song
    const idx = SONG_ORDER.indexOf(songId as any);
    if (idx !== -1 && idx + 1 < SONG_ORDER.length) {
      unlockSong(SONG_ORDER[idx + 1]);
    }
    
    setShowFeedback(true);
  };

  const playSequence = async (notes: string[]) => {
    stopAutoPlay();
    setIsPlayingAuto(true);
    
    let delay = 0;
    const speed = difficulty === 'easy' ? 800 : difficulty === 'medium' ? 600 : 400;
    
    for (let i = 0; i < notes.length; i++) {
      autoPlayTimerRef.current = setTimeout(() => {
        if (!isPlayingAuto) return;
        
        setActiveBars(new Set([notes[i]]));
        if (soundEnabled) playNote(notes[i], 0.6, 'xylophone');
        
        setTimeout(() => setActiveBars(new Set()), speed * 0.7);
        
        if (i === notes.length - 1) setIsPlayingAuto(false);
      }, delay);
      delay += speed;
    }
  };

  const startSong = (songId: keyof typeof SONGS) => {
    setCurrentSongId(songId);
    setSongProgress(0);
    setShowFeedback(false);
    
    if (mode === 'playalong') {
      playSequence(SONGS[songId].notes);
    }
  };

  const startMemoryMode = () => {
    setMode('memory');
    setCurrentSongId(null);
    setShowFeedback(false);
    startMemoryRound(1);
  };

  const startMemoryRound = (length: number) => {
    const newSeq = Array.from({ length }, () => BARS[Math.floor(Math.random() * BARS.length)].note);
    setMemorySequence(newSeq);
    setMemoryProgress(0);
    setTimeout(() => playSequence(newSeq), 1000);
  };

  const renderXylophone = () => {
    let expectedNote = '';
    if (currentSongId && !isPlayingAuto && (mode === 'learn' || mode === 'playalong')) {
      expectedNote = SONGS[currentSongId].notes[songProgress];
    } else if (mode === 'memory' && !isPlayingAuto && memorySequence.length > 0) {
      expectedNote = memorySequence[memoryProgress];
    }

    return (
      <div className="flex justify-center items-end gap-2 w-full max-w-4xl mx-auto px-4 h-64 md:h-80 mt-10">
        {BARS.map((bar, i) => {
          const isActive = activeBars.has(bar.note);
          const isExpected = (difficulty === 'easy' || difficulty === 'medium') && expectedNote === bar.note;
          const heightPercentage = 100 - (i * 5); // Tapering height
          
          return (
            <div key={bar.note} className="relative flex-1 flex justify-center h-full">
              {/* Mallet animation */}
              <AnimatePresence>
                {malletPositions[bar.note] && Date.now() - malletPositions[bar.note] < 300 && (
                  <motion.div
                    initial={{ y: -50, opacity: 0, rotate: -45 }}
                    animate={{ y: -20, opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                    className="absolute top-0 z-20 pointer-events-none"
                    style={{ height: `${heightPercentage}%` }}
                  >
                    <div className="w-6 h-6 bg-slate-800 rounded-full shadow-lg border-2 border-slate-600" />
                    <div className="w-2 h-16 bg-amber-700 mx-auto -mt-1 rounded-full shadow-md" />
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                onPointerDown={(e) => {
                  e.preventDefault();
                  playBar(bar.note);
                }}
                className={`
                  w-full rounded-2xl shadow-xl transition-all duration-75 relative overflow-hidden flex flex-col justify-end pb-4 border-b-8 border-r-4 border-black/20
                  ${bar.color}
                  ${isActive ? 'scale-[0.96] brightness-110 translate-y-2 border-b-2 border-r-2' : 'hover:brightness-110'}
                  ${isExpected && !isActive ? 'animate-pulse ring-4 ring-white z-10' : ''}
                `}
                style={{ height: `${heightPercentage}%` }}
              >
                {/* Wood grain effect overlay */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-black pointer-events-none" />
                
                {/* Nails */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-300 rounded-full shadow-inner border border-slate-400" />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-300 rounded-full shadow-inner border border-slate-400" />

                {showLabels && (
                  <span className={`font-nunito font-bold text-2xl z-10 drop-shadow-md ${isActive ? 'text-white' : 'text-white/80'}`}>
                    {bar.note.replace(/\d/g, '')}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-sky-50 overflow-hidden relative selection:bg-transparent">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-sky-200 rounded-full opacity-40 blur-3xl translate-x-1/3 -translate-y-1/3 z-0"></div>
      
      {/* Header */}
      <div className="p-4 flex items-center justify-between z-10 pt-8 bg-white/40 backdrop-blur-md shadow-sm">
        <button 
          onClick={() => navigate('/games')} 
          className="p-3 bg-white rounded-full text-sky-600 hover:bg-sky-50 transition-all shadow-md"
        >
          <ArrowLeft size={32} />
        </button>
        
        <h1 className="text-4xl font-comic font-bold text-sky-800 drop-shadow-sm flex items-center gap-3">
          <Music size={40} className="text-pink-500" />
          Xylophone
        </h1>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full font-bold font-nunito shadow-sm">
            <Star size={20} className="fill-yellow-500 text-yellow-500" />
            {stars}
          </div>
          <button 
            onClick={() => setShowSettings(!showSettings)} 
            className="p-3 bg-white rounded-full text-sky-600 hover:bg-sky-50 transition-all shadow-md"
          >
            <Settings2 size={32} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col z-10 mt-4 overflow-y-auto pb-8">
        
        {/* Mode Selector */}
        <div className="flex justify-center flex-wrap gap-4 mb-6 px-4">
          {['free', 'learn', 'playalong', 'memory'].map(m => (
            <button
              key={m}
              onClick={() => {
                if (m === 'memory') startMemoryMode();
                else { setMode(m as GameMode); setCurrentSongId(null); }
              }}
              className={`px-6 py-3 rounded-full font-nunito font-bold text-xl shadow-md transition-all capitalize ${
                mode === m ? 'bg-sky-500 text-white scale-105' : 'bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              {m.replace('playalong', 'Play Along')}
            </button>
          ))}
        </div>

        {/* Song Selector */}
        <AnimatePresence>
          {(mode === 'learn' || mode === 'playalong') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex justify-center flex-wrap gap-3 mb-6 px-4"
            >
              {SONG_ORDER.map((songId) => {
                const isUnlocked = unlockedSongs.includes(songId);
                return (
                  <button
                    key={songId}
                    disabled={!isUnlocked}
                    onClick={() => startSong(songId)}
                    className={`px-4 py-2 rounded-2xl font-nunito font-bold shadow-sm flex items-center gap-2 transition-all ${
                      !isUnlocked 
                        ? 'bg-slate-200 text-slate-400 opacity-70'
                        : currentSongId === songId 
                          ? 'bg-pink-500 text-white border-2 border-pink-600' 
                          : 'bg-white text-slate-600 border-2 border-transparent hover:bg-slate-50'
                    }`}
                  >
                    {!isUnlocked ? <Lock size={18} /> : <Play size={18} fill={currentSongId === songId ? "currentColor" : "none"} />}
                    {SONGS[songId].name}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instrument */}
        {renderXylophone()}
        
        {/* Memory Score / Progress indicator */}
        <div className="mt-8 flex flex-col items-center max-w-lg mx-auto px-6 w-full min-h-[4rem]">
          {mode === 'memory' && (
            <h3 className="text-2xl font-nunito font-bold text-sky-800 mb-2">
              Score: {memorySequence.length > 0 ? memorySequence.length - 1 : 0} | Best: {highScores['memory'] || 0}
            </h3>
          )}
          
          {currentSongId && (mode === 'learn' || mode === 'playalong') && (
            <>
              <h3 className="text-xl font-nunito font-bold text-sky-900 mb-2">
                Playing: {SONGS[currentSongId].name}
              </h3>
              <div className="w-full bg-sky-200 h-4 rounded-full overflow-hidden shadow-inner">
                <motion.div 
                  className="h-full bg-pink-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${(songProgress / SONGS[currentSongId].notes.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </>
          )}

          {isPlayingAuto && (
            <div className="mt-4 text-pink-600 font-bold font-nunito text-xl animate-pulse">
              Watch and listen...
            </div>
          )}
        </div>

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
                <Settings2 className="text-sky-500" />
                Settings
              </h2>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xl font-nunito font-bold text-slate-600">Sound</span>
                  <button onClick={() => setSoundEnabled(!soundEnabled)} className={`w-16 h-8 rounded-full transition-colors relative ${soundEnabled ? 'bg-green-500' : 'bg-slate-300'}`}>
                    <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-all ${soundEnabled ? 'left-9' : 'left-1'}`} />
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xl font-nunito font-bold text-slate-600">Show Labels</span>
                  <button onClick={() => setShowLabels(!showLabels)} className={`w-16 h-8 rounded-full transition-colors relative ${showLabels ? 'bg-green-500' : 'bg-slate-300'}`}>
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
                          difficulty === level ? 'bg-sky-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'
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
                {mode === 'memory' ? <Star size={64} className="text-yellow-500 fill-yellow-500" /> : <CheckCircle size={64} className="text-yellow-500" />}
              </div>
              <h2 className="text-5xl font-comic font-bold text-sky-600 mb-2">{feedbackMessage}</h2>
              <p className="text-xl font-nunito text-slate-600 mb-8">
                {mode === 'memory' ? 'Keep practicing to beat your high score!' : 'You earned 5 stars!'}
              </p>
              
              <div className="flex flex-col gap-4 w-full">
                <button 
                  onClick={() => {
                    if (mode === 'memory') startMemoryMode();
                    else if (currentSongId) startSong(currentSongId);
                  }}
                  className="w-full bg-green-500 text-white text-2xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-green-600 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw size={24} /> Play Again
                </button>
                
                <button 
                  onClick={() => setShowFeedback(false)}
                  className="w-full bg-slate-200 text-slate-700 text-2xl font-bold font-nunito py-4 rounded-full shadow-lg hover:bg-slate-300 active:scale-95 transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
