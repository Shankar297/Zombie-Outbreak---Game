import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, X, Volume2 } from 'lucide-react';
import { playTap, playSuccess, speakText, stopSpeech } from '../utils/audio';

interface AlphabetItem {
  letter: string;
  word: string;
  emoji: string;
  color: string;
}

const ALPHABET: AlphabetItem[] = [
  { letter: 'A', word: 'Apple', emoji: '🍎', color: 'bg-red-500' },
  { letter: 'B', word: 'Ball', emoji: '🏀', color: 'bg-orange-500' },
  { letter: 'C', word: 'Cat', emoji: '🐱', color: 'bg-yellow-500' },
  { letter: 'D', word: 'Dog', emoji: '🐶', color: 'bg-green-500' },
  { letter: 'E', word: 'Elephant', emoji: '🐘', color: 'bg-teal-500' },
  { letter: 'F', word: 'Frog', emoji: '🐸', color: 'bg-blue-500' },
  { letter: 'G', word: 'Giraffe', emoji: '🦒', color: 'bg-indigo-500' },
  { letter: 'H', word: 'Hat', emoji: '🎩', color: 'bg-purple-500' },
  { letter: 'I', word: 'Ice Cream', emoji: '🍦', color: 'bg-pink-500' },
  { letter: 'J', word: 'Juice', emoji: '🧃', color: 'bg-rose-500' },
  { letter: 'K', word: 'Kite', emoji: '🪁', color: 'bg-red-400' },
  { letter: 'L', word: 'Lion', emoji: '🦁', color: 'bg-orange-400' },
  { letter: 'M', word: 'Monkey', emoji: '🐵', color: 'bg-yellow-400' },
  { letter: 'N', word: 'Nest', emoji: '🪹', color: 'bg-green-400' },
  { letter: 'O', word: 'Owl', emoji: '🦉', color: 'bg-teal-400' },
  { letter: 'P', word: 'Pig', emoji: '🐷', color: 'bg-blue-400' },
  { letter: 'Q', word: 'Queen', emoji: '👸', color: 'bg-indigo-400' },
  { letter: 'R', word: 'Rabbit', emoji: '🐰', color: 'bg-purple-400' },
  { letter: 'S', word: 'Sun', emoji: '☀️', color: 'bg-pink-400' },
  { letter: 'T', word: 'Tiger', emoji: '🐯', color: 'bg-rose-400' },
  { letter: 'U', word: 'Umbrella', emoji: '☂️', color: 'bg-red-500' },
  { letter: 'V', word: 'Violin', emoji: '🎻', color: 'bg-orange-500' },
  { letter: 'W', word: 'Watermelon', emoji: '🍉', color: 'bg-yellow-500' },
  { letter: 'X', word: 'Xylophone', emoji: '🎹', color: 'bg-green-500' },
  { letter: 'Y', word: 'Yo-yo', emoji: '🪀', color: 'bg-blue-500' },
  { letter: 'Z', word: 'Zebra', emoji: '🦓', color: 'bg-purple-500' },
];

export default function LearnABC() {
  const navigate = useNavigate();
  const [selectedLetter, setSelectedLetter] = useState<AlphabetItem | null>(null);

  // Stop speech when unmounting or changing
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const speak = (text: string) => {
    speakText(text);
  };

  const handleSelect = (item: AlphabetItem) => {
    playSuccess();
    setSelectedLetter(item);
    speak(`${item.letter} for ${item.word}`);
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 relative overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center bg-white shadow-md z-10 relative">
        <button 
          onClick={() => {
            playTap();
            navigate('/home');
          }} 
          className="p-3 bg-slate-100 rounded-full text-slate-700 hover:bg-slate-200 active:scale-95 transition-transform"
        >
          <ArrowLeft size={32} />
        </button>
        <h1 className="text-3xl font-comic font-bold ml-4 flex-1 text-center pr-14 text-slate-800">
          Learn ABCD
        </h1>
      </div>

      {/* Grid of Letters */}
      <div className="flex-1 overflow-y-auto p-6 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-10 sm:gap-05">
        {ALPHABET.map((item, index) => (
          <motion.div
            key={item.letter}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.02, type: 'spring', bounce: 0.5 }}
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSelect(item)}
            className={`${item.color} aspect-square rounded-3xl shadow-lg border-4 border-white/50 flex flex-col items-center justify-center text-white relative overflow-hidden cursor-pointer w-full`}
          >
            <div className="absolute inset-0 bg-white opacity-0 hover:opacity-20 transition-opacity" />
            <span className="text-4xl sm:text-5xl font-comic font-black drop-shadow-md">
              {item.letter}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Flashcard Modal */}
      <AnimatePresence>
        {selectedLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
            onClick={() => {
              playTap();
              setSelectedLetter(null);
            }}
          >
            <motion.div
              initial={{ scale: 0.5, y: 100, rotate: -10 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0, rotate: 10 }}
              transition={{ type: 'spring', bounce: 0.6, duration: 0.6 }}
              className={`${selectedLetter.color} w-full max-w-md aspect-[3/4] rounded-[3rem] shadow-2xl border-8 border-white flex flex-col items-center justify-between p-8 relative`}
              onClick={(e) => {
                e.stopPropagation();
                playTap();
                speak(`${selectedLetter.letter} for ${selectedLetter.word}`);
              }}
            >
              {/* Close Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playTap();
                  setSelectedLetter(null);
                }}
                className="absolute top-4 right-4 p-3 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-md transition-colors"
              >
                <X size={32} />
              </button>

              {/* Big Letter */}
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-8xl font-comic font-black text-white drop-shadow-lg"
              >
                {selectedLetter.letter}
              </motion.div>

              {/* Emoji Image */}
              <motion.div
                initial={{ scale: 0, rotate: 180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.4, type: 'spring', bounce: 0.6 }}
                className="text-9xl my-auto drop-shadow-2xl"
              >
                {selectedLetter.emoji}
              </motion.div>

              {/* Word */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-white/20 backdrop-blur-md px-8 py-4 rounded-3xl flex items-center gap-4"
              >
                <span className="text-4xl font-nunito font-black text-white drop-shadow-md">
                  {selectedLetter.word}
                </span>
                <Volume2 size={32} className="text-white opacity-80" />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
