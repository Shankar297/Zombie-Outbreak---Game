import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Camera, Cat, Glasses, Skull, Car } from 'lucide-react';

export const MASK_THEMES = [
  { id: 'animals', title: 'Animals', icon: Cat, color: 'bg-emerald-500' },
  { id: 'glasses', title: 'Silly Glasses', icon: Glasses, color: 'bg-blue-500' },
  { id: 'monsters', title: 'Monsters', icon: Skull, color: 'bg-kidsPurple' },
  { id: 'vehicles', title: 'Vehicles', icon: Car, color: 'bg-amber-500' },
];

export default function MagicMasksHome() {
  const navigate = useNavigate();

  return (
    <div className="w-full h-full flex flex-col p-6 bg-background relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => navigate('/')}
          className="p-3 bg-white rounded-full shadow-sm text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft size={28} />
        </button>
        <div className="flex items-center gap-3">
          <Camera size={32} className="text-rose-500" />
          <h1 className="text-3xl font-comic font-bold text-slate-800">Magic Masks</h1>
        </div>
        <div className="w-12" /> {/* Spacer */}
      </div>

      <div className="flex-1 overflow-y-auto w-full no-scrollbar pb-12">
        <div className="flex flex-col items-center min-h-full justify-center">
          <motion.h2 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-comic font-bold text-center mb-12 text-slate-800 drop-shadow-sm mt-8"
          >
            Choose a theme!
          </motion.h2>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 w-full max-w-5xl px-4 pb-8">
          {MASK_THEMES.map((theme, index) => {
            const Icon = theme.icon;
            return (
              <motion.button
                key={theme.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1, type: 'spring', bounce: 0.5 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/magic-masks/camera', { state: { themeId: theme.id } })}
                className={`${theme.color} rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-8 flex flex-col items-center justify-center text-white shadow-xl border-4 border-white/20`}
              >
                <div className="bg-white/20 p-4 sm:p-6 rounded-full mb-3 sm:mb-6">
                  <Icon className="w-10 h-10 sm:w-16 sm:h-16 drop-shadow-md" />
                </div>
                <span className="text-xl sm:text-3xl font-nunito font-bold text-center drop-shadow-md leading-tight">
                  {theme.title}
                </span>
              </motion.button>
            );
          })}
        </div>
        </div>
      </div>
    </div>
  );
}
