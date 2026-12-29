import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Music, Volume2, VolumeX, Trash2, Check, X, Shield, Settings as SettingsIcon, Gamepad2 } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { getAllDrawings, deleteDrawing } from '../utils/storage';
import { MENU_ITEMS } from './Home';
import { LEARNING_GAMES, FUN_GAMES } from './GamesHub';

export default function Settings() {
  const navigate = useNavigate();
  const { soundEnabled, musicEnabled, toggleSound, toggleMusic, parentPin, setParentPin, disabledFeatures, toggleFeature } = useSettingsStore();
  
  const [pinEntered, setPinEntered] = useState(false);
  const [pinInput, setPinInput] = useState('');
  
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [newPin, setNewPin] = useState('');
  
  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === parentPin) {
      setPinEntered(true);
      setPinInput('');
    } else {
      alert('Incorrect PIN');
      setPinInput('');
    }
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length === 4) {
      setParentPin(newPin);
      setIsChangingPin(false);
      setNewPin('');
      alert('PIN changed successfully!');
    } else {
      alert('PIN must be 4 digits');
    }
  };

  const handleClearGallery = async () => {
    if (window.confirm('Are you REALLY sure you want to delete ALL drawings?')) {
      const drawings = await getAllDrawings();
      for (const d of drawings) {
        await deleteDrawing(d.id);
      }
      alert('Gallery cleared.');
    }
  };

  if (!pinEntered) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 p-6">
        <button onClick={() => navigate('/home')} className="absolute top-6 left-6 p-3 bg-white rounded-full shadow-md text-slate-700 active:scale-95">
          <ArrowLeft size={28} />
        </button>
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full text-center">
          <h2 className="text-3xl font-comic font-bold text-slate-800 mb-2">Parents Only</h2>
          <p className="text-slate-500 mb-6 font-nunito">Enter your 4-digit PIN to access settings (Default: 1234)</p>
          <form onSubmit={handlePinSubmit} className="flex flex-col gap-4">
            <input 
              type="password" 
              maxLength={4} 
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="text-center text-4xl tracking-widest font-bold border-2 border-slate-200 rounded-2xl p-4 focus:border-primary focus:outline-none"
              autoFocus
            />
            <button type="submit" className="bg-primary text-white font-bold font-nunito text-xl py-4 rounded-2xl active:scale-95 transition-transform">
              Unlock
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-slate-50">
      <div className="p-4 flex items-center bg-white shadow-md z-10">
        <button onClick={() => navigate('/home')} className="p-3 bg-slate-100 rounded-full text-slate-700 hover:bg-slate-200 active:scale-95 transition-transform">
          <ArrowLeft size={32} />
        </button>
        <h1 className="text-3xl font-comic font-bold ml-4 flex-1 text-center pr-14 text-slate-800">
          Settings
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-2xl mx-auto w-full flex flex-col gap-6">
        
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-4 rounded-2xl ${soundEnabled ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
              {soundEnabled ? <Volume2 size={32} /> : <VolumeX size={32} />}
            </div>
            <div>
              <h3 className="text-2xl font-bold font-nunito text-slate-800">Sound Effects</h3>
              <p className="text-slate-500 font-nunito">UI feedback and sparkles</p>
            </div>
          </div>
          <button 
            onClick={toggleSound}
            className={`w-20 h-10 rounded-full p-1 transition-colors ${soundEnabled ? 'bg-green-400' : 'bg-slate-300'}`}
          >
            <div className={`w-8 h-8 bg-white rounded-full shadow-md transform transition-transform ${soundEnabled ? 'translate-x-10' : 'translate-x-0'}`} />
          </button>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-4 rounded-2xl ${musicEnabled ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-400'}`}>
              <Music size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-bold font-nunito text-slate-800">Background Music</h3>
              <p className="text-slate-500 font-nunito">Relaxing background tunes</p>
            </div>
          </div>
          <button 
            onClick={toggleMusic}
            className={`w-20 h-10 rounded-full p-1 transition-colors ${musicEnabled ? 'bg-purple-400' : 'bg-slate-300'}`}
          >
            <div className={`w-8 h-8 bg-white rounded-full shadow-md transform transition-transform ${musicEnabled ? 'translate-x-10' : 'translate-x-0'}`} />
          </button>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-blue-100 text-blue-600">
              <Shield size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-bold font-nunito text-slate-800">Change PIN</h3>
              <p className="text-slate-500 font-nunito">Update your parental access PIN</p>
            </div>
          </div>
          {isChangingPin ? (
            <form onSubmit={handleChangePin} className="flex items-center gap-2">
              <input 
                type="password"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                className="w-20 text-center text-xl tracking-widest font-bold border-2 border-slate-200 rounded-xl p-2 focus:border-primary focus:outline-none"
                placeholder="0000"
                autoFocus
              />
              <button type="submit" className="p-3 bg-green-500 text-white rounded-xl shadow-md">
                <Check size={20} />
              </button>
              <button type="button" onClick={() => setIsChangingPin(false)} className="p-3 bg-red-500 text-white rounded-xl shadow-md">
                <X size={20} />
              </button>
            </form>
          ) : (
            <button onClick={() => setIsChangingPin(true)} className="px-6 py-3 bg-blue-500 text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform">
              Change PIN
            </button>
          )}
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col gap-4">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-4 rounded-2xl bg-indigo-100 text-indigo-600">
              <SettingsIcon size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-bold font-nunito text-slate-800">Manage App Features</h3>
              <p className="text-slate-500 font-nunito">Enable or disable main features for kids</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MENU_ITEMS.filter(item => item.id !== 'settings').map((item) => {
              const isEnabled = !disabledFeatures.includes(item.id);
              return (
                <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="font-bold font-nunito text-slate-700">{item.title}</span>
                  <button 
                    onClick={() => toggleFeature(item.id)}
                    className={`w-14 h-8 rounded-full p-1 transition-colors ${isEnabled ? 'bg-green-400' : 'bg-slate-300'}`}
                  >
                    <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col gap-4">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-4 rounded-2xl bg-orange-100 text-orange-600">
              <Gamepad2 size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-bold font-nunito text-slate-800">Manage Mini Games</h3>
              <p className="text-slate-500 font-nunito">Enable or disable specific mini games</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...LEARNING_GAMES, ...FUN_GAMES].map((game) => {
              const isEnabled = !disabledFeatures.includes(game.id);
              return (
                <div key={game.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="font-bold font-nunito text-slate-700">{game.title}</span>
                  <button 
                    onClick={() => toggleFeature(game.id)}
                    className={`w-14 h-8 rounded-full p-1 transition-colors ${isEnabled ? 'bg-green-400' : 'bg-slate-300'}`}
                  >
                    <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-red-50 rounded-3xl p-6 shadow-sm border border-red-100 flex items-center justify-between mt-auto">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-red-100 text-red-600">
              <Trash2 size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-bold font-nunito text-red-800">Clear Gallery</h3>
              <p className="text-red-500 font-nunito">Delete all saved drawings permanently</p>
            </div>
          </div>
          <button onClick={handleClearGallery} className="px-6 py-3 bg-red-500 text-white font-bold rounded-xl shadow-md active:scale-95 transition-transform">
            Delete All
          </button>
        </div>

      </div>
    </div>
  );
}

