export class ExportManager {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];

  private rafId: number | null = null;
  private hiddenCanvas: HTMLCanvasElement | null = null;

  public startRecording(
    canvas: HTMLCanvasElement, 
    cropRect?: { x: number; y: number; width: number; height: number; pixelRatio: number },
    overlayCanvas?: HTMLCanvasElement | null
  ) {
    this.recordedChunks = [];
    
    let streamCanvas = canvas;
    
    if (cropRect) {
      this.hiddenCanvas = document.createElement('canvas');
      this.hiddenCanvas.width = cropRect.width * cropRect.pixelRatio;
      this.hiddenCanvas.height = cropRect.height * cropRect.pixelRatio;
      const ctx = this.hiddenCanvas.getContext('2d')!;
      
      const pr = cropRect.pixelRatio;
      const sx = cropRect.x * pr;
      const sy = cropRect.y * pr;
      const sw = cropRect.width * pr;
      const sh = cropRect.height * pr;
      
      const loop = () => {
        // Fill white background (SVG usually expects white bg if downloaded, 
        // though our canvas might have transparent background)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, this.hiddenCanvas!.width, this.hiddenCanvas!.height);
        
        ctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
        
        if (overlayCanvas) {
          const overlayRatio = overlayCanvas.width / overlayCanvas.height;
          const targetRatio = sw / sh;
          
          let drawWidth = sw;
          let drawHeight = sh;
          let drawX = 0;
          let drawY = 0;
          
          if (overlayRatio > targetRatio) {
            drawHeight = sh;
            drawWidth = sh * overlayRatio;
            drawX = (sw - drawWidth) / 2;
          } else {
            drawWidth = sw;
            drawHeight = sw / overlayRatio;
            drawY = (sh - drawHeight) / 2;
          }
          
          ctx.drawImage(overlayCanvas, drawX, drawY, drawWidth, drawHeight);
        }

        this.rafId = requestAnimationFrame(loop);
      };
      loop();
      streamCanvas = this.hiddenCanvas;
    }

    const stream = streamCanvas.captureStream(60); // 60 FPS
    
    let options = { mimeType: 'video/webm; codecs=vp9' };
    if (!MediaRecorder.isTypeSupported(options.mimeType)) {
      options = { mimeType: 'video/webm; codecs=vp8' };
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'video/webm' };
      }
    }

    try {
      this.mediaRecorder = new MediaRecorder(stream, options);
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };
      this.mediaRecorder.start();
    } catch (e) {
      console.error('Failed to start MediaRecorder:', e);
    }
  }

  public stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.hiddenCanvas = null;

      if (!this.mediaRecorder) return reject(new Error('No media recorder'));
      
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, {
          type: this.mediaRecorder?.mimeType || 'video/webm'
        });
        resolve(blob);
      };
      
      this.mediaRecorder.stop();
    });
  }
}
