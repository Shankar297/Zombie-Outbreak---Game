import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, ChevronRight, Apple, Shirt, Target, Lock } from 'lucide-react';
import { usePetProgress, type PetConfig } from '../store/usePetProgress';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import { playSuccess, playError, playTap } from '../utils/audio';

const FOOD_OPTIONS = ['🍎', '🍔', '🍕', '🌮', '🍣', '🍖', '🦴', '🍉', '🥕', '🐟'];
const TOY_OPTIONS = ['⚽', '🧶', '🎾', '🪀', '🧸', '🪁', '🎮', '🔔'];
const CLOTHES_OPTIONS = ['none', '🎩', '👑', '🎀', '🧢', '🕶️', '👓', '🧣'];

const PET_OPTIONS = [
  { emoji: '🐱', label: 'Cat' },
  { emoji: '🐶', label: 'Dog' },
  { emoji: '🐰', label: 'Rabbit' },
  { emoji: '🐹', label: 'Hamster' },
  { emoji: '🦊', label: 'Fox' },
  { emoji: '🐼', label: 'Panda' },
  { emoji: '🐯', label: 'Tiger' },
  { emoji: '🐸', label: 'Frog' },
  { emoji: '🐷', label: 'Pig' },
  { emoji: '🐵', label: 'Monkey' },
  { emoji: '🐻', label: 'Bear' }
];

const SUGGESTED_NAMES = ['Buddy', 'Max', 'Luna', 'Bella', 'Charlie', 'Milo'];

