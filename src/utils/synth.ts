// src/utils/synth.ts

// Singleton AudioContext
let audioCtx: AudioContext | null = null;

// Initialize context on first user interaction
const initAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

// Note frequencies calculation based on A4 = 440Hz
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const getFrequency = (note: string): number => {
  // Parse note like "C4" or "F#4"
  const match = note.match(/^([A-G]#?)(\d+)$/);
  if (!match) return 440;
  
  const key = match[1];
  const octave = parseInt(match[2], 10);
  
  const keyIndex = NOTES.indexOf(key);
  if (keyIndex === -1) return 440;
  
  // A4 is 69 in MIDI
  // C4 is 60 in MIDI
  const midiNote = 12 * (octave + 1) + keyIndex;
  
  return 440 * Math.pow(2, (midiNote - 69) / 12);
};

// Keeps track of active oscillators to stop them (for long notes, though piano decays)
// We'll use a fast attack, slow decay envelope for piano feel, so we don't strictly need to track note-offs for this style,
// but for polyphony we let it decay naturally.
export const playNote = (note: string, volume: number = 0.5, instrument: 'piano' | 'xylophone' = 'piano') => {
  const ctx = initAudioContext();
  
  const freq = getFrequency(note);
  
  const osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gainNode = ctx.createGain();
  
  if (instrument === 'xylophone') {
    // Xylophone is very plucky with shorter decay
    osc.type = 'sine';
    osc2.type = 'triangle';
    
    // Higher harmonics for xylophone "tink"
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc2.frequency.setValueAtTime(freq * 3, ctx.currentTime);
    
    // Connect graph
    osc.connect(gainNode);
    // Lower volume for the harmonic
    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.3;
    osc2.connect(harmonicGain);
    harmonicGain.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    const now = ctx.currentTime;
    
    // Envelope: Very fast attack -> very fast decay (no sustain)
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.005); // immediate attack
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4); // fast decay
    
    osc.start(now);
    osc2.start(now);
    
    osc.stop(now + 0.5);
    osc2.stop(now + 0.5);
  } else {
    // Piano
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq, ctx.currentTime);
    
    osc.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    const now = ctx.currentTime;
    
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.02); // fast attack
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5); // decay
    
    osc.start(now);
    osc2.start(now);
    
    osc.stop(now + 1.6);
    osc2.stop(now + 1.6);
  }
};

export const playErrorSound = () => {
  const ctx = initAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(150, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.2);
  
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.02);
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.3);
};
