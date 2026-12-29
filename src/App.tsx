import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { initAudioOnMobile } from './utils/audio';
import { useUsageLockStore } from './store/useUsageLockStore';

// Lazy loaded screens
const Splash = lazy(() => import('./screens/Splash'));
const Home = lazy(() => import('./screens/Home'));
const ColoringBook = lazy(() => import('./screens/ColoringBook'));
const ColoringScreen = lazy(() => import('./screens/ColoringScreen'));
const FreeDrawing = lazy(() => import('./screens/FreeDrawing'));
const Gallery = lazy(() => import('./screens/Gallery'));
const Settings = lazy(() => import('./screens/Settings'));
const Stickers = lazy(() => import('./screens/Stickers'));
const LearnABC = lazy(() => import('./screens/LearnABC'));
const LearnNumbers = lazy(() => import('./screens/LearnNumbers'));
const LearnColors = lazy(() => import('./screens/LearnColors'));
const ColorMixer = lazy(() => import('./screens/ColorMixer'));
const GuidedDrawingBook = lazy(() => import('./screens/GuidedDrawingBook'));
const GuidedDrawingScreen = lazy(() => import('./screens/GuidedDrawingScreen'));
const GamesHub = lazy(() => import('./screens/GamesHub'));
const BubblePop = lazy(() => import('./screens/BubblePop'));
const AlphabetTrace = lazy(() => import('./screens/AlphabetTrace'));
const NumberTrace = lazy(() => import('./screens/NumberTrace'));
const KidsPiano = lazy(() => import('./screens/KidsPiano'));
const KidsXylophone = lazy(() => import('./screens/KidsXylophone'));
const KidsMaze = lazy(() => import('./screens/KidsMaze'));
const KidsRunner = lazy(() => import('./screens/KidsRunner'));
const KidsCandyMatch = lazy(() => import('./screens/KidsCandyMatch'));
const ColorHunt = lazy(() => import('./screens/ColorHunt'));
const MemoryGame = lazy(() => import('./screens/MemoryGame'));
const DotConnectorGame = lazy(() => import('./screens/DotConnector'));
const ZombieOutbreakGame = lazy(() => import('./screens/ZombieOutbreak'));
const MagicMasksHome = lazy(() => import('./screens/MagicMasksHome'));
const MagicMasksCamera = lazy(() => import('./screens/MagicMasksCamera'));
const MyPetSetup = lazy(() => import('./screens/MyPetSetup'));
const MyPetRoom = lazy(() => import('./screens/MyPetRoom'));
const PetCinema = lazy(() => import('./screens/PetCinema'));
const PurchaseScreen = lazy(() => import('./screens/PurchaseScreen').then(module => ({ default: module.PurchaseScreen })));
const BowMasterGame = lazy(() => import('./games/bow-master').then(module => ({ default: module.BowMasterGame })));
const ArcheryMaster3DGame = lazy(() => import('./games/archery-master-3d').then(module => ({ default: module.ArcheryMasterGame })));
const TargetArcheryGame = lazy(() => import('./games/target-archery').then(module => ({ default: module.TargetArcheryGame })));
const SlingshotGame = lazy(() => import('./games/jungle-slingshot').then(module => ({ default: module.SlingshotGame })));
const CarromGame = lazy(() => import('./games/carrom').then(module => ({ default: module.CarromGame })));
const LudoGame = lazy(() => import('./games/ludo').then(module => ({ default: module.LudoGame })));

const LoadingFallback = () => (
  <div className="w-screen h-screen flex items-center justify-center bg-background text-primary text-2xl font-comic font-bold animate-pulse">
    Loading...
  </div>
);

import { FloatingVideo } from './components/FloatingVideo';
import { ErrorBoundary } from './ErrorBoundary';
import { GameTimer } from './components/GameTimer';
import { useSubscriptionStore } from './store/useSubscriptionStore';

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    initAudioOnMobile();
    useUsageLockStore.getState().loadState().then(() => {
      useUsageLockStore.getState().checkDailyReset();
    });
    useSubscriptionStore.getState().initialize();
  }, []);
  useEffect(() => {
    const backButtonListener = CapacitorApp.addListener('backButton', () => {
      if (location.pathname === '/' || location.pathname === '/home') {
        CapacitorApp.exitApp();
      } else {
        navigate(-1);
      }
    });

    return () => {
      backButtonListener.then(listener => listener.remove());
    };
  }, [location, navigate]);


  return (
    <div className="w-screen h-screen overflow-hidden bg-background">
      <FloatingVideo />
      <GameTimer />
      <ErrorBoundary>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
          <Route path="/" element={<ZombieOutbreakGame />} />
          <Route path="/splash" element={<Splash />} />
          <Route path="/home" element={<ZombieOutbreakGame />} />
          <Route path="/hub" element={<Home />} />
          <Route path="/coloring-book" element={<ColoringBook />} />
          <Route path="/coloring/:id" element={<ColoringScreen />} />
          <Route path="/draw" element={<FreeDrawing />} />
          {/* Magic Masks feature */}
          <Route path="/magic-masks" element={<MagicMasksHome />} />
          <Route path="/magic-masks/camera" element={<MagicMasksCamera />} />
          
          {/* My Pet feature */}
          <Route path="/my-pet" element={<MyPetRoom />} />
          <Route path="/my-pet/setup" element={<MyPetSetup />} />
          <Route path="/pet-cinema" element={<PetCinema />} />
          
          {/* Gallery */}
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/stickers" element={<Stickers />} />
          <Route path="/learn-abc" element={<LearnABC />} />
          <Route path="/learn-numbers" element={<LearnNumbers />} />
          <Route path="/learn" element={<LearnColors />} />
          <Route path="/mix" element={<ColorMixer />} />
          <Route path="/games" element={<GamesHub />} />
          <Route path="/games/bubble-pop" element={<BubblePop />} />
          <Route path="/games/alphabet-trace" element={<AlphabetTrace />} />
          <Route path="/games/number-trace" element={<NumberTrace />} />
          <Route path="/games/piano" element={<KidsPiano />} />
          <Route path="/games/xylophone" element={<KidsXylophone />} />
          <Route path="/games/maze" element={<KidsMaze />} />
          <Route path="/games/runner" element={<KidsRunner />} />
          <Route path="/games/match3" element={<KidsCandyMatch />} />
          <Route path="/games/color-hunt" element={<ColorHunt />} />
          <Route path="/games/bow-master" element={<BowMasterGame />} />
          <Route path="/games/archery-master-3d" element={<ArcheryMaster3DGame />} />
          <Route path="/games/target-archery" element={<TargetArcheryGame />} />
          <Route path="/games/slingshot" element={<SlingshotGame />} />
          <Route path="/games/carrom" element={<CarromGame />} />
          <Route path="/games/ludo" element={<LudoGame />} />
          <Route path="/games/memory" element={<MemoryGame />} />
          <Route path="/games/dot-connector" element={<DotConnectorGame />} />
          <Route path="/games/zombie-outbreak" element={<ZombieOutbreakGame />} />
          <Route path="/guided-book" element={<GuidedDrawingBook />} />
          <Route path="/guided-drawing/:id" element={<GuidedDrawingScreen />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/purchase" element={<PurchaseScreen />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

export default App;
