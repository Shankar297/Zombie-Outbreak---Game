import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock } from 'lucide-react';
import { useProgressStore } from '../store/useProgressStore';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import { playTap, playError } from '../utils/audio';

interface Category {
  id: string;
  title: string;
  icon: string;
  color: string;
}

interface Item {
  id: string;
  title: string;
  image: string;
  difficulty: string;
}

const CATEGORIES: Category[] = [
  { id: 'Animals', title: 'Animals', icon: '🦁', color: 'bg-orange-400' },
  { id: 'Daily Objects', title: 'Objects', icon: '🍎', color: 'bg-blue-400' },
  { id: 'God', title: 'God', icon: '✨', color: 'bg-yellow-400' },
  { id: 'Nature', title: 'Nature', icon: '🌳', color: 'bg-emerald-500' },
  { id: 'Space', title: 'Space', icon: '🚀', color: 'bg-indigo-500' },
  { id: 'Special', title: 'Special', icon: '⭐', color: 'bg-pink-400' },
  { id: 'Transport', title: 'Transport', icon: '🚗', color: 'bg-red-500' },
];

export default function GuidedDrawingBook() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<string>('Animals');
  const [activeDifficulty, setActiveDifficulty] = useState<string>('easy');
  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [showCategories, setShowCategories] = useState(true);

  // Load images dynamically
  const items = useMemo(() => {
    const imageModules = import.meta.glob('../../images/**/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
    const parsedItems: Record<string, Item[]> = {};
    CATEGORIES.forEach(c => parsedItems[c.id] = []);

    Object.entries(imageModules).forEach(([path, url]) => {
      const parts = path.split('/');
      const categoryIndex = parts.indexOf('images') + 1;
      const category = parts[categoryIndex];
      
      if (!parsedItems[category]) return; // Skip if unknown category

      if (category === 'God' || category === 'Special') {
        const filename = parts[categoryIndex + 1];
        if (!filename) return;
        const name = filename.replace('.svg', '');
        parsedItems[category].push({
          id: filename,
          title: `Image ${name}`,
          image: url,
          difficulty: 'none'
        });
      } else {
        const difficulty = parts[categoryIndex + 1]?.toLowerCase();
        const filename = parts[categoryIndex + 2];
        if (!filename || !difficulty) return;
        const name = filename.replace('.svg', '');
        parsedItems[category].push({
          id: `${difficulty}-${filename}`,
          title: `Image ${name}`,
          image: url,
          difficulty: difficulty
        });
      }
    });
    // Sort items numerically
    Object.keys(parsedItems).forEach(cat => {
      parsedItems[cat].sort((a, b) => {
        const numA = parseInt(a.title.replace(/\D/g, '')) || 0;
        const numB = parseInt(b.title.replace(/\D/g, '')) || 0;
        return numA - numB;
      });
    });
    return parsedItems;
  }, []);

  const { isUnlocked } = useProgressStore();

  const hasDifficulty = activeCategory !== 'God' && activeCategory !== 'Special';
  const currentItems = items[activeCategory] || [];
  const displayItems = hasDifficulty 
    ? currentItems.filter(item => item.difficulty === activeDifficulty)
    : currentItems;

  return (
    <div className="w-full h-full flex flex-col bg-background">
      {/* Header */}
      <div className="p-4 flex items-center bg-white shadow-md z-10">
        <button 
          onClick={() => {
            if (showCategories) navigate('/home');
            else setShowCategories(true);
          }} 
          className="p-3 bg-slate-100 rounded-full text-slate-700 hover:bg-slate-200 active:scale-95 transition-transform"
        >
          <ArrowLeft size={32} />
        </button>
        <h1 className="text-3xl font-comic font-bold ml-4 flex-1 text-center pr-14 text-slate-800">
          {showCategories ? 'Learn to Draw' : CATEGORIES.find(c => c.id === activeCategory)?.title}
        </h1>
      </div>

      {showCategories ? (
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((cat) => (
            <motion.div
              key={cat.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setActiveCategory(cat.id);
                setShowCategories(false);
                playTap();
              }}
              className={`flex flex-col items-center justify-center p-8 rounded-3xl cursor-pointer shadow-md border-4 border-white ${cat.color} text-white`}
            >
              <span className="text-7xl mb-4 drop-shadow-md">{cat.icon}</span>
              <h2 className="text-3xl font-comic font-bold drop-shadow-md">{cat.title}</h2>
            </motion.div>
          ))}
        </div>
      ) : (
        <>
          {/* Difficulty Filter */}
          {hasDifficulty && (
            <div className="flex justify-center p-4 gap-4 bg-white border-b border-slate-100">
              {['easy', 'medium', 'hard'].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setActiveDifficulty(diff)}
                  className={`px-6 py-2 rounded-full font-bold font-nunito capitalize transition-colors ${
                    activeDifficulty === diff ? 'bg-blue-500 text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          )}

          {/* Items Grid */}
      <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 md:grid-cols-3 gap-6">
        {displayItems.length === 0 && (
          <div className="col-span-full text-center text-slate-500 font-nunito mt-10">
            No images found in this category.
          </div>
        )}
        {displayItems.map((item, i) => {
          let unlocked = isUnlocked(i, `guided_${activeCategory}_${item.id}`, displayItems.map(d => `guided_${activeCategory}_${d.id}`));
          if (isPremium) unlocked = true;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={async () => {
                if (unlocked) {
                  playTap();
                  navigate(`/guided-drawing/${activeCategory}_${item.id}`, { state: { image: item.image, title: item.title } });
                } else {
                  playError();
                  setShowUnlockModal(true);
                }
              }}
              className="bg-white rounded-3xl p-4 shadow-md flex flex-col items-center cursor-pointer hover:shadow-xl transition-shadow active:scale-95 border-2 border-transparent hover:border-blue-300 relative"
            >
              {!unlocked && (
                <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] rounded-3xl flex flex-col items-center justify-center z-10 p-4 text-center pointer-events-none">
                  <Lock size={20} className="text-slate-600 mb-2" />
                  <span className="font-nunito font-bold text-slate-700">Complete previous<br/>drawing to unlock or purchase premium</span>
                </div>
              )}
              <div className="flex-1 w-full flex items-center justify-center p-4 bg-slate-50 rounded-2xl mb-4 border-2 border-slate-100">
                <img src={item.image} alt={item.title} className="max-h-40 object-contain pointer-events-none opacity-80" />
              </div>
              <h2 className="text-2xl font-comic font-bold text-slate-700">{item.title}</h2>
            </motion.div>
          );
        })}
      </div>
      </>
      )}
      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
