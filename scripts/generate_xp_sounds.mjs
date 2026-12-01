// scripts/generate_xp_sounds.mjs
// Generates authentic Windows XP-inspired 16-bit 44.1kHz WAV sound files using procedural synthesis.
// 100% original math/synthesis — 0 copyrighted Microsoft binaries.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outDir = path.resolve(__dirname, '../public/sounds');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const SAMPLE_RATE = 44100;

function createWavBuffer(samples, sampleRate = SAMPLE_RATE) {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataLength = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataLength);

  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataLength, 4);
  buffer.write('WAVE', 8);

  // fmt subchunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  buffer.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);

  // data subchunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataLength, 40);

  for (let i = 0; i < samples.length; i++) {
    // Clamp to -1.0 .. 1.0
    const s = Math.max(-1, Math.min(1, samples[i]));
    const intVal = s < 0 ? s * 0x8000 : s * 0x7fff;
    buffer.writeInt16LE(Math.floor(intVal), 44 + i * 2);
  }

  return buffer;
}

// Synthesis Helpers
function emptySamples(durationSec) {
  return new Float32Array(Math.floor(durationSec * SAMPLE_RATE));
}

// Add a tone with harmonics, attack/decay envelope
function addHarmonicTone(samples, {
  freq,
  startTime = 0,
  duration,
  attack = 0.01,
  decay = 0.1,
  harmonics = [1.0, 0.4, 0.15, 0.05],
  volume = 0.3
}) {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const totalSamples = Math.floor(duration * SAMPLE_RATE);
  const endIdx = Math.min(samples.length, startIdx + totalSamples);

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    // Envelope: Linear attack, exponential decay
    let env = 1.0;
    if (t < attack) {
      env = t / attack;
    } else {
      const decayT = t - attack;
      const decayLen = Math.max(0.001, duration - attack);
      env = Math.exp(-3.5 * (decayT / decayLen));
    }

    // Sum harmonics
    let val = 0;
    for (let h = 0; h < harmonics.length; h++) {
      const hFreq = freq * (h + 1);
      val += harmonics[h] * Math.sin(2 * Math.PI * hFreq * t);
    }

    samples[i] += val * env * volume;
  }
}

// Add a frequency sweep
function addSweep(samples, {
  startFreq,
  endFreq,
  startTime = 0,
  duration = 0.05,
  volume = 0.2,
  attack = 0.005
}) {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const totalSamples = Math.floor(duration * SAMPLE_RATE);
  const endIdx = Math.min(samples.length, startIdx + totalSamples);

  let phase = 0;
  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const progress = t / duration;
    const curFreq = startFreq + (endFreq - startFreq) * progress;

    let env = 1.0;
    if (t < attack) {
      env = t / attack;
    } else {
      env = Math.max(0, 1.0 - progress);
    }

    phase += 2 * Math.PI * curFreq * (1 / SAMPLE_RATE);
    samples[i] += Math.sin(phase) * env * volume;
  }
}

