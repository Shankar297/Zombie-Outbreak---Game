import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Target, Type, Search, Brain, Hash, Music, ListMusic, Map, Footprints, Gamepad2, Lock, Users, GitCommit, Skull } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { useUsageLockStore } from '../store/useUsageLockStore';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import { useState } from 'react';

export const LEARNING_GAMES = [
  { 
    id: 'dot-connector', 
    title: 'Dot Connector', 
    description: 'Connect same color dots to fill the grid canvas!',
    icon: GitCommit, 
    color: 'bg-teal-500', 
    path: '/games/dot-connector' 
  },
  { 
    id: 'bubble-pop', 
    title: 'Bubble Pop', 
    description: 'Pop the right color bubbles in the jungle!',
    icon: Target, 
    color: 'bg-emerald-500', 
    path: '/games/bubble-pop' 
  },
  { 
    id: 'alphabet-trace', 
    title: 'Alphabet Trace', 
    description: 'Trace the ABCs and learn letters!',
    icon: Type, 
    color: 'bg-blue-500', 
    path: '/games/alphabet-trace' 
  },
  { 
    id: 'number-trace', 
    title: 'Number Trace', 
    description: 'Trace numbers from 1 to 100!',
    icon: Hash, 
    color: 'bg-orange-500', 
    path: '/games/number-trace' 
  },
  { 
    id: 'color-hunt', 
    title: 'Color Hunt', 
    description: 'Use your flashlight spy gadget to find colors!',
    icon: Search, 
    color: 'bg-purple-600', 
    path: '/games/color-hunt' 
  },
  { 
    id: 'memory-game', 
    title: 'Memory Game', 
    description: 'Remember the sequence and test your brain!',
    icon: Brain, 
    color: 'bg-pink-500', 
    path: '/games/memory' 
  }
];

export const FUN_GAMES = [
  {
    id: 'zombie-outbreak',
    title: 'Zombie Outbreak',
    description: 'Top-down survival, flashlight fog, guns & zombie hordes!',
    icon: Skull,
    color: 'bg-red-600',
    path: '/games/zombie-outbreak'
  },
  {
    id: 'kids-piano',
    title: 'Kids Piano',
    description: 'Play music and learn fun songs!',
    icon: Music,
    color: 'bg-indigo-500',
    path: '/games/piano'
  },
  {
    id: 'kids-xylophone',
    title: 'Xylophone',
    description: 'Colorful xylophone with a Memory mode!',
    icon: ListMusic,
    color: 'bg-sky-500',
    path: '/games/xylophone'
  },
  {
    id: 'kids-maze',
    title: 'Jungle Maze',
    description: 'Help the monkey find the banana!',
    icon: Map,
    color: 'bg-emerald-500',
    path: '/games/maze'
  },
  {
    id: 'kids-runner',
    title: 'Runner',
    description: 'Jump, dodge, and collect coins!',
    icon: Footprints,
    color: 'bg-orange-500',
    path: '/games/runner'
  },
  {
    id: 'candy-match',
    title: 'Candy Match',
    description: 'Swap and match the candies!',
    icon: Gamepad2,
    color: 'bg-pink-500',
    path: '/games/match3'
  },
  {
    id: 'target-archery',
    title: 'Target Archery',
    description: 'Shoot arrows into rotating targets with fg.png floating points!',
    icon: Target,
    color: 'bg-red-600',
    path: '/games/target-archery'
  },
  {
    id: 'archery-master-3d',
    title: 'Archery Master 3D',
    description: 'Realistic 3D bow, wind physics & bullseye challenges!',
    icon: Target,
    color: 'bg-amber-600',
    path: '/games/archery-master-3d'
  },
  {
    id: 'bow-master',
    title: 'Bow Master 3D',
    description: 'Aim, shoot, and hit the targets!',
    icon: Target,
    color: 'bg-red-500',
    path: '/games/bow-master'
  },
  {
    id: 'slingshot',
    title: 'Jungle Slingshot',
    description: 'Sling monkeys at bananas!',
    icon: Target,
    color: 'bg-green-600',
    path: '/games/slingshot'
  },
  {
    id: 'carrom',
    title: 'Carrom Board',
    description: 'Flick the striker to pocket coins!',
    icon: Target,
    color: 'bg-amber-700',
    path: '/games/carrom'
  },
  {
    id: 'ludo',
    title: 'Premium Ludo',
    description: 'Classic board game with a premium feel!',
    icon: Users,
    color: 'bg-blue-600',
    path: '/games/ludo'
  }
];

