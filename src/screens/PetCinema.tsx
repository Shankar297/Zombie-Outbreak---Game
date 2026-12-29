import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, MessageCircle, Share2, Music } from 'lucide-react';
import { motion } from 'framer-motion';
import { CinemaVideoPlayer } from '../components/CinemaVideoPlayer';
import videosData from '../data/cinemaVideos.json';
import { useUsageLockStore } from '../store/useUsageLockStore';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import { Lock } from 'lucide-react';

export default function PetCinema() {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [videosList, setVideosList] = useState<string[]>(() => [...videosData].sort(() => Math.random() - 0.5));

  useEffect(() => {
    if (videosList.length > 0 && activeIndex >= videosList.length - 2) {
      setVideosList(prev => [...prev, ...[...videosData].sort(() => Math.random() - 0.5)]);
    }
  }, [activeIndex, videosList.length]);

  const { cinemaVideosWatched, addVideoWatched } = useUsageLockStore();
  const { isPremium } = useSubscriptionStore();

  useEffect(() => {
    if (videosList.length === 0 || (!isPremium && cinemaVideosWatched.length >= 3)) return;
    const timer = setTimeout(() => {
      addVideoWatched(videosList[activeIndex]);
    }, 5000);
    return () => clearTimeout(timer);
  }, [activeIndex, videosList, cinemaVideosWatched.length, addVideoWatched, isPremium]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, clientHeight } = containerRef.current;
    const index = Math.round(scrollTop / clientHeight);
    if (index !== activeIndex && index >= 0 && index < videosList.length) {
      setActiveIndex(index);
    }
  };

  if (!isPremium && cinemaVideosWatched.length >= 3) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 relative flex flex-col items-center justify-center p-6 text-center z-50">
        <div className="absolute top-[max(env(safe-area-inset-top),1rem)] left-4 z-50">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="p-3 bg-white/20 backdrop-blur-md rounded-full shadow-lg border border-white/30 text-white hover:bg-white/30 transition-colors"
          >
            <ArrowLeft size={28} />
          </motion.button>
        </div>
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border-2 border-white/20 shadow-2xl">
          <h2 className="text-4xl font-comic font-bold text-white mb-4">All Done for Today!</h2>
          <p className="text-xl text-white/90 font-nunito mb-6">You've watched 3 free videos. Unlock premium to watch unlimited videos!</p>
          <div className="flex gap-4 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/home')}
              className="bg-white/20 text-white px-8 py-3 rounded-full font-bold font-nunito text-xl shadow-lg hover:bg-white/30 border border-white/50"
            >
              Go Home
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowUnlockModal(true)}
              className="bg-pink-500 text-white px-8 py-3 rounded-full font-bold font-nunito text-xl shadow-lg hover:bg-pink-400 flex items-center gap-2"
            >
              <Lock size={24} /> Unlock All
            </motion.button>
          </div>
        </div>
        <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Decorative background elements to shine through transparent canvas */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-10 left-10 w-64 h-64 bg-pink-500 rounded-full mix-blend-screen filter blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 right-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-screen filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Back Button */}
      <div className="absolute top-[max(env(safe-area-inset-top),1rem)] left-4 z-50">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate(-1)}
          className="p-3 bg-white/20 backdrop-blur-md rounded-full shadow-lg border border-white/30 text-white hover:bg-white/30 transition-colors"
        >
          <ArrowLeft size={28} />
        </motion.button>
      </div>

      {/* Videos Container */}
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar relative z-10"
      >
        {videosList.map((videoName, index) => (
          <div 
            key={index} 
            className="w-full h-full snap-start snap-always relative flex items-center justify-center bg-transparent"
          >
            {/* Render video player if it's close to active index to save memory */}
            {Math.abs(activeIndex - index) <= 1 ? (
              <CinemaVideoPlayer 
                src={`/cinema_videos/${videoName}`} 
                isActive={activeIndex === index} 
              />
            ) : null}

            {/* Instagram/TikTok Style UI Overlay */}
            <div className="absolute right-4 bottom-20 flex flex-col items-center gap-6 z-20">
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="flex flex-col items-center gap-1 text-white drop-shadow-lg">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-full border border-white/20">
                  <Heart size={28} className={activeIndex === index ? "text-pink-500 fill-pink-500" : "text-white"} />
                </div>
                <span className="text-xs font-bold">{Math.floor(Math.random() * 900) + 100}</span>
              </motion.button>
              
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="flex flex-col items-center gap-1 text-white drop-shadow-lg">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-full border border-white/20">
                  <MessageCircle size={28} />
                </div>
                <span className="text-xs font-bold">{Math.floor(Math.random() * 50) + 10}</span>
              </motion.button>
              
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="flex flex-col items-center gap-1 text-white drop-shadow-lg">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-full border border-white/20">
                  <Share2 size={28} />
                </div>
                <span className="text-xs font-bold">Share</span>
              </motion.button>

              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="mt-4 p-2 bg-slate-800 rounded-full border-2 border-slate-600"
              >
                <Music size={20} className="text-white" />
              </motion.div>
            </div>

            {/* Bottom info overlay */}
            <div className="absolute left-4 bottom-8 z-20 text-white drop-shadow-lg w-3/4">
              <h3 className="font-bold text-lg">@KidsArtStudio</h3>
              <p className="text-sm opacity-90 line-clamp-2">Having fun with pets! 🐼🐱 #petcinema #fun</p>
              <div className="flex items-center gap-2 mt-2 text-sm">
                <Music size={14} />
                <span className="opacity-80">Original Sound - Kids Art Studio</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
