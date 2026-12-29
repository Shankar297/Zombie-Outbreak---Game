import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { ArrowLeft, Sparkles, Gamepad2, Dog, Video, Palette, Paintbrush, Loader2, CheckCircle2 } from 'lucide-react';
import { playTap, playSuccess, playError } from '../utils/audio';
import { motion } from 'framer-motion';

const features = [
  { icon: Gamepad2, text: 'Unlimited access to all games' },
  { icon: Dog, text: 'All adorable pets unlocked' },
  { icon: Video, text: 'Unlimited Pet Cinema videos' },
  { icon: Palette, text: 'Full Color Mixer access' },
  { icon: Paintbrush, text: 'All 100+ Coloring Pages unlocked' },
];

export const PurchaseScreen = () => {
  const navigate = useNavigate();
  const { availableProducts, purchase, isPremium } = useSubscriptionStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isPremium) {
      // If already premium, maybe they just bought it.
    }
  }, [isPremium]);

  const handlePurchase = async (productId: string) => {
    playTap();
    setLoading(true);
    setError(null);
    try {
      const success = await purchase(productId);
      if (success) {
        playSuccess();
        setTimeout(() => navigate('/'), 2000);
      } else {
        playError();
        setError('Purchase was cancelled or failed.');
      }
    } catch (err) {
      playError();
      setError('An error occurred during purchase.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white p-6">
      <button 
        onClick={() => { playTap(); navigate(-1); }}
        className="absolute top-6 left-6 p-3 bg-white/20 hover:bg-white/30 rounded-full backdrop-blur-md transition-colors z-10"
      >
        <ArrowLeft className="w-8 h-8 text-white" />
      </button>

      <div className="max-w-4xl mx-auto pt-16 flex flex-col items-center">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-yellow-400 p-4 rounded-full mb-6 shadow-xl shadow-yellow-500/20"
        >
          <Sparkles className="w-16 h-16 text-yellow-100" />
        </motion.div>

        <h1 className="text-4xl md:text-6xl font-black text-center mb-4 tracking-tight" style={{ fontFamily: 'Nunito, sans-serif' }}>
          Unlock Everything!
        </h1>
        <p className="text-xl md:text-2xl text-purple-100 mb-12 text-center max-w-2xl font-medium">
          Get the ultimate Kids Art Studio experience with a one-time purchase.
        </p>

        <div className="grid md:grid-cols-2 gap-8 w-full max-w-5xl">
          {/* Features List */}
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 text-yellow-300">Premium Features</h2>
            <ul className="space-y-6">
              {features.map((feature, idx) => (
                <motion.li 
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-center gap-4 text-lg"
                >
                  <div className="bg-white/20 p-2 rounded-xl">
                    <feature.icon className="w-6 h-6 text-yellow-300" />
                  </div>
                  <span className="font-semibold">{feature.text}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Pricing Options */}
          <div className="flex flex-col gap-4 justify-center">
            {isPremium ? (
              <div className="bg-white rounded-3xl p-8 text-center shadow-2xl text-gray-800">
                <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-4" />
                <h2 className="text-3xl font-black mb-2 text-green-600">You're Premium!</h2>
                <p className="text-gray-500 text-lg">Thank you for supporting Kids Art Studio. All features are unlocked.</p>
                <button
                  onClick={() => navigate('/')}
                  className="mt-8 w-full py-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-2xl transition-colors"
                >
                  Go to Home
                </button>
              </div>
            ) : availableProducts.length > 0 ? (
              availableProducts.map(product => (
                <div key={product.id} className="bg-white rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-bl-xl">
                    BEST VALUE
                  </div>
                  <h3 className="text-2xl font-black text-gray-800 mb-2">{product.title}</h3>
                  <p className="text-gray-500 mb-6">{product.description}</p>
                  <div className="text-5xl font-black text-purple-600 mb-8">
                    {product.price}
                  </div>
                  <button
                    onClick={() => handlePurchase(product.id)}
                    disabled={loading}
                    className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xl font-bold rounded-2xl shadow-lg transform transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Get Premium Now'}
                  </button>
                </div>
              ))
            ) : (
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 text-center flex flex-col items-center justify-center h-full shadow-2xl">
                <Loader2 className="w-12 h-12 animate-spin text-white mb-4" />
                <p className="text-xl font-medium">Loading store...</p>
                {error && <p className="text-red-300 mt-4 text-sm bg-red-900/50 p-3 rounded-xl">{error}</p>}
              </div>
            )}
            
            {error && !isPremium && availableProducts.length > 0 && (
              <p className="text-red-200 text-center mt-2 font-medium bg-red-900/50 py-2 px-4 rounded-xl">{error}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
