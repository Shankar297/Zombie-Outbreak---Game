import { useSettingsStore } from '../../../store/useSettingsStore';

let audioCtx: AudioContext | null = null;

function initAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export class CarromAudio {
  private static slideSource: AudioBufferSourceNode | null = null;
  private static slideGain: GainNode | null = null;
  private static slideFilter: BiquadFilterNode | null = null;
  /**
   * Plays a sharp "click" sound when two pieces collide.
   * Volume scales with the relative impact velocity.
   */
  static playCollisionClick(relativeVelocity: number) {
    if (!useSettingsStore.getState().soundEnabled) return;
    try {
      const ctx = initAudioContext();
      const now = ctx.currentTime;

      // Map velocity to volume. Typical max relative velocity is around 1000.
      const volume = Math.min(0.7, Math.max(0.02, relativeVelocity / 1200));

      // Oscillator 1: High frequency pluck (approx. 1050Hz - 1500Hz depending on force)
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'triangle';
      const baseFreq = 1050 + Math.min(450, relativeVelocity * 0.4);
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.6, now + 0.015);

      // Oscillator 2: Lower sine body click
      const osc2 = ctx.createOscillator();
      const gainNode2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(600, now);
      osc2.frequency.exponentialRampToValueAtTime(300, now + 0.02);

      // Connect gains
      gainNode.gain.setValueAtTime(volume * 0.5, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.012);

      gainNode2.gain.setValueAtTime(volume * 0.35, now);
      gainNode2.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

      // Synthesize noise for plastic impact bite
      const bufferSize = ctx.sampleRate * 0.015; // 15ms buffer
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.setValueAtTime(2500, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(volume * 0.18, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.004);

      // Audio Graph Connections
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc2.connect(gainNode2);
      gainNode2.connect(ctx.destination);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      // Start / Stop
      osc.start(now);
      osc.stop(now + 0.025);

      osc2.start(now);
      osc2.stop(now + 0.035);

      noise.start(now);
      noise.stop(now + 0.01);
    } catch (err) {
      console.error('Audio synthesis failed:', err);
    }
  }

  /**
   * Plays a resonant wood thud when a piece hits the outer border of the board.
   */
  static playWallThud(velocity: number) {
    if (!useSettingsStore.getState().soundEnabled) return;
    try {
      const ctx = initAudioContext();
      const now = ctx.currentTime;

      const volume = Math.min(0.65, Math.max(0.02, velocity / 1000));

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      // Thicker wood thud, around 130Hz
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.08);

      const osc2 = ctx.createOscillator();
      const gainNode2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(210, now);
      osc2.frequency.exponentialRampToValueAtTime(100, now + 0.06);

      gainNode.gain.setValueAtTime(volume * 0.65, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

      gainNode2.gain.setValueAtTime(volume * 0.25, now);
      gainNode2.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc2.connect(gainNode2);
      gainNode2.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.11);

      osc2.start(now);
      osc2.stop(now + 0.08);
    } catch (err) {
      console.error('Audio synthesis failed:', err);
    }
  }

  /**
   * Plays a hollow plop and rattling sound when a coin falls into a pocket.
   */
  static playPocketPlop() {
    if (!useSettingsStore.getState().soundEnabled) return;
    try {
      const ctx = initAudioContext();
      const now = ctx.currentTime;

      // Pitch glide for "plopping" down the hole
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(270, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.14);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.35, now + 0.008);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      // Noise component for rattling inside the pocket net/plastic cup
      const bufferSize = ctx.sampleRate * 0.14;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(450, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(200, now + 0.11);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0, now);
      noiseGain.gain.linearRampToValueAtTime(0.12, now + 0.025);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.15);

      noise.start(now);
      noise.stop(now + 0.15);
    } catch (err) {
      console.error('Audio synthesis failed:', err);
    }
  }

  /**
   * Plays a quick sliding flick sound when the striker is shot.
   */
  static playStrikerFlick(powerRatio: number) {
    if (!useSettingsStore.getState().soundEnabled) return;
    try {
      const ctx = initAudioContext();
      const now = ctx.currentTime;

      const volume = 0.08 + powerRatio * 0.22;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.035);

      gainNode.gain.setValueAtTime(volume * 0.45, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      // Create noise for slide friction texture
      const bufferSize = ctx.sampleRate * 0.035;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(750, now);
      filter.Q.value = 3;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(volume * 0.3, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.045);

      noise.start(now);
      noise.stop(now + 0.04);
    } catch (err) {
      console.error('Audio synthesis failed:', err);
    }
  }

  /**
   * Play a tiny clicking tick when the player adjusts position along the baseline.
   */
  static playSliderTick() {
    if (!useSettingsStore.getState().soundEnabled) return;
    try {
      const ctx = initAudioContext();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1300, now);

      gainNode.gain.setValueAtTime(0.015, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.004);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.008);
    } catch (err) {
      console.error('Audio synthesis failed:', err);
    }
  }

  static startSlide() {
    if (!useSettingsStore.getState().soundEnabled) return;
    if (this.slideSource) return;
    try {
      const ctx = initAudioContext();
      const now = ctx.currentTime;

      const bufferSize = ctx.sampleRate * 1.0;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.slideSource = ctx.createBufferSource();
      this.slideSource.buffer = buffer;
      this.slideSource.loop = true;

      this.slideFilter = ctx.createBiquadFilter();
      this.slideFilter.type = 'bandpass';
      this.slideFilter.frequency.setValueAtTime(180, now);
      this.slideFilter.Q.setValueAtTime(4.0, now);

      this.slideGain = ctx.createGain();
      this.slideGain.gain.setValueAtTime(0.001, now);

      this.slideSource.connect(this.slideFilter);
      this.slideFilter.connect(this.slideGain);
      this.slideGain.connect(ctx.destination);

      this.slideSource.start(now);
    } catch (err) {
      console.error('Audio slide init failed:', err);
    }
  }

  static updateSlide(speed: number) {
    if (!useSettingsStore.getState().soundEnabled) return;
    if (!this.slideGain || !this.slideFilter) return;
    try {
      const ctx = initAudioContext();
      const now = ctx.currentTime;

      const targetVolume = Math.min(0.25, Math.max(0.005, speed / 800));
      const targetFreq = 160 + Math.min(220, speed * 0.4);

      this.slideGain.gain.linearRampToValueAtTime(targetVolume, now + 0.03);
      this.slideFilter.frequency.linearRampToValueAtTime(targetFreq, now + 0.03);
    } catch (err) {
      console.error('Audio slide update failed:', err);
    }
  }

  static stopSlide() {
    if (!this.slideSource || !this.slideGain) return;
    try {
      const ctx = initAudioContext();
      const now = ctx.currentTime;

      const sourceToStop = this.slideSource;
      const gainToFade = this.slideGain;

      this.slideSource = null;
      this.slideGain = null;
      this.slideFilter = null;

      gainToFade.gain.linearRampToValueAtTime(0.001, now + 0.04);
      setTimeout(() => {
        try {
          sourceToStop.stop();
          sourceToStop.disconnect();
          gainToFade.disconnect();
        } catch (e) {}
      }, 50);
    } catch (err) {
      console.error('Audio slide stop failed:', err);
    }
  }
}
