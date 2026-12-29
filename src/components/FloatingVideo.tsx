import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const VIDEOS: string[] = [
  // '/assets/welcome.mp4'
];

export const FloatingVideo: React.FC = () => {
  const [videoSrc, setVideoSrc] = useState<string>('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [side, setSide] = useState<'left' | 'right'>('left');
  const [posY, setPosY] = useState<number>(() => Math.max(20, window.innerHeight / 2 - 40));

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDraggingRef = useRef<boolean>(false);
  const hasMovedRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ startX: number; startY: number; initialY: number }>({ startX: 0, startY: 0, initialY: 0 });

  useEffect(() => {
    // Select randomly on mount
    const randomVideo = VIDEOS[Math.floor(Math.random() * VIDEOS.length)];
    setVideoSrc(randomVideo);
  }, []);

  // Keep posY in bounds on window resize
  useEffect(() => {
    const handleResize = () => {
      setPosY(prev => Math.min(Math.max(20, prev), window.innerHeight - 100));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto minimize when greeting video ends
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleEnded = () => {
      setIsMinimized(true);
    };

    video.addEventListener('ended', handleEnded);
    return () => {
      video.removeEventListener('ended', handleEnded);
    };
  }, [videoSrc]);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !videoSrc) return;

    // Set internal canvas resolution
    canvas.width = 400;
    canvas.height = 400;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      if (video.paused || video.ended) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = frame.data;
      const l = data.length;

      // Chroma Key (Green Screen Removal)
      for (let i = 0; i < l; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        const maxRB = Math.max(r, b);
        // Check if pixel is dominantly green
        if (g > maxRB && g > 60) {
          const diff = g - maxRB;
          if (diff > 40) {
            // Pure green -> transparent
            data[i + 3] = 0;
          } else if (diff > 20) {
            // Edge feathering
            data[i + 3] = 255 - ((diff - 20) / 20) * 255;
          }
        }
      }

      ctx.putImageData(frame, 0, 0);
      animationFrameId = requestAnimationFrame(render);
    };

    video.addEventListener('play', render);

    // Attempt autoplay with audio
    video.play().catch(e => console.log('Autoplay prevented by browser:', e));

    return () => {
      video.removeEventListener('play', render);
      cancelAnimationFrame(animationFrameId);
    };
  }, [videoSrc]);

  // Pause video when minimized
  useEffect(() => {
    if (videoRef.current) {
      if (isMinimized) {
        videoRef.current.pause();
      }
    }
  }, [isMinimized]);

  const handleStartVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(e => console.log('Play prevented:', e));
    }
    setIsMinimized(false);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isMinimized) return;
    isDraggingRef.current = true;
    hasMovedRef.current = false;
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialY: posY,
    };

    const handlePointerMove = (moveEvent: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = moveEvent.clientX - dragStartRef.current.startX;
      const dy = moveEvent.clientY - dragStartRef.current.startY;

      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        hasMovedRef.current = true;
      }

      // Update Y position bounded within screen
      const newY = Math.min(Math.max(20, dragStartRef.current.initialY + dy), window.innerHeight - 100);
      setPosY(newY);

      // Snap side based on pointer X
      if (moveEvent.clientX > window.innerWidth / 2) {
        setSide('right');
      } else {
        setSide('left');
      }
    };

    const handlePointerUp = () => {
      isDraggingRef.current = false;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);

      if (!hasMovedRef.current) {
        // User tapped/clicked without dragging
        handleStartVideo();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  if (isHidden) return null;

  return (
    <div 
      onPointerDown={handlePointerDown}
      className={`fixed z-[9999] flex items-center justify-center ${
        isMinimized 
          ? `opacity-30 grayscale hover:opacity-80 hover:grayscale-0 cursor-grab active:cursor-grabbing p-1 bg-black/30 border-y-2 border-white/30 shadow-lg select-none ${
              side === 'left' ? 'rounded-r-xl border-r-2' : 'rounded-l-xl border-l-2'
            }`
          : `bottom-24 bg-transparent transition-all duration-300 ${side === 'left' ? 'left-4' : 'right-4'}`
      }`}
      style={{
        width: isMinimized ? '80px' : '180px',
        height: isMinimized ? '80px' : '180px',
        touchAction: isMinimized ? 'none' : 'auto',
        top: isMinimized ? `${posY}px` : undefined,
        left: isMinimized ? (side === 'left' ? '0px' : 'auto') : undefined,
        right: isMinimized ? (side === 'right' ? '0px' : 'auto') : undefined,
      }}
    >
      {videoSrc && (
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          muted={false} // Auto enable audio
          playsInline
          crossOrigin="anonymous"
          className="hidden"
        />
      )}

      {/* Rendered video on transparent canvas */}
      <canvas 
        ref={canvasRef}
        className={`object-cover w-full h-full pointer-events-none drop-shadow-2xl ${isMinimized ? 'transform scale-75' : 'transform scale-125 origin-bottom'}`}
      />

      {/* Overlay click area to toggle minimize when expanded */}
      {!isMinimized && (
        <div 
          className="absolute inset-0 cursor-pointer flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            setIsMinimized(true);
          }}
        >
          <div className="bg-white/80 p-2 rounded-full text-black shadow-lg">
            {side === 'left' ? <ChevronLeft size={24} /> : <ChevronRight size={24} />}
          </div>
        </div>
      )}

      {/* Close button when not minimized */}
      {!isMinimized && (
        <button
          className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 z-10"
          onClick={(e) => {
            e.stopPropagation();
            if (videoRef.current) {
              videoRef.current.pause();
            }
            setIsHidden(true);
          }}
        >
          <X size={16} />
        </button>
      )}

      {/* Expand hint when minimized */}
      {isMinimized && (
        <div className={`absolute ${side === 'left' ? '-right-4' : '-left-4'} top-1/2 -translate-y-1/2 bg-black/30 rounded-full p-1 pointer-events-none`}>
          {side === 'left' ? (
            <ChevronRight size={16} className="text-white drop-shadow-md" />
          ) : (
            <ChevronLeft size={16} className="text-white drop-shadow-md" />
          )}
        </div>
      )}
    </div>
  );
};

