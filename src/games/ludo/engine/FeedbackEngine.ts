import { Haptics, ImpactStyle } from '@capacitor/haptics';

let audioCtx: AudioContext | null = null;
const getCtx = () => {
  if (!audioCtx) audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
};

const playTone = (freq: number, type: OscillatorType, duration: number, vol = 0.5) => {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.1);
  } catch (e) {}
};

export class FeedbackEngine {
  public static async playRoll(value: number) {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch (e) {}
    
    if (value === 6) {
      // Happy chime for 6
      setTimeout(() => playTone(523.25, 'sine', 0.2, 0.4), 0);   // C5
      setTimeout(() => playTone(659.25, 'sine', 0.2, 0.4), 100); // E5
      setTimeout(() => playTone(783.99, 'sine', 0.4, 0.4), 200); // G5
    } else {
      // Wood block click for normal dice
      playTone(800, 'square', 0.05, 0.2);
    }
  }

  public static async playMove() {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch (e) {}
    playTone(400, 'triangle', 0.1, 0.2);
  }

  public static async playCapture() {
    try {
      await Haptics.impact({ style: ImpactStyle.Heavy });
    } catch (e) {}
    // Descending boop
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch(e) {}
  }

  public static async playHome() {
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } catch (e) {}
    // Triumphant rising
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch(e) {}
  }

  public static async playStart() {
    // Quick fanfare
    setTimeout(() => playTone(440, 'triangle', 0.2, 0.3), 0);
    setTimeout(() => playTone(554.37, 'triangle', 0.2, 0.3), 150);
    setTimeout(() => playTone(659.25, 'triangle', 0.4, 0.3), 300);
  }

  public static async playWin() {
    try { await Haptics.impact({ style: ImpactStyle.Heavy }); } catch(e) {}
    // Big fanfare
    setTimeout(() => playTone(523.25, 'square', 0.2, 0.3), 0);
    setTimeout(() => playTone(523.25, 'square', 0.2, 0.3), 150);
    setTimeout(() => playTone(523.25, 'square', 0.2, 0.3), 300);
    setTimeout(() => playTone(659.25, 'square', 0.6, 0.3), 450);
  }
}
