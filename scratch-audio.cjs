const fs = require('fs');
const path = require('path');

function createWav(filename, freq, durationSec) {
  const sampleRate = 44100;
  const numChannels = 1;
  const bitsPerSample = 16;
  
  const byteRate = sampleRate * numChannels * bitsPerSample / 8;
  const blockAlign = numChannels * bitsPerSample / 8;
  
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples * blockAlign;
  const chunkSize = 36 + dataSize;
  
  const buffer = Buffer.alloc(44 + dataSize);
  
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(chunkSize, 4);
  buffer.write('WAVE', 8);
  
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); 
  buffer.writeUInt16LE(1, 20); 
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  
  const amplitude = 8000; // lower volume directly in the generated wav
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let env = 1;
    if (t < 0.05) env = t / 0.05;
    if (t > durationSec - 0.05) env = (durationSec - t) / 0.05;
    
    // Add some freq sliding for fun
    let currentFreq = freq;
    if (filename === 'bounce.wav') currentFreq = freq - (t * 200);
    if (filename === 'wiggle.wav') currentFreq = freq + Math.sin(t * 50) * 50;

    const sample = Math.sin(2 * Math.PI * currentFreq * t) * amplitude * env;
    buffer.writeInt16LE(Math.floor(sample), 44 + i * 2);
  }
  
  fs.writeFileSync(path.join(__dirname, 'public/sounds', filename), buffer);
}

createWav('bounce.wav', 300, 0.4); 
createWav('blink.wav', 800, 0.1);
createWav('wiggle.wav', 200, 0.3);
