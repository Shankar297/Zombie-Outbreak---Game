import { useSettingsStore } from '../store/useSettingsStore';
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

const playTone = (frequency: number, type: OscillatorType, duration: number, vol: number = 0.1) => {
  if (!useSettingsStore.getState().soundEnabled) return;
  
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
};

export const playSuccess = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  // Arpeggio for "sparkle"
  playTone(440, 'sine', 0.1, 0.1);
  setTimeout(() => playTone(554, 'sine', 0.1, 0.1), 100);
  setTimeout(() => playTone(659, 'sine', 0.2, 0.1), 200);
  setTimeout(() => playTone(880, 'sine', 0.4, 0.1), 300);
};

export const playError = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  playTone(200, 'square', 0.3, 0.05);
};

export const playTap = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  playTone(600, 'sine', 0.1, 0.05);
};

export const playEatingSound = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  playTone(300, 'triangle', 0.1, 0.1);
  setTimeout(() => playTone(350, 'triangle', 0.1, 0.1), 150);
  setTimeout(() => playTone(300, 'triangle', 0.1, 0.1), 300);
};

export const playGiggle = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  playTone(800, 'sine', 0.1, 0.05);
  setTimeout(() => playTone(900, 'sine', 0.1, 0.05), 100);
  setTimeout(() => playTone(850, 'sine', 0.1, 0.05), 200);
  setTimeout(() => playTone(950, 'sine', 0.1, 0.05), 300);
};

export const playBoing = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.3);
  gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.3);
};

export const playSnore = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(100, audioCtx.currentTime);
  oscillator.frequency.linearRampToValueAtTime(50, audioCtx.currentTime + 1.5);
  gainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.5);
  gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 1.5);
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 1.5);
};


export const speakText = async (text: string) => {
  if (!useSettingsStore.getState().soundEnabled) return;
  
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.stop(); // Stop previous speech
      await TextToSpeech.speak({
        text: text,
        rate: 0.9,
        pitch: 1.2,
      });
    } catch (e) {
      console.error('Capacitor TTS Error:', e);
    }
  } else {
    if ('speechSynthesis' in window && window.speechSynthesis) {
      // Cancel previous speech to prevent overlapping
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.2;
      window.speechSynthesis.speak(utterance);
    }
  }
};

export const stopSpeech = async () => {
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.stop();
    } catch (e) {
      console.error('Capacitor TTS Error:', e);
    }
  } else {
    if ('speechSynthesis' in window && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }
};

export const speakColorName = (name: string) => {
  speakText(`This is ${name}.`);
};

export const speakMixResult = (c1: string, c2: string, result: string) => {
  speakText(`${c1} and ${c2} make ${result}.`);
};

let audioInitialized = false;

export const playBowPull = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  oscillator.type = 'sawtooth';
  oscillator.frequency.setValueAtTime(50, audioCtx.currentTime);
  oscillator.frequency.linearRampToValueAtTime(150, audioCtx.currentTime + 0.3);
  gainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.05, audioCtx.currentTime + 0.1);
  gainNode.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + 0.3);
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.3);
};

export const playBowShoot = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.2);
  gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.2);
};

export const playArrowHit = () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  oscillator.type = 'square';
  // A satisfying wood impact sound
  oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);
  gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.1);
  
  // Add a little 'chink' for the target ring
  setTimeout(() => {
    playTone(800, 'sine', 0.05, 0.1);
  }, 50);
};

export const initAudioOnMobile = () => {
  if (audioInitialized || typeof window === 'undefined') return;
  
  const init = () => {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('');
      utterance.volume = 0;
      window.speechSynthesis.speak(utterance);
    }
    
    audioInitialized = true;
    window.removeEventListener('touchstart', init);
    window.removeEventListener('click', init);
  };
  
  window.addEventListener('touchstart', init, { once: true });
  window.addEventListener('click', init, { once: true });
};
