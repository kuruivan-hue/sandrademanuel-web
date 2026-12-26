const fs = require('fs');
const path = require('path');

// Generate a soothing 15-second ambient nylon flamenco guitar loop (soleá / compás por medio: E, F, G, F, E)
// 44100 Hz, 16-bit PCM WAV
const sampleRate = 44100;
const durationSec = 16;
const numSamples = sampleRate * durationSec;
const buffer = Buffer.alloc(44 + numSamples * 2 * 2); // 16-bit stereo

// RIFF header
buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + numSamples * 4, 4);
buffer.write('WAVE', 8);
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16); // subchunk1 size
buffer.writeUInt16LE(1, 20);  // PCM
buffer.writeUInt16LE(2, 22);  // 2 channels
buffer.writeUInt32LE(sampleRate, 24);
buffer.writeUInt32LE(sampleRate * 4, 28); // byte rate
buffer.writeUInt16LE(4, 32);  // block align
buffer.writeUInt16LE(16, 34); // bits per sample
buffer.write('data', 36);
buffer.writeUInt32LE(numSamples * 4, 40);

// Guitar pluck simulation using Karplus-Strong / filtered harmonics
const notes = [
  // E major chord arpeggio: E2 (82.4), B2 (123.5), E3 (164.8), G#3 (207.65), B3 (246.9), E4 (329.6)
  { time: 0.0, freq: 82.4, dur: 3.5, amp: 0.6 },
  { time: 0.5, freq: 164.8, dur: 3.0, amp: 0.4 },
  { time: 1.0, freq: 207.65, dur: 2.5, amp: 0.45 },
  { time: 1.5, freq: 246.94, dur: 2.0, amp: 0.4 },
  { time: 2.0, freq: 329.63, dur: 2.0, amp: 0.5 },
  { time: 2.5, freq: 246.94, dur: 1.5, amp: 0.35 },
  
  // F major chord (characteristic flamenco andalusian cadence: F / E)
  { time: 4.0, freq: 87.31, dur: 3.5, amp: 0.6 },
  { time: 4.5, freq: 174.61, dur: 3.0, amp: 0.4 },
  { time: 5.0, freq: 220.0, dur: 2.5, amp: 0.45 },
  { time: 5.5, freq: 261.63, dur: 2.0, amp: 0.4 },
  { time: 6.0, freq: 349.23, dur: 2.0, amp: 0.5 },
  { time: 6.5, freq: 261.63, dur: 1.5, amp: 0.35 },

  // G major chord
  { time: 8.0, freq: 98.0, dur: 3.5, amp: 0.55 },
  { time: 8.5, freq: 196.0, dur: 3.0, amp: 0.4 },
  { time: 9.0, freq: 246.94, dur: 2.5, amp: 0.4 },
  { time: 9.5, freq: 293.66, dur: 2.0, amp: 0.4 },
  { time: 10.0, freq: 392.0, dur: 2.0, amp: 0.45 },

  // Resolving back to F and E
  { time: 11.5, freq: 87.31, dur: 2.5, amp: 0.5 },
  { time: 12.0, freq: 174.61, dur: 2.0, amp: 0.4 },
  { time: 12.5, freq: 220.0, dur: 2.0, amp: 0.4 },

  // Final deep E strum
  { time: 13.5, freq: 82.4, dur: 2.5, amp: 0.7 },
  { time: 13.6, freq: 123.47, dur: 2.4, amp: 0.5 },
  { time: 13.7, freq: 164.81, dur: 2.3, amp: 0.5 },
  { time: 13.8, freq: 207.65, dur: 2.2, amp: 0.5 },
  { time: 13.9, freq: 246.94, dur: 2.1, amp: 0.45 },
  { time: 14.0, freq: 329.63, dur: 2.0, amp: 0.45 }
];

// Precompute note samples
for (let i = 0; i < numSamples; i++) {
  const t = i / sampleRate;
  let sampleL = 0;
  let sampleR = 0;

  for (const n of notes) {
    if (t >= n.time && t < n.time + n.dur) {
      const dt = t - n.time;
      const decay = Math.exp(-dt * 2.2);
      // Nylon acoustic harmonics (fundamental + subtle warm overtones)
      const w1 = 2 * Math.PI * n.freq * dt;
      const w2 = 2 * Math.PI * (n.freq * 2) * dt;
      const w3 = 2 * Math.PI * (n.freq * 3) * dt;
      const w4 = 2 * Math.PI * (n.freq * 4) * dt;
      const pluck = Math.sin(w1) * 0.7 + Math.sin(w2) * 0.25 + Math.sin(w3) * 0.12 + Math.sin(w4) * 0.05;
      
      const sig = pluck * decay * n.amp * 0.35;
      // Slight stereo spread
      const pan = (n.freq > 200) ? 0.6 : 0.4;
      sampleL += sig * (1 - pan);
      sampleR += sig * pan;
    }
  }

  // Soft master reverb / warm reflection
  const valL = Math.max(-1, Math.min(1, sampleL));
  const valR = Math.max(-1, Math.min(1, sampleR));

  const offset = 44 + i * 4;
  buffer.writeInt16LE(Math.round(valL * 32767), offset);
  buffer.writeInt16LE(Math.round(valR * 32767), offset + 2);
}

const outPath = path.resolve('assets/audio/flamenco-ambient.wav');
fs.writeFileSync(outPath, buffer);
console.log('Saved flamenco ambient audio to', outPath, `(${buffer.length} bytes)`);
