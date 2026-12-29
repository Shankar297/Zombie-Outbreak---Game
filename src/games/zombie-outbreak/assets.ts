export interface AssetMeta {
  id: string;
  name: string;
  src: string;
  type: 'image' | 'video' | 'spritesheet';
  image?: HTMLImageElement;
  video?: HTMLVideoElement;
  offscreenCanvas?: HTMLCanvasElement;
  offscreenCtx?: CanvasRenderingContext2D | null;
  lastProcessedTime?: number;
  cols?: number;
  rows?: number;
  totalFrames?: number;
}

// 1. Auto-discover all environment assets in ./asset/env/
const envGlob = import.meta.glob<{ default: string }>('./asset/env/*.{png,jpg,jpeg,webp,mp4}', { eager: true });
// 2. Auto-discover all shooter assets in ./asset/shooters/
const shooterGlob = import.meta.glob<{ default: string }>('./asset/shooters/*.{png,jpg,jpeg,webp,mp4}', { eager: true });
// 3. Auto-discover all zombie assets in ./asset/zombies/
const zombieGlob = import.meta.glob<{ default: string }>('./asset/zombies/*.{png,jpg,jpeg,webp,mp4}', { eager: true });

function formatAssetName(path: string): string {
  const filename = path.split('/').pop() || path;
  const isVideo = /\.mp4$/i.test(filename);
  const isSprite = /sprite/i.test(filename);
  const base = filename.replace(/\.(png|jpe?g|webp|mp4)$/i, '').replace(/[-_]/g, ' ');
  let clean = base
    .replace(/removebg preview/gi, '')
    .replace(/2026\d+/g, '')
    .replace(/1080p/gi, '')
    .replace(/2K/gi, '')
    .replace(/Animation Create a smooth loo \(1\)/gi, 'Tactical Hero')
    .replace(/Animate image post apocalyptic city/gi, 'Post Apocalyptic City')
    .replace(/Zombie walking left to right/gi, 'Walking Zombie')
    .replace(/zombie running and move forwar/gi, 'Running Zombie')
    .replace(/zombie slowly walking and move/gi, 'Crawling Zombie')
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean) clean = 'Custom Asset';
  clean = clean.charAt(0).toUpperCase() + clean.slice(1);
  if (isVideo) return `${clean} (Video)`;
  if (isSprite) return `${clean} (Sprite Sheet)`;
  return clean;
}

function processGlob(globObj: Record<string, unknown>): AssetMeta[] {
  return Object.entries(globObj).map(([path, mod]) => {
    const srcStr: string = typeof mod === 'string' ? mod : (mod as any)?.default || String(mod);
    const name = formatAssetName(path);
    const id = path.split('/').pop() || Math.random().toString(36).substring(2);
    const isVideo = /\.mp4$/i.test(path) || /\.mp4$/i.test(srcStr);
    const isSprite = /sprite/i.test(path) || /sprite/i.test(srcStr);

    if (isVideo) {
      const video = document.createElement('video');
      video.src = srcStr;
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = 'anonymous';

      // Pre-emptive loop reset for zero-latency seamless video loop without stutter
      video.addEventListener('timeupdate', () => {
        if (video.duration && video.currentTime >= video.duration - 0.08) {
          video.currentTime = 0;
        }
      });

      video.play().catch(() => {});

      return {
        id,
        name,
        src: srcStr,
        type: 'video',
        video,
      };
    } else {
      const image = new Image();
      image.src = srcStr;

      if (isSprite) {
        return {
          id,
          name,
          src: srcStr,
          type: 'spritesheet',
          image,
          cols: 3,
          rows: 2,
          totalFrames: 6,
        };
      }

      return {
        id,
        name,
        src: srcStr,
        type: 'image',
        image,
      };
    }
  });
}

export const envAssets: AssetMeta[] = processGlob(envGlob);
export const shooterAssets: AssetMeta[] = processGlob(shooterGlob);
export const zombieAssets: AssetMeta[] = processGlob(zombieGlob);

