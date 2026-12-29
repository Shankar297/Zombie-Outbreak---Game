import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { speakText } from '../utils/audio';

const COLORS = [
  { id: 'red', name: 'Red', hex: '#FF3B30', item: '🍎', itemName: 'Apple' },
  { id: 'blue', name: 'Blue', hex: '#007AFF', item: '🐳', itemName: 'Whale' },
  { id: 'yellow', name: 'Yellow', hex: '#FFCC00', item: '🍌', itemName: 'Banana' },
  { id: 'green', name: 'Green', hex: '#34C759', item: '🐸', itemName: 'Frog' },
  { id: 'purple', name: 'Purple', hex: '#AF52DE', item: '🍇', itemName: 'Grapes' },
  { id: 'orange', name: 'Orange', hex: '#FF9500', item: '🍊', itemName: 'Orange' },
  { id: 'pink', name: 'Pink', hex: '#FF2D55', item: '🐖', itemName: 'Pig' },
  { id: 'brown', name: 'Brown', hex: '#A2845E', item: '🐻', itemName: 'Bear' },
  { id: 'black', name: 'Black', hex: '#000000', item: '🦇', itemName: 'Bat' },
  { id: 'white', name: 'White', hex: '#FFFFFF', item: '☁️', itemName: 'Cloud' },
  { id: 'gray', name: 'Gray', hex: '#8E8E93', item: '🐘', itemName: 'Elephant' },
  { id: 'cyan', name: 'Cyan', hex: '#5AC8FA', item: '🦋', itemName: 'Butterfly' },
];

export default function LearnColors() {
  const navigate = useNavigate();
  const [activeColor, setActiveColor] = useState(COLORS[0]);

  const handleSelectColor = (color: typeof COLORS[0]) => {
    setActiveColor(color);
    speakText(color.name);
  };

  const handleSayItem = () => {
    speakText(`The ${activeColor.itemName} is ${activeColor.name}`);
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50">
      <div className="p-4 bg-white shadow-sm flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/home')} className="p-3 bg-slate-100 rounded-full text-slate-700 active:scale-95">
            <ArrowLeft size={28} />
          </button>
          <h1 className="text-2xl font-comic font-bold text-slate-800">Learn Colors</h1>
        </div>
      </div>

      <div className="flex-1 p-6 flex flex-col md:flex-row gap-8 items-center justify-center max-w-5xl mx-auto w-full">
        {/* Main Display */}
        <motion.div 
          key={activeColor.id}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', bounce: 0.5 }}
          className="flex-1 w-full flex flex-col items-center justify-center p-8 rounded-[3rem] shadow-2xl border-8 border-white"
          style={{ backgroundColor: activeColor.hex }}
        >
          <div className="text-[8rem] sm:text-[12rem] drop-shadow-2xl cursor-pointer hover:scale-110 transition-transform" onClick={handleSayItem}>
            {activeColor.item}
          </div>
          <div className="mt-8 flex items-center gap-4 bg-white/30 backdrop-blur-md px-8 py-4 rounded-full cursor-pointer hover:bg-white/50 transition-colors" onClick={() => speakText(activeColor.name)}>
            <h2 className="text-6xl font-comic font-bold text-white drop-shadow-md">
              {activeColor.name}
            </h2>
            <Volume2 size={48} className="text-white drop-shadow-md" />
          </div>
        </motion.div>

        {/* Color Palette Selector */}
        <div className="w-full md:w-auto flex md:flex-col gap-4 overflow-x-auto md:overflow-y-auto p-4 bg-white rounded-[2rem] shadow-lg">
          {COLORS.map((c) => (
            <button
              key={c.id}
              onClick={() => handleSelectColor(c)}
              className={`min-w-[5rem] h-20 rounded-2xl border-4 transition-all flex items-center justify-center text-4xl shadow-md ${
                activeColor.id === c.id ? 'scale-110 border-slate-800 z-10' : 'border-white hover:scale-105'
              }`}
              style={{ backgroundColor: c.hex }}
            >
              {c.item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
