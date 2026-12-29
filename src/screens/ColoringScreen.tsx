import { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Undo, Redo, ZoomIn, ZoomOut, Maximize, Wand2, Check, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Stage, Layer, Path, Circle, Text, Label, Tag } from 'react-konva';
import { useColoringStore } from '../store/useColoringStore';
import { playSuccess, playTap } from '../utils/audio';
import { saveDrawing } from '../utils/storage';
import ColorPalette from '../components/ColorPalette';
import { useProgressStore } from '../store/useProgressStore';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { UnlockModal } from '../components/UnlockModal';
import type { KonvaEventObject } from 'konva/lib/Node';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';

// Animation imports
import { useAnimationStore } from '../store/useAnimationStore';
import { AnimationEngine } from '../engine/AnimationEngine';
import { ParticleEngine } from '../engine/ParticleEngine';
import { AnimationToolbar } from '../components/animation/AnimationToolbar';
import { EffectsModal } from '../components/animation/EffectsModal';
import { ExportModal } from '../components/animation/ExportModal';
import { ExportManager } from '../engine/ExportManager';
import { SoundManager } from '../engine/SoundManager';
import { animationRegistry } from '../data/animations';

interface ParsedElement {
  id: string;
  type: 'path' | 'circle';
  props: any;
}

