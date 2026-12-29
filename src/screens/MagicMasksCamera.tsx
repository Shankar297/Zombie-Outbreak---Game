import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, AlertCircle, Lock } from 'lucide-react';
import { Stage, Layer, Text, Group, Circle } from 'react-konva';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { saveDrawing } from '../utils/storage';
import { playSuccess, playError, playTap } from '../utils/audio';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';

// Face landmark indices based on MediaPipe FaceMesh
const POINTS = {
  NOSE_TIP: 1,
  FOREHEAD: 10,
  LEFT_EYE: 159,
  RIGHT_EYE: 386,
  LEFT_CHEEK: 234,
  RIGHT_CHEEK: 454,
  CHIN: 152,
};

type EffectProps = {
  landmarks: any;
  faceWidth: number;
  faceAngle: number;
};

// --- Effects Definitions --- //
const EFFECTS = {
  animals: [
    { id: 'bear', name: 'Bear', icon: '🐻', render: (props: EffectProps) => <BearEffect {...props} /> },
    { id: 'cat', name: 'Cat', icon: '🐱', render: (props: EffectProps) => <CatEffect {...props} /> },
    { id: 'bunny', name: 'Bunny', icon: '🐰', render: (props: EffectProps) => <BunnyEffect {...props} /> },
    { id: 'dog', name: 'Dog', icon: '🐶', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐶" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'fox', name: 'Fox', icon: '🦊', render: (props: EffectProps) => <EmojiMask {...props} emoji="🦊" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'panda', name: 'Panda', icon: '🐼', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐼" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'koala', name: 'Koala', icon: '🐨', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐨" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'tiger', name: 'Tiger', icon: '🐯', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐯" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'lion', name: 'Lion', icon: '🦁', render: (props: EffectProps) => <EmojiMask {...props} emoji="🦁" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'cow', name: 'Cow', icon: '🐮', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐮" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'pig', name: 'Pig', icon: '🐷', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐷" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'frog', name: 'Frog', icon: '🐸', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐸" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'monkey', name: 'Monkey', icon: '🐵', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐵" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'chicken', name: 'Chicken', icon: '🐔', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐔" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'penguin', name: 'Penguin', icon: '🐧', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐧" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'bird', name: 'Bird', icon: '🐦', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐦" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'owl', name: 'Owl', icon: '🦉', render: (props: EffectProps) => <EmojiMask {...props} emoji="🦉" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'wolf', name: 'Wolf', icon: '🐺', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐺" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'boar', name: 'Boar', icon: '🐗', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐗" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'horse', name: 'Horse', icon: '🐴', render: (props: EffectProps) => <EmojiMask {...props} emoji="🐴" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
    { id: 'unicorn', name: 'Unicorn', icon: '🦄', render: (props: EffectProps) => <EmojiMask {...props} emoji="🦄" anchor="FOREHEAD" size={1.2} offsetY={-0.2} /> },
  ],
  glasses: [
    { id: 'cool', name: 'Cool', icon: '🕶️', render: (props: EffectProps) => <EmojiMask {...props} emoji="🕶️" anchor="EYES" size={1.2} offsetY={-0.1} /> },
    { id: 'nerd', name: 'Nerd', icon: '🤓', render: (props: EffectProps) => <EmojiMask {...props} emoji="🤓" anchor="EYES" size={1.2} offsetY={-0.1} hideFace /> },
    { id: 'disguise', name: 'Disguise', icon: '🥸', render: (props: EffectProps) => <EmojiMask {...props} emoji="🥸" anchor="NOSE" size={1.5} offsetY={-0.2} hideFace /> },
    { id: 'goggles', name: 'Goggles', icon: '🥽', render: (props: EffectProps) => <EmojiMask {...props} emoji="🥽" anchor="EYES" size={1.2} offsetY={-0.1} /> },
    { id: 'monocle', name: 'Monocle', icon: '🧐', render: (props: EffectProps) => <EmojiMask {...props} emoji="🧐" anchor="EYES" size={1.2} offsetY={-0.1} hideFace /> },
    { id: 'hearts', name: 'Hearts', icon: '😍', render: (props: EffectProps) => <EmojiMask {...props} emoji="😍" anchor="EYES" size={1.2} offsetY={-0.1} hideFace /> },
    { id: 'stars', name: 'Stars', icon: '🤩', render: (props: EffectProps) => <EmojiMask {...props} emoji="🤩" anchor="EYES" size={1.2} offsetY={-0.1} hideFace /> },
    { id: 'money', name: 'Money', icon: '🤑', render: (props: EffectProps) => <EmojiMask {...props} emoji="🤑" anchor="EYES" size={1.2} offsetY={-0.1} hideFace /> },
    { id: 'mindblown', name: 'Mind Blown', icon: '🤯', render: (props: EffectProps) => <EmojiMask {...props} emoji="🤯" anchor="FOREHEAD" size={1.2} offsetY={0} hideFace /> },
    { id: 'sleep', name: 'Sleep', icon: '😴', render: (props: EffectProps) => <EmojiMask {...props} emoji="😴" anchor="EYES" size={1.2} offsetY={-0.1} hideFace /> },
  ],
  monsters: [
    { id: 'alien', name: 'Alien Eyes', icon: '👽', render: (props: EffectProps) => <AlienEffect {...props} /> },
    { id: 'cyclops', name: 'Cyclops', icon: '👁️', render: (props: EffectProps) => <CyclopsEffect {...props} /> },
    { id: 'ghost', name: 'Ghost', icon: '👻', render: (props: EffectProps) => <EmojiMask {...props} emoji="👻" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'zombie', name: 'Zombie', icon: '🧟', render: (props: EffectProps) => <EmojiMask {...props} emoji="🧟" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'vampire', name: 'Vampire', icon: '🧛', render: (props: EffectProps) => <EmojiMask {...props} emoji="🧛" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'ogre', name: 'Ogre', icon: '👹', render: (props: EffectProps) => <EmojiMask {...props} emoji="👹" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'goblin', name: 'Goblin', icon: '👺', render: (props: EffectProps) => <EmojiMask {...props} emoji="👺" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'skull', name: 'Skull', icon: '💀', render: (props: EffectProps) => <EmojiMask {...props} emoji="💀" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'robot', name: 'Robot', icon: '🤖', render: (props: EffectProps) => <EmojiMask {...props} emoji="🤖" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'clown', name: 'Clown', icon: '🤡', render: (props: EffectProps) => <EmojiMask {...props} emoji="🤡" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
  ],
  vehicles: [
    { id: 'car', name: 'Car', icon: '🚗', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚗" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'taxi', name: 'Taxi', icon: '🚕', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚕" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'police', name: 'Police', icon: '🚓', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚓" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'fire', name: 'Fire', icon: '🚒', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚒" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'ambulance', name: 'Ambulance', icon: '🚑', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚑" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'bus', name: 'Bus', icon: '🚌', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚌" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'tractor', name: 'Tractor', icon: '🚜', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚜" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'bike', name: 'Bike', icon: '🚲', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚲" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'scooter', name: 'Scooter', icon: '🛴', render: (props: EffectProps) => <EmojiMask {...props} emoji="🛴" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'motorcycle', name: 'Motorcycle', icon: '🏍️', render: (props: EffectProps) => <EmojiMask {...props} emoji="🏍️" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'train', name: 'Train', icon: '🚂', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚂" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'rocket', name: 'Rocket', icon: '🚀', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚀" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'ufo', name: 'UFO', icon: '🛸', render: (props: EffectProps) => <EmojiMask {...props} emoji="🛸" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'helicopter', name: 'Helicopter', icon: '🚁', render: (props: EffectProps) => <EmojiMask {...props} emoji="🚁" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
    { id: 'airplane', name: 'Airplane', icon: '✈️', render: (props: EffectProps) => <EmojiMask {...props} emoji="✈️" anchor="FOREHEAD" size={1.5} offsetY={-0.2} /> },
  ]
};

export default function MagicMasksCamera() {
  const navigate = useNavigate();
  const location = useLocation();
  const themeId = (location.state as any)?.themeId || 'animals';
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);
  
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [activeEffect, setActiveEffect] = useState(EFFECTS[themeId as keyof typeof EFFECTS]?.[0]?.id || null);
  const [faces, setFaces] = useState<any[]>([]);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  
  const { isPremium } = useSubscriptionStore();
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const animationRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);

  // Initialize Camera & MediaPipe
  useEffect(() => {
    let stream: MediaStream | null = null;

    async function init() {
      try {
        // 1. Get Camera
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user' } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play().catch(console.error);
          };
        }
        setHasPermission(true);

        // 2. Load MediaPipe FaceLandmarker
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        landmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
            delegate: "GPU"
          },
          outputFaceBlendshapes: false,
          runningMode: "VIDEO",
          numFaces: 2
        });
        setIsModelLoaded(true);
      } catch (err) {
        console.error("Failed to initialize camera or model:", err);
        setHasPermission(false);
      }
    }

    init();

    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (landmarkerRef.current) landmarkerRef.current.close();
    };
  }, []);

  // Update Dimensions
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Tracking Loop
  useEffect(() => {
    if (!isModelLoaded || !videoRef.current) return;

    const predictWebcam = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2 && landmarkerRef.current) {
        if (lastVideoTimeRef.current !== video.currentTime) {
          lastVideoTimeRef.current = video.currentTime;
          const results = landmarkerRef.current.detectForVideo(video, performance.now());
          
          if (results.faceLandmarks) {
            const videoRatio = video.videoWidth / video.videoHeight;
            const containerRatio = dimensions.width / dimensions.height;
            
            let drawWidth = dimensions.width;
            let drawHeight = dimensions.height;
            let offsetX = 0;
            let offsetY = 0;
            
            if (containerRatio > videoRatio) {
              drawWidth = dimensions.width;
              drawHeight = dimensions.width / videoRatio;
              offsetY = (dimensions.height - drawHeight) / 2;
            } else {
              drawHeight = dimensions.height;
              drawWidth = dimensions.height * videoRatio;
              offsetX = (dimensions.width - drawWidth) / 2;
            }

            const mappedFaces = results.faceLandmarks.map(landmarks => {
              return landmarks.map(point => ({
                x: (point.x * drawWidth) + offsetX,
                y: (point.y * drawHeight) + offsetY,
                z: point.z
              }));
            });
            setFaces(mappedFaces);
          } else {
            setFaces([]);
          }
        }
      }
      animationRef.current = requestAnimationFrame(predictWebcam);
    };
    
    // If already loaded, start immediately. Otherwise listen.
    if (videoRef.current.readyState >= 2) {
      predictWebcam();
    } else {
      videoRef.current.addEventListener('loadeddata', predictWebcam);
    }
    
    return () => {
      if (videoRef.current) videoRef.current.removeEventListener('loadeddata', predictWebcam);
    };
  }, [isModelLoaded, dimensions]);

  const handleCapture = () => {
    if (!videoRef.current || !stageRef.current) return;
    
    // Create an offscreen canvas
    const canvas = document.createElement('canvas');
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Draw Video (simulating object-fit: cover)
    const video = videoRef.current;
    const videoRatio = video.videoWidth / video.videoHeight;
    const containerRatio = dimensions.width / dimensions.height;
    let drawWidth = dimensions.width;
    let drawHeight = dimensions.height;
    let offsetX = 0;
    let offsetY = 0;
    
    if (containerRatio > videoRatio) {
      drawHeight = dimensions.width / videoRatio;
      offsetY = (dimensions.height - drawHeight) / 2;
    } else {
      drawWidth = dimensions.height * videoRatio;
      offsetX = (dimensions.width - drawWidth) / 2;
    }
    
    // Flip horizontal to match mirrored video
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
    
    // Reset transform
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // 2. Draw Konva Canvas on top
    const konvaCanvas = stageRef.current.toCanvas();
    ctx.drawImage(konvaCanvas, 0, 0, dimensions.width, dimensions.height);

    // 3. Save
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const newImage = {
      id: crypto.randomUUID(),
      imageData: dataUrl,
      createdAt: Date.now(),
      type: 'magic_mask' as any
    };

    saveDrawing(newImage).then(() => {
      playSuccess();
      // Show simple toast
      const toast = document.createElement('div');
      toast.className = 'fixed top-10 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-full font-bold font-nunito shadow-lg z-50 animate-bounce';
      toast.innerText = 'Saved to Gallery!';
      document.body.appendChild(toast);
      setTimeout(() => document.body.removeChild(toast), 3000);
    }).catch(() => {
      playError();
    });
  };

  const themeEffects = EFFECTS[themeId as keyof typeof EFFECTS] || EFFECTS.animals;

  return (
    <div className="w-full h-full bg-slate-900 flex flex-col relative overflow-hidden">
      
      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-4 z-20 flex justify-between items-start pointer-events-none">
        <button onClick={() => navigate('/magic-masks')} className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white pointer-events-auto hover:bg-white/30 transition-colors">
          <ArrowLeft size={28} />
        </button>
      </div>

      {/* Main Camera Area */}
      <div className="flex-1 relative w-full h-full flex items-center justify-center p-4 pt-20 pb-40">
        <div ref={containerRef} className="relative w-full max-w-[400px] aspect-square rounded-full overflow-hidden bg-black shadow-[0_0_50px_rgba(244,63,94,0.3)] border-4 border-white/20">
        
        {hasPermission === false && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-8 text-center z-10">
            <AlertCircle size={64} className="text-red-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Camera Access Denied</h2>
            <p className="text-slate-300">We need camera access to apply magic masks! Please enable it in your browser settings.</p>
          </div>
        )}
        
        {!isModelLoaded && hasPermission !== false && (
          <div className="absolute inset-0 flex items-center justify-center z-10 bg-slate-900/50 backdrop-blur-sm">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-rose-500"></div>
          </div>
        )}



        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
        />

        {/* Konva overlay */}
        {dimensions.width > 0 && dimensions.height > 0 && (
          <div className="absolute inset-0 pointer-events-none" style={{ transform: 'scaleX(-1)' }}>
            <Stage width={dimensions.width} height={dimensions.height} ref={stageRef}>
              <Layer>
                {faces.map((landmarks, i) => {
                  const leftCheek = landmarks[POINTS.LEFT_CHEEK];
                  const rightCheek = landmarks[POINTS.RIGHT_CHEEK];
                  const faceWidth = Math.abs(leftCheek.x - rightCheek.x);
                  
                  const leftEye = landmarks[POINTS.LEFT_EYE];
                  const rightEye = landmarks[POINTS.RIGHT_EYE];
                  const faceAngle = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) * (180 / Math.PI);

                  const activeEffectData = themeEffects.find(e => e.id === activeEffect);
                  
                  return activeEffectData ? (
                    <Group key={i}>
                      {activeEffectData.render({ landmarks, faceWidth, faceAngle })}
                    </Group>
                  ) : null;
                })}
              </Layer>
            </Stage>
          </div>
        )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent pt-20 pb-8 px-4 flex flex-col items-center z-20">
        
        {/* Effects Carousel */}
        <div className="flex gap-4 mb-8 overflow-x-auto max-w-full pb-4 px-4 snap-x no-scrollbar w-full">
          {themeEffects.map((effect, index) => {
            const isFree = index < 5;
            let isUnlocked = isFree || isPremium;
            const isActive = activeEffect === effect.id;

            return (
              <button
                key={effect.id}
                onClick={async () => {
                  if (isUnlocked) {
                    setActiveEffect(effect.id);
                    playTap();
                  } else {
                    playError();
                    setShowUnlockModal(true);
                  }
                }}
                className={`relative snap-center flex-shrink-0 w-20 h-20 rounded-full flex flex-col items-center justify-center transition-all ${
                  isActive 
                    ? 'bg-rose-500 text-white scale-110 ring-4 ring-white/50' 
                    : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-md'
                }`}
              >
                <span className={`text-3xl ${!isUnlocked ? 'opacity-30' : ''}`}>{effect.icon}</span>
                {!isUnlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full">
                    <Lock size={20} className="text-white drop-shadow-md" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Capture Button */}
        <button
          onClick={handleCapture}
          disabled={!isModelLoaded || hasPermission === false}
          className="w-24 h-24 bg-white/30 rounded-full p-2 hover:scale-105 transition-transform active:scale-95 disabled:opacity-50"
        >
          <div className="w-full h-full bg-white rounded-full flex items-center justify-center shadow-lg">
            <Camera size={40} className="text-slate-800" />
          </div>
        </button>

      </div>
      <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
    </div>
  );
}

// --- Specific Effect Components --- //

function EmojiMask({ landmarks, faceWidth, faceAngle, emoji, anchor, size = 1, offsetY = 0, hideFace = false }: any) {
  let cx = 0, cy = 0;
  
  if (anchor === 'EYES') {
    const leftEye = landmarks[POINTS.LEFT_EYE];
    const rightEye = landmarks[POINTS.RIGHT_EYE];
    cx = (leftEye.x + rightEye.x) / 2;
    cy = (leftEye.y + rightEye.y) / 2;
  } else if (anchor === 'NOSE') {
    cx = landmarks[POINTS.NOSE_TIP].x;
    cy = landmarks[POINTS.NOSE_TIP].y;
  } else if (anchor === 'FOREHEAD') {
    cx = landmarks[POINTS.FOREHEAD].x;
    cy = landmarks[POINTS.FOREHEAD].y;
  }

  const fontSize = faceWidth * size;
  
  return (
    <Group x={cx} y={cy} rotation={faceAngle}>
      {hideFace ? null : ( // Option to just render the raw emoji text
        <Text 
          text={emoji}
          fontSize={fontSize}
          x={-fontSize / 2}
          y={-fontSize / 2 + (faceWidth * offsetY)}
          align="center"
          verticalAlign="middle"
        />
      )}
    </Group>
  );
}

function BearEffect({ landmarks, faceWidth, faceAngle }: EffectProps) {
  const forehead = landmarks[POINTS.FOREHEAD];
  const nose = landmarks[POINTS.NOSE_TIP];
  const earSize = faceWidth * 0.4;

  return (
    <Group>
      {/* Left Ear */}
      <Text text="🐻" fontSize={earSize} x={landmarks[POINTS.LEFT_CHEEK].x - earSize} y={forehead.y - earSize/2} rotation={faceAngle - 20} />
      {/* Right Ear */}
      <Text text="🐻" fontSize={earSize} x={landmarks[POINTS.RIGHT_CHEEK].x} y={forehead.y - earSize/2} rotation={faceAngle + 20} />
      {/* Nose */}
      <Circle x={nose.x} y={nose.y} radius={faceWidth * 0.15} fill="#4a3b32" />
      <Circle x={nose.x} y={nose.y - faceWidth * 0.05} radius={faceWidth * 0.08} fill="#2a1b12" />
    </Group>
  );
}

function CatEffect({ landmarks, faceWidth, faceAngle }: EffectProps) {
  const nose = landmarks[POINTS.NOSE_TIP];
  return (
    <Group>
      {/* Whiskers constructed with shapes or simple text */}
      <Text text="😺" fontSize={faceWidth * 1.5} x={landmarks[POINTS.LEFT_CHEEK].x - faceWidth * 0.25} y={landmarks[POINTS.FOREHEAD].y - faceWidth*0.5} rotation={faceAngle} opacity={0.5} />
      {/* Heart Nose */}
      <Text text="💖" fontSize={faceWidth * 0.3} x={nose.x - faceWidth*0.15} y={nose.y - faceWidth*0.15} rotation={faceAngle} />
    </Group>
  );
}

function BunnyEffect({ landmarks, faceWidth, faceAngle }: EffectProps) {
  const forehead = landmarks[POINTS.FOREHEAD];
  const earSize = faceWidth * 0.8;
  return (
    <Group rotation={faceAngle} x={(landmarks[POINTS.LEFT_EYE].x + landmarks[POINTS.RIGHT_EYE].x)/2} y={forehead.y}>
      <Text text="🐰" fontSize={earSize} x={-earSize/2} y={-earSize} />
    </Group>
  );
}

function CyclopsEffect({ landmarks, faceWidth, faceAngle }: EffectProps) {
  const leftEye = landmarks[POINTS.LEFT_EYE];
  const rightEye = landmarks[POINTS.RIGHT_EYE];
  const cx = (leftEye.x + rightEye.x) / 2;
  const cy = (leftEye.y + rightEye.y) / 2;
  const eyeSize = faceWidth * 0.6;
  
  return (
    <Group rotation={faceAngle} x={cx} y={cy}>
      <Text text="👁️" fontSize={eyeSize} x={-eyeSize/2} y={-eyeSize/2} />
    </Group>
  );
}

function AlienEffect({ landmarks, faceWidth }: EffectProps) {
  const leftEye = landmarks[POINTS.LEFT_EYE];
  const rightEye = landmarks[POINTS.RIGHT_EYE];
  const eyeSize = faceWidth * 0.4;
  return (
    <Group>
      <Circle x={leftEye.x} y={leftEye.y} radius={eyeSize/2} fill="#00FF00" opacity={0.8} shadowBlur={20} shadowColor="#00FF00" />
      <Circle x={rightEye.x} y={rightEye.y} radius={eyeSize/2} fill="#00FF00" opacity={0.8} shadowBlur={20} shadowColor="#00FF00" />
      <Circle x={leftEye.x} y={leftEye.y} radius={eyeSize/4} fill="#000" />
      <Circle x={rightEye.x} y={rightEye.y} radius={eyeSize/4} fill="#000" />
    </Group>
  );
}