export default function MyPetSetup() {
  const navigate = useNavigate();
  const { completeSetup } = usePetProgress();
  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  const [step, setStep] = useState(1);
  const [selectedPet, setSelectedPet] = useState<string>('🐱');
  const [petName, setPetName] = useState<string>('');
  const [selectedFood, setSelectedFood] = useState<string[]>([]);
  const [selectedToys, setSelectedToys] = useState<string[]>([]);
  const [selectedClothes, setSelectedClothes] = useState<string>('none');

  const handleNext = () => {
    playTap();
    if (step === 2 && !petName.trim()) {
      alert("Please give your pet a name!");
      return;
    }
    
    if (step < 5) {
      setStep(step + 1);
    } else {
      // Finish
      const config: PetConfig = {
        type: selectedPet,
        name: petName.trim() || 'Buddy',
        food: selectedFood,
        toys: selectedToys,
        clothes: selectedClothes
      };
      completeSetup(config);
      playSuccess();
      navigate('/my-pet', { replace: true });
    }
  };

  const toggleSelection = (item: string, list: string[], setList: (l: string[]) => void, max: number = 3) => {
    playTap();
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else if (list.length < max) {
      setList([...list, item]);
    }
  };

  return (
    <div className="w-full h-full flex flex-col p-6 bg-slate-50 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 z-10 relative">
        <button 
          onClick={() => navigate('/')}
          className="p-3 bg-white rounded-full shadow-sm text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft size={28} />
        </button>
        <h1 className="text-3xl font-comic font-bold text-slate-800">My Pet Setup</h1>
        <div className="w-12" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative z-10 max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex flex-col items-center w-full">
              <h2 className="text-3xl md:text-4xl font-comic font-bold text-slate-800 mb-6 text-center">Adopt a Pet!</h2>
              
              <div className="flex flex-wrap justify-center gap-4 max-h-[50vh] overflow-y-auto no-scrollbar pb-4">
                {PET_OPTIONS.map(pet => {
                  let isLocked = pet.label !== 'Cat' && pet.label !== 'Dog';
                  if (isPremium) isLocked = false;
                  return (
                    <div key={pet.emoji} className="relative">
                      <button 
                        onClick={() => { 
                          if (isLocked) {
                            playError();
                            setShowUnlockModal(true);
                            return;
                          }
                          playTap(); 
                          setSelectedPet(pet.emoji); 
                        }}
                        className={`w-32 h-32 rounded-3xl flex flex-col items-center justify-center transition-all ${
                          selectedPet === pet.emoji 
                            ? 'bg-rose-100 border-4 border-rose-500 scale-105 shadow-lg' 
                            : 'bg-white shadow-md border-4 border-transparent hover:scale-105'
                        } ${isLocked ? 'opacity-50 grayscale' : ''}`}
                      >
                        <span className="text-6xl mb-2">{pet.emoji}</span>
                        <span className="font-nunito font-bold text-slate-600">{pet.label}</span>
                      </button>
                      {isLocked && (
                        <div className="absolute inset-0 bg-black/10 rounded-3xl flex items-center justify-center pointer-events-none">
                          <div className="bg-slate-800/80 p-2 rounded-full">
                            <Lock size={32} className="text-white drop-shadow-md" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex flex-col items-center w-full">
              <h2 className="text-3xl md:text-4xl font-comic font-bold text-slate-800 mb-6 text-center">Name your {PET_OPTIONS.find(p => p.emoji === selectedPet)?.label || 'pet'}!</h2>
              <div className="text-8xl mb-8">{selectedPet}</div>
              
              <input 
                type="text" 
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="Type a name..."
                className="w-full max-w-md px-6 py-4 text-2xl font-nunito font-bold text-center border-4 border-slate-200 rounded-2xl focus:border-rose-400 focus:outline-none mb-8"
                maxLength={15}
              />

              <p className="text-slate-500 mb-4 font-nunito font-bold">Or pick a suggested name:</p>
              <div className="flex flex-wrap justify-center gap-3 max-w-lg">
                {SUGGESTED_NAMES.map(name => (
                  <button 
                    key={name}
                    onClick={() => { playTap(); setPetName(name); }}
                    className={`px-6 py-3 rounded-full font-bold font-nunito text-lg transition-all ${petName === name ? 'bg-rose-500 text-white shadow-md' : 'bg-white text-slate-600 border-2 border-slate-200 hover:bg-slate-50'}`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex flex-col items-center w-full">
              <Apple size={48} className="text-green-500 mb-4" />
              <h2 className="text-3xl md:text-4xl font-comic font-bold text-slate-800 mb-2 text-center">Pick up to 3 foods for {petName}!</h2>
              <p className="text-slate-500 mb-8 font-nunito text-center">Selected: {selectedFood.length}/3</p>
              
              <div className="flex flex-wrap justify-center gap-4">
                {FOOD_OPTIONS.map(food => (
                  <button 
                    key={food}
                    onClick={() => toggleSelection(food, selectedFood, setSelectedFood, 3)}
                    className={`text-5xl w-24 h-24 rounded-3xl transition-all ${selectedFood.includes(food) ? 'bg-green-100 border-4 border-green-500 scale-110 shadow-lg' : 'bg-white shadow-md border-4 border-transparent hover:scale-105'}`}
                  >
                    {food}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex flex-col items-center w-full">
              <Target size={48} className="text-blue-500 mb-4" />
              <h2 className="text-3xl md:text-4xl font-comic font-bold text-slate-800 mb-2 text-center">Pick up to 3 toys for {petName}!</h2>
              <p className="text-slate-500 mb-8 font-nunito text-center">Selected: {selectedToys.length}/3</p>
              
              <div className="flex flex-wrap justify-center gap-4">
                {TOY_OPTIONS.map(toy => (
                  <button 
                    key={toy}
                    onClick={() => toggleSelection(toy, selectedToys, setSelectedToys, 3)}
                    className={`text-5xl w-24 h-24 rounded-3xl transition-all ${selectedToys.includes(toy) ? 'bg-blue-100 border-4 border-blue-500 scale-110 shadow-lg' : 'bg-white shadow-md border-4 border-transparent hover:scale-105'}`}
                  >
                    {toy}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div key="step5" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex flex-col items-center w-full">
              <Shirt size={48} className="text-purple-500 mb-4" />
              <h2 className="text-3xl md:text-4xl font-comic font-bold text-slate-800 mb-8 text-center">Give some style to {petName}!</h2>
              
              <div className="flex flex-wrap justify-center gap-4">
                {CLOTHES_OPTIONS.map(item => (
                  <button 
                    key={item}
                    onClick={() => { playTap(); setSelectedClothes(item); }}
                    className={`text-5xl w-24 h-24 rounded-3xl flex items-center justify-center transition-all ${selectedClothes === item ? 'bg-purple-100 border-4 border-purple-500 scale-110 shadow-lg' : 'bg-white shadow-md border-4 border-transparent hover:scale-105'}`}
                  >
                    {item === 'none' ? <span className="text-base font-bold font-nunito text-slate-400">None</span> : item}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Controls */}
      <div className="p-6 flex justify-center z-10 relative">
        <button 
          onClick={handleNext}
          className="bg-emerald-500 text-white px-8 py-4 rounded-full font-bold font-nunito text-2xl shadow-xl flex items-center gap-2 hover:bg-emerald-400 active:scale-95 transition-all"
        >
          {step === 5 ? (
            <>Finish <Check size={28} /></>
          ) : (
            <>Next <ChevronRight size={28} /></>
          )}
        </button>
      </div>
      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}
