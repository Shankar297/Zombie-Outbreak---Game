import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Palette, PenTool, Image as ImageIcon, Settings, Star, Sparkles, Droplets, Pencil, Gamepad2, Camera, Heart, Clapperboard, Type, Hash } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';

export const MENU_ITEMS = [
  { id: 'coloring', title: 'Coloring Book', icon: Palette, color: 'bg-primary', path: '/coloring-book' },
  { id: 'draw', title: 'Free Drawing', icon: PenTool, color: 'bg-secondary', path: '/draw' },
  { id: 'guided', title: 'Learn to Draw', icon: Pencil, color: 'bg-blue-500', path: '/guided-book' },
  { id: 'learn-abc', title: 'Learn ABCD', icon: Type, color: 'bg-rose-400', path: '/learn-abc' },
  { id: 'learn-numbers', title: 'Learn Numbers', icon: Hash, color: 'bg-indigo-400', path: '/learn-numbers' },
  { id: 'learn', title: 'Learn Colors', icon: Sparkles, color: 'bg-kidsGreen', path: '/learn' },
  { id: 'mix', title: 'Color Mixer', icon: Droplets, color: 'bg-orange-400', path: '/mix' },
  { id: 'games', title: 'Mini Games', icon: Gamepad2, color: 'bg-emerald-500', path: '/games' },
  { id: 'masks', title: 'Magic Masks', icon: Camera, color: 'bg-rose-500', path: '/magic-masks' },
  { id: 'pet', title: 'My Pet', icon: Heart, color: 'bg-pink-400', path: '/my-pet' },
  { id: 'pet-cinema', title: 'Pet Cinema', icon: Clapperboard, color: 'bg-indigo-500', path: '/pet-cinema' },
  { id: 'gallery', title: 'My Gallery', icon: ImageIcon, color: 'bg-accent', path: '/gallery' },
  { id: 'stickers', title: 'Stickers', icon: Star, color: 'bg-kidsPurple', path: '/stickers' },
  { id: 'settings', title: 'Settings', icon: Settings, color: 'bg-slate-400', path: '/settings' },
];

const FloatingEmojis = () => {
  const emojis = ['🌸', '🚗', '🎈', '⭐', '🐶', '🚀', '🎨', '🧸', '🍭', '🦋', '🐢', '🦄'];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {emojis.map((emoji, i) => (
        <motion.div
          key={i}
          className="absolute text-4xl sm:text-6xl opacity-90 drop-shadow-sm"
          initial={{
            left: `${Math.random() * 100}%`,
            bottom: '-15%',
            rotate: 0,
          }}
          animate={{
            bottom: '115%',
            rotate: Math.random() > 0.5 ? 360 : -360,
          }}
          transition={{
            duration: 25 + Math.random() * 20,
            repeat: Infinity,
            ease: "linear",
            delay: Math.random() * -40,
          }}
        >
          {emoji}
        </motion.div>
      ))}
    </div>
  );
};

export default function Home() {
  const navigate = useNavigate();
  const { disabledFeatures } = useSettingsStore();

  const visibleItems = MENU_ITEMS.filter(item => !disabledFeatures.includes(item.id) || item.id === 'settings');

  return (
    <div className="relative w-full h-full flex flex-col p-4 sm:p-6 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1rem)] bg-blue-50">
      <FloatingEmojis />
      <div className="flex-1 overflow-y-auto no-scrollbar relative z-10">
        <h1 className="text-2xl sm:text-4xl font-comic font-bold text-center mt-2 sm:mt-4 mb-6 sm:mb-8 text-slate-800 drop-shadow-sm">
          What do you want to do today?
        </h1>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 auto-rows-fr">
          {visibleItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, type: 'spring', bounce: 0.4 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate(item.path)}
                className={`${item.color} rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex flex-col items-center justify-center text-white shadow-lg border-2 sm:border-4 border-white/20`}
              >
                <Icon size={48} className="mb-2 sm:mb-4 drop-shadow-md sm:w-16 sm:h-16 w-12 h-12" />
                <span className="text-lg sm:text-2xl font-nunito font-bold text-center drop-shadow-md leading-tight">
                  {item.title}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
