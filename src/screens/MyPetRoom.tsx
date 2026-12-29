import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RefreshCw, CalendarHeart, Moon, Sun, ShoppingCart, Lock, X } from 'lucide-react';
import { usePetProgress, type PetInventory } from '../store/usePetProgress';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import petDialogue from '../data/petDialogue.json';
import petShopData from '../data/petShop.json';
import { speakText, playEatingSound, playBoing, playGiggle, playSnore, playSuccess, playTap } from '../utils/audio';

const FOOD_LIST = ['🍎', '🍔', '🍕', '🌮', '🍣', '🍖', '🦴', '🍉', '🥕', '🐟', '🍦', '🍰', '🍩'];

type RoomItem = {
  id: string; // unique string to avoid key collisions
  emoji: string;
  x: number;
  y: number;
  isHidden: boolean;
  isFood: boolean;
};

export default function MyPetRoom() {
  const navigate = useNavigate();
  const { isSetupComplete, petConfig, inventory, currentDay, checkDailyProgress, resetJourney, loadState, purchaseItem, equipItem } = usePetProgress();
  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  
  const [speech, setSpeech] = useState<string | null>(null);
  const [items, setItems] = useState<RoomItem[]>([]);
  const [isAsleep, setIsAsleep] = useState(false);
  const [petEmotion, setPetEmotion] = useState<string | null>(null);
  const [petAction, setPetAction] = useState<'idle' | 'feed' | 'play' | 'tickle'>('idle');
  const [tickleCount, setTickleCount] = useState(0);
  
  const [showShop, setShowShop] = useState(false);
  const [shopCategory, setShopCategory] = useState<keyof PetInventory>('food');
  
  const [popupMsg, setPopupMsg] = useState<string | null>(null);
  
  const petRef = useRef<HTMLDivElement>(null);
  const emotionTimeoutRef = useRef<number | null>(null);
  const snoreIntervalRef = useRef<number | null>(null);
  const popupTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    loadState();
  }, [loadState]);

  useEffect(() => {
    if (!isSetupComplete) {
      navigate('/my-pet/setup', { replace: true });
    } else {
      checkDailyProgress();
    }
  }, [isSetupComplete, navigate, checkDailyProgress]);

  // Sync petConfig with room items
  useEffect(() => {
    if (!petConfig) return;
    
    const activeEmojis = [...petConfig.food, ...petConfig.toys, ...(petConfig.misc || [])];
    
    setItems(prevItems => {
      // 1. Remove items that are no longer in petConfig
      const filtered = prevItems.filter(prevItem => activeEmojis.includes(prevItem.emoji));
      
      // 2. Add missing items from petConfig
      const currentEmojis = filtered.map(i => i.emoji);
      const newItems: RoomItem[] = [];
      
      activeEmojis.forEach((emoji) => {
        // Count how many of this emoji we need
        const needed = activeEmojis.filter(e => e === emoji).length;
        const current = currentEmojis.filter(e => e === emoji).length;
        
        for (let i = 0; i < needed - current; i++) {
          newItems.push({
            id: `${emoji}-${Date.now()}-${Math.random()}`,
            emoji,
            x: Math.random() * 80 + 10,
            y: Math.random() * 30 + 60,
            isHidden: false,
            isFood: FOOD_LIST.includes(emoji)
          });
          currentEmojis.push(emoji); // update count to avoid over-adding
        }
      });
      
      return [...filtered, ...newItems];
    });
  }, [petConfig]);

  // Speech and Sleep Logic
  useEffect(() => {
    if (!isSetupComplete) return;

    if (isAsleep) {
      setSpeech("Zzz...");
      playSnore();
      snoreIntervalRef.current = window.setInterval(playSnore, 2000);
      return () => {
        if (snoreIntervalRef.current) clearInterval(snoreIntervalRef.current);
      };
    }

    const dayKey = currentDay.toString();
    const dailyDialogue = (petDialogue.daily as Record<string, string>)[dayKey] || `Happy Day ${currentDay}!`;
    // Initial greeting
    setTimeout(() => {
      if (!isAsleep) {
        if (currentDay === 1) {
          const greet = `Hello my name is ${petConfig?.name || 'Buddy'}, welcome to my room. What is your name?`;
          setSpeech(greet);
          speakText(greet);
        } else {
          setSpeech(dailyDialogue);
          speakText(dailyDialogue);
        }
      }
    }, 1000);

    const interval = setInterval(() => {
      if (isAsleep) return;
      const rand = Math.random();
      if (rand < 0.3) {
        const idx = Math.floor(Math.random() * petDialogue.generic.length);
        const text = petDialogue.generic[idx];
        setSpeech(text);
        speakText(text);
      } else if (rand < 0.4) {
        setSpeech(dailyDialogue);
        speakText(dailyDialogue);
      } else {
        setSpeech(null);
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [currentDay, isSetupComplete, isAsleep]);

  const showEmotion = (emoji: string, action: 'idle' | 'feed' | 'play' | 'tickle' = 'idle', duration: number = 2000) => {
    setPetEmotion(emoji);
    setPetAction(action);
    if (emotionTimeoutRef.current) window.clearTimeout(emotionTimeoutRef.current);
    emotionTimeoutRef.current = window.setTimeout(() => {
      setPetEmotion(null);
      setPetAction('idle');
    }, duration);
  };

  const showPopup = (msg: string) => {
    setPopupMsg(msg);
    if (popupTimeoutRef.current) window.clearTimeout(popupTimeoutRef.current);
    popupTimeoutRef.current = window.setTimeout(() => setPopupMsg(null), 3000);
  };

  const handlePetTap = () => {
    if (isAsleep) {
      showEmotion('💢', 'idle');
      setSpeech("I'm trying to sleep! dont touch");
      speakText("I'm trying to sleep! dont touch");
      return;
    }

    const newCount = tickleCount + 1;
    setTickleCount(newCount);

    if (newCount >= 3) {
      playGiggle();
      showEmotion('😂', 'tickle');
      setTickleCount(0);
      setSpeech("Hahaha! That tickles!");
      speakText("Hahaha! That tickles!");
    } else {
      const idx = Math.floor(Math.random() * petDialogue.generic.length);
      const text = petDialogue.generic[idx];
      setSpeech(text);
      speakText(text);
    }
  };

  const handleDragEnd = (_event: any, info: any, item: RoomItem) => {
    if (!petRef.current || isAsleep) return;

    const petBounds = petRef.current.getBoundingClientRect();
    const dropX = info.point.x;
    const dropY = info.point.y;

    if (
      dropX >= petBounds.left && dropX <= petBounds.right &&
      dropY >= petBounds.top && dropY <= petBounds.bottom
    ) {
      if (item.isFood) {
        playEatingSound();
        showEmotion('❤️', 'feed');
        setSpeech("Yummy!");
        speakText("Yummy!");
        
        setItems(prev => prev.map(i => i.id === item.id ? { ...i, isHidden: true } : i));
        
        setTimeout(() => {
          setItems(prev => prev.map(i => {
            if (i.id === item.id) {
              return { ...i, isHidden: false, x: Math.random() * 80 + 10, y: Math.random() * 30 + 60 };
            }
            return i;
          }));
        }, 3000);
      } else {
        playBoing();
        showEmotion('✨', 'play', 1000); 
        setSpeech("Yay! So bouncy!");
        speakText("Yay! So bouncy!");
      }
    }
  };

  const handlePurchaseOrEquip = async (item: any) => {
    const isOwned = inventory[shopCategory].includes(item.id) || (shopCategory === 'clothes' && item.id === 'none');
    
    let isLocked = currentDay < item.requiredDay;
    if (shopCategory === 'pets' && item.id !== '🐱' && item.id !== '🐶') {
      isLocked = true;
    }
    isLocked = isLocked && !isPremium;

    if (isLocked) {
      playTap();
      setShowUnlockModal(true);
      return;
    }

    if (isOwned) {
      playTap();
      equipItem(shopCategory, item.id, (replaced) => {
        showPopup(`Room is full! Removed ${replaced} to make space.`);
      });
      setShowShop(false);
    } else {
      playSuccess();
      purchaseItem(shopCategory, item.id);
      equipItem(shopCategory, item.id, (replaced) => {
        showPopup(`Room is full! Removed ${replaced} to make space.`);
      });
    }
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to say goodbye to your pet and start over?")) {
      resetJourney();
      navigate('/my-pet/setup', { replace: true });
    }
  };

  const getPetAnimation = () => {
    if (isAsleep) return { y: [0, -5, 0], scale: [1, 1.02, 1], rotate: 0, transition: { repeat: Infinity, duration: 4, ease: 'easeInOut' as const } };
    
    if (petAction === 'tickle') return { y: [0, -10, 0], scale: [1, 1.1, 1], rotate: [0, -15, 15, -15, 15, 0], transition: { duration: 0.5 } };
    if (petAction === 'play') return { y: [0, -80, 0], scale: [1, 1.2, 1], rotate: [0, 15, -15, 0], transition: { duration: 0.6 } };
    
    if (petAction === 'feed') {
      const t = petConfig?.type;
      if (t === '🐶') return { y: [0, -40, 0, -20, 0], scale: [1, 1.1, 1], transition: { duration: 1 } };
      if (t === '🐰') return { y: [0, -60, 0], scale: [1, 1.1, 1], transition: { duration: 1 } };
      if (t === '🐹') return { scale: [1, 1.2, 0.9, 1.1, 1], transition: { duration: 1 } };
      if (t === '🦊') return { rotate: [0, 360], scale: [1, 1.1, 1], transition: { duration: 1 } };
      if (t === '🐼') return { rotate: [0, -20, 20, 0], scale: [1, 1.1, 1], transition: { duration: 1 } };
      if (t === '🐯') return { scale: [1, 1.3, 1], y: [0, -10, 0], transition: { duration: 1 } };
      if (t === '🐸') return { y: [0, -80, 0], scale: [1, 0.8, 1], transition: { duration: 1 } };
      if (t === '🐷') return { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0], transition: { duration: 1 } };
      if (t === '🐵') return { rotate: [0, -180, -360], scale: [1, 1.1, 1], transition: { duration: 1 } };
      if (t === '🐻') return { scale: [1, 1.1, 1], y: [0, -20, 0], transition: { duration: 1 } };
      return { rotate: [0, -15, 15, -15, 15, 0], scale: [1, 1.2, 1], transition: { duration: 1 } }; // Cat & default
    }

    return { y: [0, -20, 0], scale: [1, 1.05, 1], rotate: 0, transition: { repeat: Infinity, duration: 2.5, ease: 'easeInOut' as const } };
  };

  const anim = getPetAnimation() as any;

  if (!isSetupComplete || !petConfig) return null;

  return (
    <div className={`w-full h-full relative overflow-hidden flex flex-col transition-colors duration-1000 ${isAsleep ? 'bg-indigo-950' : 'bg-[#fde68a]'}`}>
      
      {/* Background */}
      <div className="absolute inset-0 z-0 flex flex-col pointer-events-none">
        <div className={`flex-[2] border-b-8 transition-colors duration-1000 ${isAsleep ? 'bg-indigo-900 border-indigo-950' : 'bg-amber-100 border-amber-900/10'}`}>
          <div className="w-full h-full opacity-20" style={{ backgroundImage: `radial-gradient(${isAsleep ? '#312e81' : '#d97706'} 2px, transparent 2px)`, backgroundSize: '30px 30px' }} />
        </div>
        <div className={`flex-[1] transition-colors duration-1000 ${isAsleep ? 'bg-indigo-950' : 'bg-orange-200'}`} />
      </div>

      {/* Header HUD */}
      <div className="relative z-20 p-4 flex justify-between items-start pointer-events-none">
        <button onClick={() => navigate('/')} className={`p-3 backdrop-blur-md rounded-full shadow-md pointer-events-auto transition-colors ${isAsleep ? 'bg-indigo-800/80 text-indigo-200' : 'bg-white/80 text-amber-900 hover:bg-white'}`}>
          <ArrowLeft size={28} />
        </button>
        
        <div className="flex gap-2 md:gap-4 flex-wrap justify-center">
          <button 
            onClick={() => { setIsAsleep(!isAsleep); setTickleCount(0); }}
            className={`p-3 backdrop-blur-md rounded-full shadow-md pointer-events-auto transition-colors ${isAsleep ? 'bg-indigo-800/80 text-yellow-300' : 'bg-white/80 text-slate-700 hover:bg-white'}`}
          >
            {isAsleep ? <Sun size={24} /> : <Moon size={24} />}
          </button>
          
          <button 
            onClick={() => setShowShop(true)}
            className={`p-3 backdrop-blur-md rounded-full shadow-md pointer-events-auto transition-colors ${isAsleep ? 'bg-indigo-800/80 text-rose-300' : 'bg-rose-500 text-white hover:bg-rose-400'}`}
          >
            <ShoppingCart size={24} />
          </button>

          <div className={`backdrop-blur-md px-4 md:px-6 py-2 md:py-3 rounded-full shadow-md border-4 flex items-center gap-2 transition-colors ${isAsleep ? 'bg-indigo-800/80 border-indigo-700' : 'bg-white/80 border-amber-300'}`}>
            <CalendarHeart className="text-rose-500" size={24} />
            <span className={`font-comic font-bold text-lg md:text-2xl ${isAsleep ? 'text-indigo-100' : 'text-amber-900'}`}>Day {currentDay}/30</span>
          </div>

          <button onClick={handleReset} className={`p-3 backdrop-blur-md rounded-full shadow-md pointer-events-auto transition-colors ${isAsleep ? 'bg-indigo-800/80 text-indigo-200' : 'bg-white/80 text-amber-900 hover:bg-white'}`} title="Reset Journey">
            <RefreshCw size={24} />
          </button>
        </div>
      </div>

      {/* Replacement Popup */}
      <AnimatePresence>
        {popupMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-24 left-1/2 -translate-x-1/2 z-40 bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl font-nunito font-bold text-center border-2 border-white/20"
          >
            {popupMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Play Area */}
      <div className="flex-1 relative z-10 w-full h-full">
        {/* Items */}
        {items.map((item) => (
          <AnimatePresence key={item.id}>
            {!item.isHidden && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                drag
                dragConstraints={{ left: 0, right: window.innerWidth - 60, top: 0, bottom: window.innerHeight - 60 }}
                dragElastic={0.5}
                dragMomentum={true}
                dragTransition={{ bounceStiffness: 600, bounceDamping: 10 }}
                onDragEnd={(e, info) => handleDragEnd(e, info, item)}
                whileDrag={{ scale: 1.5, zIndex: 50, rotate: 15 }}
                className="absolute text-5xl md:text-6xl cursor-grab active:cursor-grabbing drop-shadow-md select-none touch-none"
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
              >
                {item.emoji}
              </motion.div>
            )}
          </AnimatePresence>
        ))}

        {/* The Pet */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative pointer-events-auto" ref={petRef}>
            <AnimatePresence>
              {speech && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className={`absolute bottom-[100%] left-1/2 -translate-x-1/2 mb-4 px-6 py-4 rounded-3xl shadow-xl border-4 z-50 whitespace-nowrap min-w-[200px] transition-colors ${isAsleep ? 'bg-indigo-900 border-indigo-700' : 'bg-white border-amber-200'}`}
                >
                  <p className={`font-nunito font-bold text-xl text-center ${isAsleep ? 'text-indigo-100' : 'text-slate-800'}`}>{speech}</p>
                  <div className={`absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-[12px] border-transparent ${isAsleep ? 'border-t-indigo-700' : 'border-t-amber-200'}`} />
                  <div className={`absolute top-full left-1/2 -translate-x-1/2 -mt-2 border-[10px] border-transparent ${isAsleep ? 'border-t-indigo-900' : 'border-t-white'}`} />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div 
              animate={anim}
              transition={anim.transition}
              whileTap={{ scale: 0.9 }}
              onClick={handlePetTap}
              className="text-[120px] md:text-[180px] drop-shadow-2xl relative cursor-pointer select-none"
            >
              {isAsleep && !petEmotion ? '😴' : petConfig.type}
              
              {/* Floating Emotion Overlay */}
              {petEmotion && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5, x: -20, rotate: -20 }}
                  animate={{ opacity: 1, scale: 1, x: 0, rotate: 10 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-12 -right-10 md:-right-16 text-6xl drop-shadow-lg z-50 pointer-events-none"
                >
                  {petEmotion}
                </motion.div>
              )}
              
              {petConfig.clothes !== 'none' && !isAsleep && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none -mt-28 text-[80px] md:text-[120px]">
                  {petConfig.clothes}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Shop Modal */}
      <AnimatePresence>
        {showShop && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="bg-white w-full max-w-2xl h-[80vh] rounded-[3rem] shadow-2xl flex flex-col overflow-hidden relative border-8 border-rose-400"
            >
              <button 
                onClick={() => setShowShop(false)}
                className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-rose-100 hover:text-rose-500 transition-colors z-10"
              >
                <X size={32} />
              </button>

              <div className="p-6 pb-2 border-b-4 border-slate-100">
                <h2 className="text-3xl font-comic font-bold text-slate-800 flex items-center gap-3">
                  <ShoppingCart className="text-rose-500" size={32} /> Pet Shop
                </h2>
                
                {/* Tabs */}
                <div className="flex gap-2 mt-6 overflow-x-auto no-scrollbar pb-2">
                  {(['food', 'toys', 'clothes', 'pets', 'misc'] as (keyof PetInventory)[]).map(cat => (
                    <button
                      key={cat}
                      onClick={() => { playTap(); setShopCategory(cat); }}
                      className={`px-6 py-3 rounded-full font-bold font-nunito capitalize text-lg transition-all flex-shrink-0 ${shopCategory === cat ? 'bg-rose-500 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Items Grid */}
              <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                  {(petShopData as Record<keyof PetInventory, any[]>)[shopCategory].map(item => {
                    const isOwned = inventory[shopCategory].includes(item.id) || (shopCategory === 'clothes' && item.id === 'none');
                    let isLocked = currentDay < item.requiredDay;
                    if (shopCategory === 'pets' && item.id !== '🐱' && item.id !== '🐶') {
                      isLocked = true;
                    }
                    isLocked = isLocked && !isPremium;

                    return (
                      <button
                        key={item.id}
                        onClick={() => handlePurchaseOrEquip(item)}
                        className={`aspect-square rounded-3xl flex flex-col items-center justify-center relative transition-all border-4 ${
                          isOwned 
                            ? 'bg-emerald-50 border-emerald-400 hover:scale-105' 
                            : isLocked 
                              ? 'bg-slate-200 border-slate-300 opacity-60 cursor-not-allowed'
                              : 'bg-white border-rose-200 hover:border-rose-400 hover:scale-105 shadow-sm'
                        }`}
                      >
                        <span className="text-4xl md:text-5xl drop-shadow-sm mb-1">{item.id === 'none' ? '❌' : item.id}</span>
                        
                        {isOwned ? (
                          <div className="text-xs font-bold text-emerald-600 font-nunito bg-emerald-100 px-2 py-1 rounded-full absolute bottom-2">OWNED</div>
                        ) : isLocked ? (
                          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[2px] rounded-[1.25rem] flex flex-col items-center justify-center pointer-events-none">
                            <Lock className="text-slate-700 drop-shadow-md mb-1" size={24} />
                            <span className="text-[10px] font-bold text-slate-800 font-nunito bg-white/80 px-2 py-0.5 rounded-full">Locked</span>
                          </div>
                        ) : (
                          <div className="absolute bottom-2 bg-blue-500 text-white px-2 py-1 rounded-full flex items-center shadow-sm">
                            <span className="text-[10px] font-bold font-nunito uppercase leading-none">Free</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