export default function GamesHub() {
  const navigate = useNavigate();
  const { disabledFeatures } = useSettingsStore();

  const visibleLearningGames = LEARNING_GAMES.filter(game => !disabledFeatures.includes(game.id));
  const visibleFunGames = FUN_GAMES.filter(game => !disabledFeatures.includes(game.id));
  const { gameplaySeconds, hasSeenGameLimitNotice, setHasSeenGameLimitNotice } = useUsageLockStore();
  const { isPremium } = useSubscriptionStore();
  const isLocked = !isPremium && gameplaySeconds >= 300;
  
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [showFirstTimeNotice, setShowFirstTimeNotice] = useState(false);
  const [pendingGamePath, setPendingGamePath] = useState<string | null>(null);

  const handleGameClick = (path: string) => {
    if (isLocked) {
      setShowUnlockModal(true);
    } else if (!isPremium && !hasSeenGameLimitNotice) {
      setPendingGamePath(path);
      setShowFirstTimeNotice(true);
    } else {
      navigate(path);
    }
  };

  const handleAcknowledgeNotice = () => {
    setShowFirstTimeNotice(false);
    setHasSeenGameLimitNotice(true);
    if (pendingGamePath) {
      navigate(pendingGamePath);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-green-50 overflow-hidden relative">
      {/* Jungle Theme Background Elements */}
      <div className="absolute top-0 left-0 w-full h-32 bg-green-600 rounded-b-[50px] opacity-80 z-0"></div>
      <div className="absolute -top-10 -left-10 w-40 h-40 bg-green-700 rounded-full opacity-40 z-0 blur-xl"></div>
      <div className="absolute top-20 right-10 w-32 h-32 bg-yellow-400 rounded-full opacity-60 z-0 blur-md"></div>

      {/* Header */}
      <div className="p-4 flex items-center z-10 pt-8">
        <button 
          onClick={() => navigate('/home')} 
          className="p-3 bg-white/80 backdrop-blur-sm rounded-full text-green-800 hover:bg-white active:scale-95 transition-all shadow-md"
        >
          <ArrowLeft size={32} />
        </button>
        <h1 className="text-4xl font-comic font-bold ml-4 flex-1 text-center pr-14 text-white drop-shadow-md">
          Jungle Games!
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-6 z-10 flex flex-col items-center">
        {isLocked && (
          <div className="w-full max-w-4xl bg-orange-100 border-4 border-orange-400 text-orange-800 p-6 rounded-3xl shadow-lg mb-8 text-center animate-bounce">
            <h2 className="text-2xl font-comic font-bold mb-2">Time's Up!</h2>
            <p className="font-nunito text-lg">You've played games for 5 minutes today. Unlock premium for unlimited play!</p>
            <button 
              onClick={() => setShowUnlockModal(true)}
              className="mt-4 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              <Lock size={20} /> Unlock Unlimited Play
            </button>
          </div>
        )}
        
        {/* Learning Games Section */}
        <div className="w-full max-w-4xl mb-12">
          <h2 className="text-3xl font-comic font-bold text-green-800 mb-6 flex items-center gap-2">
            <Brain size={32} className="text-green-600" /> Learning Games
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleLearningGames.length === 0 && (
              <div className="col-span-full text-center text-green-700/70 font-nunito py-8 bg-white/30 rounded-2xl">
                No learning games available.
              </div>
            )}
            {visibleLearningGames.map((game, index) => {
              const Icon = game.icon;
              return (
                <motion.button
                  key={game.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, type: 'spring', bounce: 0.4 }}
                  whileHover={!isLocked ? { scale: 1.05 } : {}}
                  whileTap={!isLocked ? { scale: 0.95 } : {}}
                  onClick={() => handleGameClick(game.path)}
                  className={`${game.color} rounded-3xl p-6 flex items-center justify-start text-white shadow-xl border-4 border-white/30 text-left relative overflow-hidden ${isLocked ? 'opacity-70 grayscale' : ''}`}
                >
                  {isLocked && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-20">
                      <Lock size={64} className="text-white drop-shadow-xl" />
                    </div>
                  )}
                  <div className={`bg-white/20 p-4 rounded-full mr-6 ${isLocked ? 'blur-sm' : ''}`}>
                    <Icon size={48} className="drop-shadow-md" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-comic font-bold drop-shadow-md mb-2">
                      {game.title}
                    </h3>
                    <p className="text-lg font-nunito font-bold text-white/90">
                      {game.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Fun Games Section */}
        <div className="w-full max-w-4xl pb-12">
          <h2 className="text-3xl font-comic font-bold text-orange-600 mb-6 flex items-center gap-2">
            <Gamepad2 size={32} className="text-orange-500" /> Fun Games
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleFunGames.length === 0 && (
              <div className="col-span-full text-center text-orange-700/70 font-nunito py-8 bg-white/30 rounded-2xl">
                No fun games available.
              </div>
            )}
            {visibleFunGames.map((game, index) => {
              const Icon = game.icon;
              return (
                <motion.button
                  key={game.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, type: 'spring', bounce: 0.4 }}
                  whileHover={!isLocked ? { scale: 1.05 } : {}}
                  whileTap={!isLocked ? { scale: 0.95 } : {}}
                  onClick={() => handleGameClick(game.path)}
                  className={`${game.color} rounded-3xl p-6 flex items-center justify-start text-white shadow-xl border-4 border-white/30 text-left relative overflow-hidden ${isLocked ? 'opacity-70 grayscale' : ''}`}
                >
                  {isLocked && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-20 pointer-events-none">
                      <Lock size={64} className="text-white drop-shadow-xl" />
                    </div>
                  )}
                  <div className={`bg-white/20 p-4 rounded-full mr-6 ${isLocked ? 'blur-sm' : ''}`}>
                    <Icon size={48} className="drop-shadow-md" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-comic font-bold drop-shadow-md mb-2">
                      {game.title}
                    </h3>
                    <p className="text-lg font-nunito font-bold text-white/90">
                      {game.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* First Time Modal Popup */}
      {showFirstTimeNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 text-center"
          >
            <h2 className="text-3xl font-comic font-bold text-blue-600 mb-4">Welcome!</h2>
            <p className="text-gray-600 mb-6 text-lg font-nunito">
              You get 5 minutes of free play each day. To unlock unlimited access and all premium features, please purchase the full version!
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate('/purchase')}
                className="w-full py-3 px-6 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-lg font-bold rounded-full shadow-md hover:shadow-lg transition-all"
              >
                View Premium
              </button>
              <button
                onClick={handleAcknowledgeNotice}
                className="w-full py-3 px-6 bg-gray-100 text-gray-700 text-lg font-bold rounded-full hover:bg-gray-200 transition-colors"
              >
                Play Free Now
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
