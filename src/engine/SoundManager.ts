import { useSettingsStore } from '../store/useSettingsStore';

// Web Audio API context
const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

export class SoundManager {
  
  private static playTone(frequency: number, type: OscillatorType, duration: number, vol: number = 0.1) {
    if (!useSettingsStore.getState().soundEnabled) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    
    gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  }

  public static playMagicSparkle() {
    this.playTone(600, 'sine', 0.1, 0.05);
    setTimeout(() => this.playTone(800, 'sine', 0.1, 0.05), 100);
    setTimeout(() => this.playTone(1200, 'sine', 0.2, 0.05), 200);
    setTimeout(() => this.playTone(1600, 'sine', 0.4, 0.05), 300);
  }

  public static playPop() {
    this.playTone(400, 'sine', 0.1, 0.1);
  }

  public static playWind() {
    this.playTone(100, 'triangle', 2.0, 0.05);
  }

  public static playMechanical() {
    this.playTone(150, 'square', 0.1, 0.05);
    setTimeout(() => this.playTone(120, 'square', 0.1, 0.05), 150);
  }

  public static playAnimal(type: string) {
    // Abstract animal sounds using basic oscillators
    if (type === 'bird') {
      this.playTone(2000, 'sine', 0.1, 0.05);
      setTimeout(() => this.playTone(2200, 'sine', 0.1, 0.05), 100);
    } else if (type === 'lion') {
      this.playTone(80, 'sawtooth', 0.5, 0.2);
    } else {
      this.playTone(400, 'sine', 0.2, 0.1);
    }
  }
}
