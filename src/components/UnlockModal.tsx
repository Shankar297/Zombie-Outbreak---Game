import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Lock, Sparkles, X } from 'lucide-react';

interface UnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UnlockModal: React.FC<UnlockModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const handleUnlock = () => {
    onClose();
    navigate('/purchase');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-sm overflow-hidden bg-white rounded-3xl shadow-2xl"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 text-gray-500 bg-white/50 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Header/Hero area */}
            <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-8 flex flex-col items-center justify-center text-white">
              <div className="relative mb-4">
                <div className="absolute inset-0 bg-white/20 animate-ping rounded-full blur-xl" />
                <Lock className="w-16 h-16 relative z-10" />
                <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-yellow-200 animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold text-center">Premium Content</h2>
            </div>

            {/* Content area */}
            <div className="p-6 text-center">
              <p className="text-gray-600 mb-6 text-lg">
                Unlock unlimited access to all games, pets, coloring pages, and premium features!
              </p>

              <button
                onClick={handleUnlock}
                className="w-full py-4 px-6 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xl font-bold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-6 h-6" />
                Unlock Now
              </button>
              
              <button
                onClick={onClose}
                className="mt-4 text-gray-400 font-medium hover:text-gray-600 transition-colors"
              >
                Maybe Later
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
