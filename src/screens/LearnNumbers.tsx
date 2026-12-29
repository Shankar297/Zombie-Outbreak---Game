import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, X, Volume2 } from 'lucide-react';
import { playTap, playSuccess, speakText, stopSpeech } from '../utils/audio';

const COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 
  'bg-teal-500', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 
  'bg-pink-500', 'bg-rose-500'
];

export default function LearnNumbers() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'1to100' | 'tables'>('1to100');
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [activeTable, setActiveTable] = useState<number>(2);

  // Stop speech when unmounting or changing
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const speak = (text: string) => {
    speakText(text);
  };

  const handleSelectNumber = (num: number) => {
    playSuccess();
    setSelectedNumber(num);
    speak(num.toString());
  };

  const handleSpeakRow = (n1: number, n2: number, result: number) => {
    playTap();
    speak(`${n1} times ${n2} is ${result}`);
  };

  const numbers1to100 = Array.from({ length: 100 }, (_, i) => i + 1);
  const tablesOptions = Array.from({ length: 10 }, (_, i) => i + 1);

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
        <div className="flex-1 flex justify-center gap-2 sm:gap-4 ml-4">
          <button
            onClick={() => {
              playTap();
              setMode('1to100');
            }}
            className={`px-4 sm:px-6 py-2 rounded-full font-bold font-nunito capitalize transition-colors text-sm sm:text-base ${
              mode === '1to100' ? 'bg-blue-500 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            1 to 100
          </button>
          <button
            onClick={() => {
              playTap();
              setMode('tables');
            }}
            className={`px-4 sm:px-6 py-2 rounded-full font-bold font-nunito capitalize transition-colors text-sm sm:text-base ${
              mode === 'tables' ? 'bg-pink-500 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tables
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden relative">
        <AnimatePresence mode="wait">
          {mode === '1to100' ? (
            <motion.div
              key="1to100"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="p-6 grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-3 sm:gap-4 pb-24"
            >
              {numbers1to100.map((num, index) => {
                const color = COLORS[index % COLORS.length];
                return (
                  <motion.div
                    key={num}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: (index % 20) * 0.02, type: 'spring', bounce: 0.5 }}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleSelectNumber(num)}
                    className={`${color} rounded-3xl shadow-md border-4 border-white/50 relative overflow-hidden w-full cursor-pointer`}
                  >
                    <div className="pt-[100%] w-full" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="absolute inset-0 bg-white opacity-0 hover:opacity-20 transition-opacity" />
                      <span className="text-3xl sm:text-4xl font-comic font-black text-white drop-shadow-md">
                        {num}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="tables"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="flex flex-col h-full"
            >
              {/* Tables Horizontal Selector */}
              <div className="p-4 overflow-x-auto no-scrollbar flex gap-3 bg-white border-b border-slate-200 shrink-0">
                {tablesOptions.map(num => (
                  <button
                    key={num}
                    onClick={() => {
                      playTap();
                      setActiveTable(num);
                    }}
                    className={`min-w-[4rem] h-16 rounded-2xl font-comic font-bold text-2xl transition-all ${
                      activeTable === num 
                        ? 'bg-pink-500 text-white shadow-lg scale-105 border-2 border-pink-300' 
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200 border-2 border-transparent'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>

              {/* Table Rows */}
              <div className="flex-1 p-4 sm:p-6 pb-24 overflow-y-auto max-w-2xl mx-auto w-full">
                <div className="bg-white rounded-[2rem] shadow-xl p-4 sm:p-8 flex flex-col gap-3 sm:gap-4 border-4 border-pink-100">
                  <h2 className="text-3xl font-comic font-black text-center text-pink-500 mb-2 drop-shadow-sm">
                    Table of {activeTable}
                  </h2>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((rowNum, index) => {
                    const result = activeTable * rowNum;
                    return (
                      <motion.button
                        key={rowNum}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSpeakRow(activeTable, rowNum, result)}
                        className="w-full bg-slate-50 hover:bg-pink-50 rounded-2xl p-4 flex items-center justify-between border-2 border-slate-100 hover:border-pink-200 transition-colors group shadow-sm"
                      >
                        <div className="flex-1 flex justify-end text-3xl font-comic font-bold text-slate-700 group-hover:text-pink-600 transition-colors">
                          {activeTable}
                        </div>
                        <div className="w-16 text-center text-2xl text-slate-400 font-nunito font-bold">
                          x
                        </div>
                        <div className="flex-1 flex justify-start text-3xl font-comic font-bold text-slate-700 group-hover:text-pink-600 transition-colors">
                          {rowNum}
                        </div>
                        <div className="w-16 text-center text-2xl text-slate-400 font-nunito font-bold">
                          =
                        </div>
                        <div className="flex-1 flex justify-center text-4xl font-comic font-black text-pink-500 drop-shadow-sm">
                          {result}
                        </div>
                        <Volume2 className="text-slate-300 group-hover:text-pink-400 transition-colors ml-4" size={24} />
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 1 to 100 Flashcard Modal */}
      <AnimatePresence>
        {selectedNumber !== null && mode === '1to100' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
            onClick={() => {
              playTap();
              setSelectedNumber(null);
            }}
          >
            <motion.div
              initial={{ scale: 0.5, y: 100, rotate: -10 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0, rotate: 10 }}
              transition={{ type: 'spring', bounce: 0.6, duration: 0.6 }}
              className={`${COLORS[(selectedNumber - 1) % COLORS.length]} w-full max-w-sm aspect-square rounded-[3rem] shadow-2xl border-8 border-white flex flex-col items-center justify-center p-8 relative`}
              onClick={(e) => {
                e.stopPropagation();
                playTap();
                speak(selectedNumber.toString());
              }}
            >
              {/* Close Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playTap();
                  setSelectedNumber(null);
                }}
                className="absolute top-4 right-4 p-3 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-md transition-colors"
              >
                <X size={32} />
              </button>

              <motion.div
                initial={{ scale: 0, rotate: 180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3, type: 'spring', bounce: 0.6 }}
                className="text-9xl sm:text-[12rem] font-comic font-black text-white drop-shadow-2xl"
              >
                {selectedNumber}
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute bottom-8 bg-white/20 backdrop-blur-md p-4 rounded-full"
              >
                <Volume2 size={40} className="text-white opacity-90" />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