export default function ColoringScreen() {
  const navigate = useNavigate();
  const { id: pageId } = useParams();
  const { state } = useLocation();
  const { selectedColor, setSelectedColor } = useColoringStore();
  const { markCompleted } = useProgressStore();
  
  const [elements, setElements] = useState<ParsedElement[]>([]);
  const [fillHistory, setFillHistory] = useState<Record<string, string>[]>([]);
  const [historyStep, setHistoryStep] = useState(0);
  
  const [scale, setScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [isInitialized, setIsInitialized] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [svgViewBox, setSvgViewBox] = useState([0, 0, 1024, 1024]);

  const lastCenter = useRef<{ x: number; y: number } | null>(null);
  const lastDist = useRef<number>(0);
  
  const scaleRef = useRef(1);
  const posRef = useRef({ x: 0, y: 0 });
  const isZooming = useRef(false);

  // Animation Refs & State
  const layerRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationEngine = useRef<AnimationEngine | null>(null);
  const particleEngine = useRef<ParticleEngine | null>(null);
  const exportManager = useRef<ExportManager | null>(null);
  
  const { isAnimatingMode, setIsAnimatingMode, isPlaying, setIsPlaying, playbackSpeed, reset: resetAnimationStore } = useAnimationStore();
  const [showEffects, setShowEffects] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showWatermark, setShowWatermark] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const { isPremium } = useSubscriptionStore();

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      animationEngine.current?.stop();
      particleEngine.current?.destroy();
      resetAnimationStore();
    };
  }, []);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setStageSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    setTimeout(updateSize, 100);
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Current colors
  const [colors, setColors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!state?.image && !state?.svgString) {
      navigate('/coloring-book');
      return;
    }

    const processSvgText = (svgText: string) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgText, 'image/svg+xml');
      const svgEl = doc.querySelector('svg');
      if (!svgEl) return;
      
      let vb = [0, 0, 1024, 1024];
      const viewBoxAttr = svgEl.getAttribute('viewBox');
      if (viewBoxAttr) {
        vb = viewBoxAttr.split(/[\s,]+/).map(Number);
      } else if (svgEl.getAttribute('width')) {
        vb[2] = parseFloat(svgEl.getAttribute('width') || '1024');
        vb[3] = parseFloat(svgEl.getAttribute('height') || '1024');
      }
      setSvgViewBox(vb);
      
      const parsed: ParsedElement[] = [];
      Array.from(svgEl.children).forEach((child, index) => {
        const id = child.id || `el_${index}`;
        
        let translateX = 0;
        let translateY = 0;
        const transformAttr = child.getAttribute('transform');
        if (transformAttr) {
          const translateMatch = transformAttr.match(/translate\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/);
          if (translateMatch) {
            translateX = parseFloat(translateMatch[1]);
            translateY = parseFloat(translateMatch[2]);
          }
        }

        if (child.tagName === 'path') {
          parsed.push({
            id,
            type: 'path',
            props: {
              data: child.getAttribute('d'),
              fill: child.getAttribute('fill') || 'transparent',
              stroke: child.getAttribute('stroke') || 'black',
              strokeWidth: parseFloat(child.getAttribute('stroke-width') || '1'),
              x: translateX,
              y: translateY,
            }
          });
        } else if (child.tagName === 'circle') {
          parsed.push({
            id,
            type: 'circle',
            props: {
              x: parseFloat(child.getAttribute('cx') || '0') + translateX,
              y: parseFloat(child.getAttribute('cy') || '0') + translateY,
              radius: parseFloat(child.getAttribute('r') || '0'),
              fill: child.getAttribute('fill') || 'transparent',
              stroke: child.getAttribute('stroke') || 'black',
              strokeWidth: parseFloat(child.getAttribute('stroke-width') || '1'),
            }
          });
        }
      });
      
      setElements(parsed);
      // initial colors
      const initialColors: Record<string, string> = {};
      parsed.forEach(el => {
        initialColors[el.id] = el.props.fill;
      });
      
      // Use provided colors if resuming
      let finalColors = state.colors || initialColors;
      
      if (!state.colors && pageId) {
        const saved = localStorage.getItem(`coloring_session_${pageId}`);
        if (saved) {
          try {
             finalColors = JSON.parse(saved);
          } catch(e) {}
        }
      }

      setColors(finalColors);
      setFillHistory([finalColors]);
    };

    if (state.svgString) {
      processSvgText(state.svgString);
    } else if (state.image) {
      fetch(state.image)
        .then(res => res.text())
        .then(processSvgText)
        .catch(err => console.error("Error fetching SVG:", err));
    }
  }, [state, navigate]);

  // Initial centering and scaling
  useEffect(() => {
    if (!isInitialized && stageSize.width > 0 && stageSize.height > 0 && svgViewBox[2] > 0) {
      const baseScale = Math.min(stageSize.width / (svgViewBox[2] || 1024), stageSize.height / (svgViewBox[3] || 1024)) * 0.95;
      const offsetX = (stageSize.width - (svgViewBox[2] * baseScale)) / 2;
      const offsetY = (stageSize.height - (svgViewBox[3] * baseScale)) / 2;
      setScale(baseScale);
      setStagePos({ x: offsetX, y: offsetY });
      scaleRef.current = baseScale;
      posRef.current = { x: offsetX, y: offsetY };
      setIsInitialized(true);
    }
  }, [stageSize, svgViewBox, isInitialized]);

  const handleFill = (id: string, e: KonvaEventObject<Event>) => {
    if (isZooming.current) return;

    // Only fill if it wasn't a drag
    if (e.evt && e.evt.type === 'touchend') {
      // Basic check to prevent fill on pan
      if (lastDist.current > 0) return;
    }

    // Prevent filling black borders or pure stroke paths
    const element = elements.find(el => el.id === id);
    if (element) {
      const originalFill = (element.props.fill || '').toLowerCase().trim();
      
      if (originalFill === 'none') return; // Ignore pure stroke paths

      let isBlack = originalFill === 'black' || originalFill === '#000' || originalFill === '#000000' || originalFill === 'rgb(0,0,0)';
      
      // Check for very dark custom hex colors (e.g. #1a1a1a)
      if (!isBlack && originalFill.startsWith('#') && originalFill.length === 7) {
        const r = parseInt(originalFill.slice(1, 3), 16);
        const g = parseInt(originalFill.slice(3, 5), 16);
        const b = parseInt(originalFill.slice(5, 7), 16);
        if (r < 40 && g < 40 && b < 40) isBlack = true;
      }
      
      if (isBlack) {
        return; // Ignore taps on the black outline
      }
    }

    const newColors = { ...colors, [id]: selectedColor };
    setColors(newColors);
    
    // Save history
    const newHistory = fillHistory.slice(0, historyStep + 1);
    newHistory.push(newColors);
    setFillHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
    
    playSuccess();
  };

  const undo = () => {
    if (historyStep > 0) {
      setHistoryStep(step => step - 1);
      setColors(fillHistory[historyStep - 1]);
      playTap();
    }
  };

  const redo = () => {
    if (historyStep < fillHistory.length - 1) {
      setHistoryStep(step => step + 1);
      setColors(fillHistory[historyStep + 1]);
      playTap();
    }
  };

  const handleClearAll = () => {
    const initialColors: Record<string, string> = {};
    elements.forEach(el => {
      initialColors[el.id] = el.props.fill;
    });
    setColors(initialColors);
    
    const newHistory = fillHistory.slice(0, historyStep + 1);
    newHistory.push(initialColors);
    setFillHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
    playTap();
  };

  useEffect(() => {
    if (isInitialized && pageId && Object.keys(colors).length > 0) {
      localStorage.setItem(`coloring_session_${pageId}`, JSON.stringify(colors));
    }
  }, [colors, pageId, isInitialized]);

  const stageRef = useRef<any>(null);

  const handleSave = async () => {
    const stage = stageRef.current;
    if (stage) {
      // To get full image on save, reset scale temporarily or save bounding box
      const oldScale = stage.scaleX();
      const oldPos = stage.position();
      
      const baseScale = Math.min(stageSize.width / (svgViewBox[2] || 1024), stageSize.height / (svgViewBox[3] || 1024)) * 0.95;
      stage.scale({ x: baseScale, y: baseScale });
      stage.position({ 
        x: (stageSize.width - (svgViewBox[2] * baseScale)) / 2, 
        y: (stageSize.height - (svgViewBox[3] * baseScale)) / 2 
      });

      const dataURL = stage.toDataURL({ 
        pixelRatio: 2,
        x: stage.x(),
        y: stage.y(),
        width: (svgViewBox[2] || 1024) * baseScale,
        height: (svgViewBox[3] || 1024) * baseScale
      });
      
      // Restore
      stage.scale({ x: oldScale, y: oldScale });
      stage.position(oldPos);

      const saveId = Date.now().toString();
      await saveDrawing({
        id: saveId,
        imageData: dataURL,
        createdAt: Date.now(),
        type: 'coloring',
        coloringState: {
          image: state.image,
          title: state.title || 'Coloring',
          colors
        }
      });
      if (pageId) {
        markCompleted(pageId);
      }
      playSuccess();
      setShowSavedToast(true);
      setTimeout(() => setShowSavedToast(false), 2000);
    }
  };



  /** Record 3 seconds of animation and download as WebM video */
  const recordVideo = async (withWatermark: boolean) => {
    if (!exportManager.current) exportManager.current = new ExportManager();
    const canvas = document.querySelector('.konvajs-content canvas') as HTMLCanvasElement;
    if (!canvas) return;

    setShowWatermark(withWatermark);
    
    // Ensure animation plays from start
    handleStop();
    handlePlay();
    
    // Give react time to render watermark
    await new Promise(r => setTimeout(r, 100));

    const stage = stageRef.current;
    let cropRect = undefined;
    if (stage) {
      cropRect = {
        x: stage.x(),
        y: stage.y(),
        width: (svgViewBox[2] || 1024) * stage.scaleX(),
        height: (svgViewBox[3] || 1024) * stage.scaleY(),
        pixelRatio: window.devicePixelRatio || 1
      };
    }

    exportManager.current.startRecording(canvas, cropRect, canvasRef.current);
    
    // Record for exactly 3 seconds
    await new Promise(r => setTimeout(r, 3000));
    
    const blob = await exportManager.current.stopRecording();
    setShowWatermark(false);
    
    // Convert to base64 for Capacitor if needed
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = async () => {
      const dataURL = reader.result as string;
      const filename = withWatermark ? 'my-animation-watermark.webm' : 'my-animation.webm';
      
      if (Capacitor.isNativePlatform()) {
        try {
          const base64Data = dataURL.split(',')[1];
          await Filesystem.writeFile({
            path: filename,
            data: base64Data,
            directory: Directory.Documents
          });
          alert('Saved video to your device Documents!');
        } catch (e: any) {
          console.error('Download error:', e);
          alert('Failed to save video: ' + e.message);
        }
      } else {
        const a = document.createElement('a'); 
        a.href = dataURL; 
        a.download = filename; 
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      playSuccess();
    };
  };

  const handleExportWithWatermark = async () => {
    await recordVideo(true);
  };

  const handleExportNoWatermark = async () => {
    if (isPremium) {
      await recordVideo(false);
    } else {
      setShowUnlockModal(true);
    }
  };

  const handleToggleAnimateMode = () => {
    if (!isAnimatingMode) {
      // Enter animate mode
      setIsAnimatingMode(true);
      SoundManager.playMagicSparkle();
      
      // Initialize engines if not already
      if (!particleEngine.current && canvasRef.current) {
        particleEngine.current = new ParticleEngine(canvasRef.current);
        particleEngine.current.start();
      }
      
      if (!animationEngine.current && stageRef.current && layerRef.current) {
        animationEngine.current = new AnimationEngine(stageRef.current, layerRef.current);
      }
      
      particleEngine.current?.emitMagicDust(stageSize.width / 2, stageSize.height / 2);
      
      // Load animation metadata based on current image
      const filename = state.image?.split('/').pop() || '';
      let metadata = animationRegistry[filename] || animationRegistry[decodeURIComponent(filename)];
      
      if (!metadata) {
        metadata = animationRegistry['default'];
      }
      
      if (metadata && animationEngine.current) {
        animationEngine.current.loadAnimations(metadata);
      }
    } else {
      // Exit animate mode
      setIsAnimatingMode(false);
      animationEngine.current?.stop();
      particleEngine.current?.stop();
      setIsPlaying(false);
    }
  };

  const handlePlay = () => {
    animationEngine.current?.play();
    setIsPlaying(true);
    SoundManager.playPop();
  };

  const handlePause = () => {
    animationEngine.current?.pause();
    setIsPlaying(false);
    SoundManager.playPop();
  };

  const handleStop = () => {
    animationEngine.current?.stop();
    setIsPlaying(false);
    SoundManager.playPop();
    
    // Reload animation to original state
    const filename = state.image?.split('/').pop() || '';
    let metadata = animationRegistry[filename] || animationRegistry[decodeURIComponent(filename)];
    
    if (!metadata) {
      metadata = animationRegistry['default'];
    }
    
    if (metadata && animationEngine.current) {
      animationEngine.current.loadAnimations(metadata);
    }
  };

  useEffect(() => {
    if (animationEngine.current) {
      animationEngine.current.setSpeed(playbackSpeed);
    }
  }, [playbackSpeed]);

  const handleZoom = (direction: 1 | -1) => {
    const scaleBy = 1.2;
    const oldScale = scale;
    const newScale = direction === 1 ? oldScale * scaleBy : oldScale / scaleBy;
    
    const center = {
      x: stageSize.width / 2,
      y: stageSize.height / 2,
    };

    const mousePointTo = {
      x: (center.x - stagePos.x) / oldScale,
      y: (center.y - stagePos.y) / oldScale,
    };

    const newPos = {
      x: center.x - mousePointTo.x * newScale,
      y: center.y - mousePointTo.y * newScale,
    };
    
    setScale(newScale);
    setStagePos(newPos);
    scaleRef.current = newScale;
    posRef.current = newPos;
  };

  const handleResetZoom = () => {
    if (stageSize.width > 0 && stageSize.height > 0 && svgViewBox[2] > 0) {
      const baseScale = Math.min(stageSize.width / (svgViewBox[2] || 1024), stageSize.height / (svgViewBox[3] || 1024)) * 0.95;
      const offsetX = (stageSize.width - (svgViewBox[2] * baseScale)) / 2;
      const offsetY = (stageSize.height - (svgViewBox[3] * baseScale)) / 2;
      setScale(baseScale);
      setStagePos({ x: offsetX, y: offsetY });
      scaleRef.current = baseScale;
      posRef.current = { x: offsetX, y: offsetY };
      playTap();
    }
  };

  const handleWheel = (e: KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = e.target.getStage();
    if (!stage) return;
    
    const oldScale = scale;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const mousePointTo = {
      x: (pointer.x - stagePos.x) / oldScale,
      y: (pointer.y - stagePos.y) / oldScale,
    };

    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    
    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };
    
    setScale(newScale);
    setStagePos(newPos);
    scaleRef.current = newScale;
    posRef.current = newPos;
  };

  const handleTouchMove = (e: KonvaEventObject<TouchEvent>) => {
    e.evt.preventDefault();
    const touch1 = e.evt.touches[0];
    const touch2 = e.evt.touches[1];

    if (touch1 && touch2) {
      const stage = e.target.getStage();
      if (!stage) return;

      if (stage.isDragging()) {
        stage.stopDrag();
      }

      const dist = Math.sqrt(
        Math.pow(touch2.clientX - touch1.clientX, 2) +
        Math.pow(touch2.clientY - touch1.clientY, 2)
      );

      if (!lastDist.current) {
        lastDist.current = dist;
      }

      const center = {
        x: (touch1.clientX + touch2.clientX) / 2,
        y: (touch1.clientY + touch2.clientY) / 2,
      };

      // Correct for container bounds if needed, simple assumption:
      const containerRect = containerRef.current?.getBoundingClientRect();
      if (containerRect) {
        center.x -= containerRect.left;
        center.y -= containerRect.top;
      }

      if (!lastCenter.current) {
        lastCenter.current = center;
        return;
      }

      isZooming.current = true;

      const pointTo = {
        x: (center.x - posRef.current.x) / scaleRef.current,
        y: (center.y - posRef.current.y) / scaleRef.current,
      };

      const newScale = scaleRef.current * (dist / lastDist.current);

      const dx = center.x - lastCenter.current.x;
      const dy = center.y - lastCenter.current.y;

      const newPos = {
        x: center.x - pointTo.x * newScale + dx,
        y: center.y - pointTo.y * newScale + dy,
      };

      scaleRef.current = newScale;
      posRef.current = newPos;

      setScale(newScale);
      setStagePos(newPos);
      
      lastDist.current = dist;
      lastCenter.current = center;
    }
  };

  const handleTouchEnd = () => {
    lastDist.current = 0;
    lastCenter.current = null;
    setTimeout(() => {
      isZooming.current = false;
    }, 150);
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 relative">
      <AnimatePresence>
        {showSavedToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="absolute top-24 left-1/2 bg-green-500 text-white px-6 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 z-50 pointer-events-none"
          >
            <Check size={24} />
            Image saved to My Gallery!
          </motion.div>
        )}
      </AnimatePresence>

      {/* TopBar */}
      <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-[max(env(safe-area-inset-top),1rem)] bg-white shadow-sm flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0 pr-2">
          <button onClick={() => navigate(state?.fromGallery ? '/gallery' : '/coloring-book')} className="p-2 sm:p-3 bg-slate-100 rounded-full text-slate-700 active:scale-95 shrink-0">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl sm:text-2xl font-comic font-bold text-slate-800 truncate">{state?.title || 'Coloring'}</h1>
        </div>
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {!isAnimatingMode && (
            <>
              <button onClick={handleClearAll} className="p-2 sm:p-3 bg-red-100 rounded-full text-red-600 hover:bg-red-200 active:scale-95 shadow-sm" title="Clear All">
                <Trash2 size={20} />
              </button>
              <button onClick={undo} disabled={historyStep === 0} className="p-2 sm:p-3 bg-slate-100 rounded-full disabled:opacity-50 text-slate-700 active:scale-95">
                <Undo size={20} />
              </button>
              <button onClick={redo} disabled={historyStep === fillHistory.length - 1} className="p-2 sm:p-3 bg-slate-100 rounded-full disabled:opacity-50 text-slate-700 active:scale-95">
                <Redo size={20} />
              </button>
            </>
          )}
          
          <button 
            onClick={handleToggleAnimateMode} 
            className={`p-2 sm:p-3 rounded-full active:scale-95 shadow-md flex items-center gap-1 sm:gap-2 px-3 sm:px-6 font-bold font-nunito transition-colors text-sm sm:text-base ${isAnimatingMode ? 'bg-orange-100 text-orange-600' : 'bg-purple-100 text-purple-600'}`}
          >
            <Wand2 size={20} /> <span className="hidden sm:inline">{isAnimatingMode ? 'Stop Magic' : 'Animate'}</span>
            <span className="sm:hidden">{isAnimatingMode ? 'Stop' : 'Anim'}</span>
          </button>
          
          {isAnimatingMode ? (
            <button onClick={() => setShowExportModal(true)} className="p-2 sm:p-3 bg-blue-500 text-white rounded-full active:scale-95 shadow-md flex items-center gap-1 sm:gap-2 px-3 sm:px-6 font-bold font-nunito text-sm sm:text-base">
              <Save size={20} /> <span className="hidden sm:inline">Save</span>
            </button>
          ) : (
            <button onClick={handleSave} className="p-2 sm:p-3 bg-primary text-white rounded-full active:scale-95 shadow-md flex items-center gap-1 sm:gap-2 px-3 sm:px-6 font-bold font-nunito text-sm sm:text-base">
              <Save size={20} /> <span className="hidden sm:inline">Save</span>
            </button>
          )}
        </div>
      </div>

      {/* Canvas Area */}
      <div className={`flex-1 relative overflow-hidden flex items-center justify-center p-4 min-h-0 transition-colors duration-1000 ${isAnimatingMode ? 'bg-magical-animate' : 'bg-slate-200'}`}>
        
        {/* Particle Overlay */}
        <canvas 
          ref={canvasRef} 
          className={`absolute inset-0 z-20 pointer-events-none w-full h-full ${isPlaying ? 'opacity-100' : ''}`}
        />

        {!isAnimatingMode && (
          <div className="absolute top-8 right-8 flex flex-col gap-2 z-10">
            <button onClick={() => { playTap(); handleZoom(1); }} className="p-3 bg-white rounded-full shadow-md text-slate-700 active:scale-95">
              <ZoomIn size={24} />
            </button>
            <button onClick={() => { playTap(); handleZoom(-1); }} className="p-3 bg-white rounded-full shadow-md text-slate-700 active:scale-95">
              <ZoomOut size={24} />
            </button>
            <button onClick={handleResetZoom} className="p-3 bg-white rounded-full shadow-md text-slate-700 active:scale-95 mt-2" title="Reset to Center">
              <Maximize size={24} />
            </button>
          </div>
        )}

        <div ref={containerRef} className={`w-full h-full rounded-3xl shadow-xl overflow-hidden border-4 border-white flex items-center justify-center touch-none transition-colors duration-1000 ${isAnimatingMode ? 'bg-transparent' : 'bg-white'}`}>
          <Stage
            width={stageSize.width}
            height={stageSize.height}
            scaleX={scale}
            scaleY={scale}
            x={stagePos.x}
            y={stagePos.y}
            draggable={!isAnimatingMode}
            onDragEnd={(e) => {
              const newPos = { x: e.target.x(), y: e.target.y() };
              setStagePos(newPos);
              posRef.current = newPos;
            }}
            onWheel={handleWheel}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            ref={stageRef}
          >
            <Layer ref={layerRef} id="mainLayer">
              {elements.map((el) => {
                if (el.type === 'path') {
                  return (
                    <Path
                      key={el.id}
                      id={el.id}
                      data={el.props.data}
                      fill={colors[el.id]}
                      stroke={el.props.stroke}
                      strokeWidth={el.props.strokeWidth}
                      x={el.props.x}
                      y={el.props.y}
                      onTap={(e) => !isAnimatingMode && handleFill(el.id, e)}
                      onClick={(e) => !isAnimatingMode && handleFill(el.id, e)}
                    />
                  );
                } else if (el.type === 'circle') {
                  return (
                    <Circle
                      key={el.id}
                      id={el.id}
                      x={el.props.x}
                      y={el.props.y}
                      radius={el.props.radius}
                      fill={colors[el.id]}
                      stroke={el.props.stroke}
                      strokeWidth={el.props.strokeWidth}
                      onTap={(e) => !isAnimatingMode && handleFill(el.id, e)}
                      onClick={(e) => !isAnimatingMode && handleFill(el.id, e)}
                    />
                  );
                }
                return null;
              })}
              {showWatermark && (() => {
                const w = svgViewBox[2] || 1024;
                const h = svgViewBox[3] || 1024;
                // Mimic Gallery watermark size (Math.max(20, w * 0.01)) but slightly bigger to ensure visibility
                const fontSize = Math.max(20, w * 0.015);
                const padding = fontSize * 0.5;
                
                // Approx width of "🎨 Kids Art Studio" in sans-serif
                const approxTextWidth = fontSize * 9.2; 
                
                const x = w - approxTextWidth - padding * 2 - 20;
                const y = h - fontSize - padding * 2 - 20;
                
                return (
                  <Label x={x} y={y}>
                    <Tag fill="rgba(255, 255, 255, 0.75)" cornerRadius={12} />
                    <Text
                      text="🎨 Kids Art Studio"
                      fontFamily="sans-serif"
                      fontSize={fontSize}
                      padding={padding}
                      fill="rgba(0, 0, 0, 0.8)"
                      fontStyle="bold"
                    />
                  </Label>
                );
              })()}
            </Layer>
          </Stage>
        </div>

        {isAnimatingMode && (
          <AnimationToolbar
            onPlay={handlePlay}
            onPause={handlePause}
            onStop={handleStop}
            onReplay={() => { handleStop(); handlePlay(); }}
            onToggleEffects={() => setShowEffects(true)}
            onSave={() => setShowExportModal(true)}
          />
        )}
        
        <EffectsModal 
          isOpen={showEffects}
          onClose={() => setShowEffects(false)}
          particleEngine={particleEngine.current}
        />

        <ExportModal
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          onExportWithWatermark={handleExportWithWatermark}
          onExportNoWatermark={handleExportNoWatermark}
        />
        <UnlockModal isOpen={showUnlockModal} onClose={() => setShowUnlockModal(false)} />
      </div>

      {/* Color Palette (Hide in animate mode) */}
      {!isAnimatingMode && (
        <div className="bg-white shadow-[0_-8px_30px_rgba(0,0,0,0.1)] z-20 shrink-0">
          <ColorPalette 
            activeColor={selectedColor} 
            onColorSelect={setSelectedColor} 
          />
        </div>
      )}
    </div>
  );
}