export const defaultEnv: AssetMeta = envAssets[0] || {
  id: 'default_env',
  name: 'Default Environment',
  src: '',
  type: 'image',
  image: new Image(),
};

export const defaultShooter: AssetMeta = shooterAssets[0] || {
  id: 'default_shooter',
  name: 'Default Shooter',
  src: '',
  type: 'image',
  image: new Image(),
};

/**
 * Renders the current frame of a video asset onto a high-resolution offscreen canvas
 * with Chroma Key (green screen removal) applied, returning the canvas element.
 */
export function getProcessedVideoFrame(asset: AssetMeta): HTMLCanvasElement | null {
  if (asset.type !== 'video' || !asset.video) return null;

  const video = asset.video;

  // Auto-play if paused
  if (video.paused) {
    video.play().catch(() => {});
  }

  // If video is temporarily buffering/seeking during loop restart, return last valid offscreenCanvas frame
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    if (asset.offscreenCanvas && asset.offscreenCanvas.width > 0) {
      return asset.offscreenCanvas;
    }
    return null;
  }

  if (!asset.offscreenCanvas) {
    asset.offscreenCanvas = document.createElement('canvas');
    asset.offscreenCtx = asset.offscreenCanvas.getContext('2d', { willReadFrequently: true });
    if (asset.offscreenCtx) {
      asset.offscreenCtx.imageSmoothingEnabled = true;
      asset.offscreenCtx.imageSmoothingQuality = 'high';
    }
    asset.lastProcessedTime = -1;
  }

  const canvas = asset.offscreenCanvas;
  const ctx = asset.offscreenCtx;
  if (!ctx) return null;

  // Process frame if video currentTime has updated
  if (asset.lastProcessedTime !== video.currentTime) {
    // HIGH RESOLUTION: Preserve high-res native video dimensions (up to 1920px width)
    const aspect = video.videoWidth / video.videoHeight;
    const targetWidth = Math.min(video.videoWidth, 1920);
    const targetHeight = Math.round(targetWidth / aspect);

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }

    ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

    const imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
    const data = imgData.data;

    // Enhanced Green Screen Removal (Chroma Keying)
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const maxRB = Math.max(r, b);
      const greenDiff = g - maxRB;

      if (g > 35 && greenDiff > 8) {
        data[i + 3] = 0; // Transparent
      } else if (g > 25 && greenDiff > 3) {
        const alphaFactor = (greenDiff - 3) / 5;
        data[i + 3] = Math.round(data[i + 3] * (1 - alphaFactor));
        data[i + 1] = maxRB; // Remove green spill on edges
      }
    }

    ctx.putImageData(imgData, 0, 0);
    asset.lastProcessedTime = video.currentTime;
  }

  return canvas;
}

/**
 * Processes an image or sprite sheet asset onto an offscreen canvas
 * with Chroma Key (green screen removal) applied, returning the canvas element.
 */
export function getProcessedImageFrame(asset: AssetMeta): HTMLCanvasElement | null {
  if (!asset.image || !asset.image.complete || asset.image.naturalWidth === 0) return null;

  if (!asset.offscreenCanvas) {
    asset.offscreenCanvas = document.createElement('canvas');
    asset.offscreenCtx = asset.offscreenCanvas.getContext('2d', { willReadFrequently: true });

    const img = asset.image;
    const canvas = asset.offscreenCanvas;
    const ctx = asset.offscreenCtx;
    if (!ctx) return null;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    // Apply Green Screen Removal (Chroma Keying)
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const maxRB = Math.max(r, b);
      const greenDiff = g - maxRB;

      if (g > 35 && greenDiff > 8) {
        data[i + 3] = 0; // Transparent
      } else if (g > 25 && greenDiff > 3) {
        const alphaFactor = (greenDiff - 3) / 5;
        data[i + 3] = Math.round(data[i + 3] * (1 - alphaFactor));
        data[i + 1] = maxRB; // Suppress edge spill
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  return asset.offscreenCanvas;
}