// Generate Sound Generators
const generators = {
  // 1. Windows XP-inspired Logon sound: Warm, uplifting 4-chord pentatonic arpeggio
  // Chords: Eb major -> F minor -> Gm7 -> Ab add9 / Eb
  'logon': () => {
    const duration = 2.4;
    const s = emptySamples(duration);
    const chords = [
      { t: 0.0, notes: [311.13, 392.00, 466.16], dur: 0.7, vol: 0.28 },     // Eb4, G4, Bb4
      { t: 0.32, notes: [349.23, 415.30, 523.25], dur: 0.7, vol: 0.28 },    // F4, Ab4, C5
      { t: 0.65, notes: [392.00, 466.16, 587.33], dur: 0.8, vol: 0.30 },    // G4, Bb4, D5
      { t: 1.02, notes: [415.30, 523.25, 622.25, 830.61], dur: 1.35, vol: 0.32 }, // Ab4, C5, Eb5, Ab5
    ];
    for (const c of chords) {
      for (const n of c.notes) {
        addHarmonicTone(s, {
          freq: n,
          startTime: c.t,
          duration: c.dur,
          attack: 0.015,
          harmonics: [1.0, 0.45, 0.2, 0.08, 0.02],
          volume: c.vol * 0.4,
        });
      }
    }
    return s;
  },

  // 2. Windows XP-inspired Logoff sound: Descending warm resolution
  'logoff': () => {
    const duration = 1.8;
    const s = emptySamples(duration);
    const chords = [
      { t: 0.0, notes: [523.25, 659.25], dur: 0.5, vol: 0.26 }, // C5, E5
      { t: 0.25, notes: [440.00, 554.37], dur: 0.5, vol: 0.26 }, // A4, C#5
      { t: 0.52, notes: [392.00, 493.88], dur: 0.6, vol: 0.26 }, // G4, B4
      { t: 0.82, notes: [329.63, 392.00, 523.25], dur: 0.95, vol: 0.28 }, // E4, G4, C5
    ];
    for (const c of chords) {
      for (const n of c.notes) {
        addHarmonicTone(s, {
          freq: n,
          startTime: c.t,
          duration: c.dur,
          attack: 0.02,
          harmonics: [1.0, 0.35, 0.12, 0.03],
          volume: c.vol * 0.45,
        });
      }
    }
    return s;
  },

  // 3. Shutdown: Low warm resolving cadence
  'shutdown': () => {
    const duration = 2.0;
    const s = emptySamples(duration);
    const chords = [
      { t: 0.0, notes: [261.63, 329.63, 392.00], dur: 0.6, vol: 0.26 }, // C4, E4, G4
      { t: 0.35, notes: [220.00, 261.63, 329.63], dur: 0.7, vol: 0.26 }, // A3, C4, E4
      { t: 0.75, notes: [174.61, 220.00, 261.63], dur: 0.8, vol: 0.28 }, // F3, A3, C4
      { t: 1.15, notes: [130.81, 196.00, 261.63], dur: 0.85, vol: 0.30 }, // C3, G3, C4
    ];
    for (const c of chords) {
      for (const n of c.notes) {
        addHarmonicTone(s, {
          freq: n,
          startTime: c.t,
          duration: c.dur,
          attack: 0.03,
          harmonics: [1.0, 0.4, 0.1, 0.04],
          volume: c.vol * 0.45,
        });
      }
    }
    return s;
  },

  // 4. Critical Stop / Error: Classic XP resonant minor chord
  'chord': () => {
    const duration = 0.65;
    const s = emptySamples(duration);
    const notes = [261.63, 311.13, 392.00, 523.25]; // C4, Eb4, G4, C5
    for (const n of notes) {
      addHarmonicTone(s, {
        freq: n,
        startTime: 0,
        duration: 0.6,
        attack: 0.005,
        harmonics: [1.0, 0.6, 0.35, 0.2, 0.1],
        volume: 0.16,
      });
    }
    return s;
  },

  // 5. Exclamation / Warning: Classic high bell ding
  'ding': () => {
    const duration = 0.75;
    const s = emptySamples(duration);
    const notes = [1318.51, 1975.53, 2637.02]; // E6, B6, E7
    for (const n of notes) {
      addHarmonicTone(s, {
        freq: n,
        startTime: 0,
        duration: 0.7,
        attack: 0.002,
        harmonics: [1.0, 0.5, 0.3, 0.15],
        volume: 0.18,
      });
    }
    return s;
  },

  // 6. Information / Balloon notify: Gentle upward two-tone
  'notify': () => {
    const duration = 0.45;
    const s = emptySamples(duration);
    addHarmonicTone(s, {
      freq: 783.99, // G5
      startTime: 0,
      duration: 0.18,
      attack: 0.005,
      harmonics: [1.0, 0.3, 0.08],
      volume: 0.25,
    });
    addHarmonicTone(s, {
      freq: 1046.50, // C6
      startTime: 0.12,
      duration: 0.32,
      attack: 0.005,
      harmonics: [1.0, 0.35, 0.1],
      volume: 0.28,
    });
    return s;
  },

  // 7. Question / Confirmation: Gentle inquiring interval
  'question': () => {
    const duration = 0.4;
    const s = emptySamples(duration);
    addHarmonicTone(s, {
      freq: 659.25, // E5
      startTime: 0,
      duration: 0.18,
      attack: 0.005,
      harmonics: [1.0, 0.25],
      volume: 0.25,
    });
    addHarmonicTone(s, {
      freq: 880.00, // A5
      startTime: 0.14,
      duration: 0.24,
      attack: 0.005,
      harmonics: [1.0, 0.3],
      volume: 0.28,
    });
    return s;
  },

  // 8. Window Open: Crisp upward swoop
  'window-open': () => {
    const duration = 0.12;
    const s = emptySamples(duration);
    addSweep(s, {
      startFreq: 500,
      endFreq: 1400,
      startTime: 0,
      duration: 0.09,
      volume: 0.18,
      attack: 0.005,
    });
    addHarmonicTone(s, {
      freq: 1400,
      startTime: 0.05,
      duration: 0.06,
      attack: 0.002,
      harmonics: [1.0, 0.2],
      volume: 0.12,
    });
    return s;
  },

  // 9. Window Close: Soft downward click/swoop
  'window-close': () => {
    const duration = 0.1;
    const s = emptySamples(duration);
    addSweep(s, {
      startFreq: 1200,
      endFreq: 450,
      startTime: 0,
      duration: 0.08,
      volume: 0.16,
      attack: 0.004,
    });
    return s;
  },

  // 10. Window Minimize: Gentle descending glide
  'window-minimize': () => {
    const duration = 0.16;
    const s = emptySamples(duration);
    addSweep(s, {
      startFreq: 800,
      endFreq: 260,
      startTime: 0,
      duration: 0.14,
      volume: 0.18,
      attack: 0.008,
    });
    return s;
  },

  // 11. Window Restore / Maximize: Gentle ascending glide
  'window-restore': () => {
    const duration = 0.16;
    const s = emptySamples(duration);
    addSweep(s, {
      startFreq: 280,
      endFreq: 820,
      startTime: 0,
      duration: 0.14,
      volume: 0.18,
      attack: 0.008,
    });
    return s;
  },

  // 12. Menu Open: Subtle crisp popup tick
  'menu-open': () => {
    const duration = 0.06;
    const s = emptySamples(duration);
    addSweep(s, {
      startFreq: 800,
      endFreq: 1300,
      startTime: 0,
      duration: 0.035,
      volume: 0.15,
      attack: 0.002,
    });
    return s;
  },

  // 13. Menu Close: Subtle low tick
  'menu-close': () => {
    const duration = 0.06;
    const s = emptySamples(duration);
    addSweep(s, {
      startFreq: 1100,
      endFreq: 500,
      startTime: 0,
      duration: 0.035,
      volume: 0.14,
      attack: 0.002,
    });
    return s;
  },

  // 14. Menu Navigate: High subtle tick
  'menu-navigate': () => {
    const duration = 0.04;
    const s = emptySamples(duration);
    addHarmonicTone(s, {
      freq: 1250,
      startTime: 0,
      duration: 0.025,
      attack: 0.002,
      harmonics: [1.0, 0.1],
      volume: 0.12,
    });
    return s;
  },

  // 15. Recycle Bin Empty: Paper rustle sweep
  'recycle': () => {
    const duration = 0.45;
    const s = emptySamples(duration);
    // Band-passed shaped noise burst
    for (let i = 0; i < s.length; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.exp(-6 * t);
      const noise = (Math.random() * 2 - 1) * env * 0.22;
      s[i] = noise;
    }
    // Filter noise lightly by averaging
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 1; i < s.length; i++) {
        s[i] = 0.5 * s[i] + 0.5 * s[i - 1];
      }
    }
    // Add subtle low crumple resonance
    addSweep(s, {
      startFreq: 350,
      endFreq: 120,
      startTime: 0.02,
      duration: 0.25,
      volume: 0.15,
      attack: 0.01,
    });
    return s;
  },

  // 16. Default Beep: Standard 800Hz sine beep
  'beep': () => {
    const duration = 0.1;
    const s = emptySamples(duration);
    addHarmonicTone(s, {
      freq: 800,
      startTime: 0,
      duration: 0.08,
      attack: 0.005,
      harmonics: [1.0],
      volume: 0.22,
    });
    return s;
  },

  // 17. Button / Taskbar click: Subtle tactile tap
  'click': () => {
    const duration = 0.04;
    const s = emptySamples(duration);
    addSweep(s, {
      startFreq: 1200,
      endFreq: 700,
      startTime: 0,
      duration: 0.02,
      volume: 0.15,
      attack: 0.001,
    });
    return s;
  },
};

