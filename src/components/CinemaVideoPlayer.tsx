import React, { useEffect, useRef } from 'react';

interface CinemaVideoPlayerProps {
  src: string;
  isActive: boolean;
}

export const CinemaVideoPlayer: React.FC<CinemaVideoPlayerProps> = ({ src, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      video.play().catch((e) => console.warn('Autoplay prevented:', e));
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [isActive]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <video
        ref={videoRef}
        src={src}
        className="w-full h-full object-contain drop-shadow-2xl"
        playsInline
        loop
        crossOrigin="anonymous"
      />
    </div>
  );
};