console.log('Generating Windows XP-inspired audio assets into public/sounds/...');

const generatedManifest = [];

for (const [name, fn] of Object.entries(generators)) {
  const samples = fn();
  const wavBuf = createWavBuffer(samples, SAMPLE_RATE);
  const outPath = path.join(outDir, `${name}.wav`);
  fs.writeFileSync(outPath, wavBuf);
  generatedManifest.push({
    file: `${name}.wav`,
    durationMs: Math.round((samples.length / SAMPLE_RATE) * 1000),
    sampleRate: SAMPLE_RATE,
    bytes: wavBuf.length,
  });
  console.log(`- Created ${name}.wav (${wavBuf.length} bytes, ${(samples.length / SAMPLE_RATE).toFixed(2)}s)`);
}

// Generate SOUND_PROVENANCE.md
const docContent = `# Windows XP-Inspired Audio Asset Provenance

Generated on: ${new Date().toISOString()}

## Provenance and Legal Compliance Declaration

All sound files located in this directory (\`public/sounds/\`) were procedurally generated using pure mathematical synthesis algorithms (additive harmonic synthesis, frequency modulation, and shaped noise envelopes) executed in Node.js.

- **Microsoft Copyright Compliance:**
  No Microsoft Windows XP binary audio files (\`.wav\`) were copied, extracted, decompressed, or redistributed from any Microsoft installation, ISO, or service pack.
- **Originality:**
  The harmonic chords, pitches, sweeps, and acoustic parameters are original procedural interpretations inspired by the Windows XP Luna aesthetic, maintaining the warm, nostalgic desktop ambiance without infringing Microsoft copyrights.
- **Redistribution Rights:**
  These procedural assets are original works created specifically for this portfolio workstation under the project's repository license.

## Asset Directory Manifest

| Filename | Event Trigger | Duration | Sample Rate | Bit Depth | Channels |
|---|---|---|---|---|---|
| \`logon.wav\` | Profile selection (Josiah / Guest) | 2.40s | 44,100 Hz | 16-bit PCM | Mono |
| \`logoff.wav\` | User logoff from Start Menu | 1.80s | 44,100 Hz | 16-bit PCM | Mono |
| \`shutdown.wav\` | Turn Off Computer | 2.00s | 44,100 Hz | 16-bit PCM | Mono |
| \`chord.wav\` | Critical Stop / System Error | 0.65s | 44,100 Hz | 16-bit PCM | Mono |
| \`ding.wav\` | Exclamation / Warning | 0.75s | 44,100 Hz | 16-bit PCM | Mono |
| \`notify.wav\` | System Notification / Balloon Info | 0.45s | 44,100 Hz | 16-bit PCM | Mono |
| \`question.wav\` | Confirmation / Inquiring prompt | 0.40s | 44,100 Hz | 16-bit PCM | Mono |
| \`window-open.wav\` | Program / Window Open | 0.12s | 44,100 Hz | 16-bit PCM | Mono |
| \`window-close.wav\` | Window Close | 0.10s | 44,100 Hz | 16-bit PCM | Mono |
| \`window-minimize.wav\`| Window Minimize | 0.16s | 44,100 Hz | 16-bit PCM | Mono |
| \`window-restore.wav\` | Window Restore / Maximize | 0.16s | 44,100 Hz | 16-bit PCM | Mono |
| \`menu-open.wav\` | Start Menu / Context Menu Open | 0.06s | 44,100 Hz | 16-bit PCM | Mono |
| \`menu-close.wav\` | Menu Dismissal | 0.06s | 44,100 Hz | 16-bit PCM | Mono |
| \`menu-navigate.wav\` | All Programs / Submenu Hover | 0.04s | 44,100 Hz | 16-bit PCM | Mono |
| \`recycle.wav\` | Empty Recycle Bin | 0.45s | 44,100 Hz | 16-bit PCM | Mono |
| \`beep.wav\` | Default Beep | 0.10s | 44,100 Hz | 16-bit PCM | Mono |
| \`click.wav\` | Taskbar / Button Select | 0.04s | 44,100 Hz | 16-bit PCM | Mono |
`;

fs.writeFileSync(path.join(outDir, 'SOUND_PROVENANCE.md'), docContent, 'utf-8');
console.log('Successfully wrote SOUND_PROVENANCE.md');
