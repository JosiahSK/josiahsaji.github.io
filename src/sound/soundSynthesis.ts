/**
 * Real-time Web Audio API Synthesis for Windows XP-inspired System Sounds.
 *
 * 100% Procedural synthesis using native browser oscillators, gain envelopes,
 * filters, and noise buffers. Zero network latency, zero external binary dependencies.
 */

export type SystemSoundId =
  | 'logon'
  | 'logoff'
  | 'startup'
  | 'shutdown'
  | 'chord'           // Critical Stop / Error
  | 'error'           // Alias for chord
  | 'error-dialog'    // Program Error
  | 'ding'            // Exclamation / Warning
  | 'warning'         // Alias for ding
  | 'exclamation'     // Alias for ding
  | 'notify'          // Balloon / Information
  | 'information'     // Alias for notify
  | 'balloon'         // Balloon Popup
  | 'question'        // Inquiring / Confirmation
  | 'window-open'     // App / Window Open
  | 'window-close'    // Window Close
  | 'window-minimize' // Window Minimize
  | 'window-restore'  // Window Restore / Maximize
  | 'window-maximize' // Alias for window-restore
  | 'menu-open'       // Start Menu / Context Menu Open
  | 'menu-close'      // Menu Dismiss
  | 'menu-navigate'   // Hover / Submenu navigation
  | 'menu-command'    // Menu Item Click
  | 'recycle'         // Recycle Bin Empty
  | 'recycle-bin-empty' // Alias for recycle
  | 'beep'            // Default Beep
  | 'default-beep'    // Alias for beep
  | 'default-sound'   // Default sound / ding
  | 'click'           // Taskbar / Button Click
  | 'paint-tool';     // MS Paint tool change

export type SynthFunction = (ctx: AudioContext, dest: AudioNode) => void;

/**
 * Helper to play a harmonic chord/tone.
 */
function playHarmonicChord(
  ctx: AudioContext,
  dest: AudioNode,
  notes: number[],
  startTime: number,
  duration: number,
  volume = 0.2,
  harmonics = [1.0, 0.4, 0.15]
) {
  for (const freq of notes) {
    harmonics.forEach((hVol, hIdx) => {
      const hFreq = freq * (hIdx + 1);
      if (hFreq > 18000) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = hIdx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(hFreq, startTime);

      const peakVol = volume * hVol * (0.5 / notes.length);
      const attack = 0.015;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakVol, startTime + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(dest);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    });
  }
}

/**
 * Helper to play a frequency sweep / chirp.
 */
function playSweep(
  ctx: AudioContext,
  dest: AudioNode,
  startFreq: number,
  endFreq: number,
  startTime: number,
  duration: number,
  volume = 0.18,
  type: OscillatorType = 'sine'
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

  const attack = 0.005;
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(dest);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

// 1. Windows XP-inspired Logon sound: Warm, uplifting 4-chord pentatonic progression
const synthLogon: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  const chords = [
    { t: 0.0, notes: [311.13, 392.00, 466.16], dur: 0.7, vol: 0.28 },     // Eb4, G4, Bb4
    { t: 0.32, notes: [349.23, 415.30, 523.25], dur: 0.7, vol: 0.28 },    // F4, Ab4, C5
    { t: 0.65, notes: [392.00, 466.16, 587.33], dur: 0.8, vol: 0.30 },    // G4, Bb4, D5
    { t: 1.02, notes: [415.30, 523.25, 622.25, 830.61], dur: 1.35, vol: 0.32 }, // Ab4, C5, Eb5, Ab5
  ];
  chords.forEach((c) => {
    playHarmonicChord(ctx, dest, c.notes, t0 + c.t, c.dur, c.vol, [1.0, 0.45, 0.2, 0.05]);
  });
};

// 2. Windows XP-inspired Logoff sound: Descending warm resolution
const synthLogoff: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  const chords = [
    { t: 0.0, notes: [523.25, 659.25], dur: 0.5, vol: 0.26 },            // C5, E5
    { t: 0.25, notes: [440.00, 554.37], dur: 0.5, vol: 0.26 },           // A4, C#5
    { t: 0.52, notes: [392.00, 493.88], dur: 0.6, vol: 0.26 },           // G4, B4
    { t: 0.82, notes: [329.63, 392.00, 523.25], dur: 0.95, vol: 0.28 },  // E4, G4, C5
  ];
  chords.forEach((c) => {
    playHarmonicChord(ctx, dest, c.notes, t0 + c.t, c.dur, c.vol, [1.0, 0.35, 0.12]);
  });
};

// 3. Shutdown: Low warm resolving cadence
const synthShutdown: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  const chords = [
    { t: 0.0, notes: [261.63, 329.63, 392.00], dur: 0.6, vol: 0.26 },   // C4, E4, G4
    { t: 0.35, notes: [220.00, 261.63, 329.63], dur: 0.7, vol: 0.26 },  // A3, C4, E4
    { t: 0.75, notes: [174.61, 220.00, 261.63], dur: 0.8, vol: 0.28 },  // F3, A3, C4
    { t: 1.15, notes: [130.81, 196.00, 261.63], dur: 0.85, vol: 0.30 }, // C3, G3, C4
  ];
  chords.forEach((c) => {
    playHarmonicChord(ctx, dest, c.notes, t0 + c.t, c.dur, c.vol, [1.0, 0.4, 0.1]);
  });
};

// 4. Critical Stop / Error: Classic XP resonant minor chord
const synthChord: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playHarmonicChord(ctx, dest, [261.63, 311.13, 392.00, 523.25], t0, 0.6, 0.28, [1.0, 0.6, 0.35, 0.15]);
};

// 5. Exclamation / Warning: Classic high bell ding
const synthDing: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playHarmonicChord(ctx, dest, [1318.51, 1975.53, 2637.02], t0, 0.7, 0.26, [1.0, 0.5, 0.3, 0.1]);
};

// 6. Information / Balloon notify: Gentle upward two-tone
const synthNotify: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playHarmonicChord(ctx, dest, [783.99], t0, 0.18, 0.24, [1.0, 0.3]);
  playHarmonicChord(ctx, dest, [1046.50], t0 + 0.12, 0.32, 0.26, [1.0, 0.35]);
};

// 7. Question / Confirmation: Gentle inquiring interval
const synthQuestion: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playHarmonicChord(ctx, dest, [659.25], t0, 0.18, 0.22, [1.0, 0.25]);
  playHarmonicChord(ctx, dest, [880.00], t0 + 0.14, 0.24, 0.24, [1.0, 0.3]);
};

// 8. Window Open: Crisp upward swoop
const synthWindowOpen: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playSweep(ctx, dest, 500, 1400, t0, 0.09, 0.16);
  playHarmonicChord(ctx, dest, [1400], t0 + 0.05, 0.06, 0.12, [1.0]);
};

// 9. Window Close: Soft downward click/swoop
const synthWindowClose: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playSweep(ctx, dest, 1200, 450, t0, 0.08, 0.15);
};

// 10. Window Minimize: Gentle descending glide
const synthWindowMinimize: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playSweep(ctx, dest, 800, 260, t0, 0.14, 0.16);
};

// 11. Window Restore / Maximize: Gentle ascending glide
const synthWindowRestore: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playSweep(ctx, dest, 280, 820, t0, 0.14, 0.16);
};

// 12. Menu Open: Subtle crisp popup tick
const synthMenuOpen: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playSweep(ctx, dest, 800, 1300, t0, 0.035, 0.14);
};

// 13. Menu Close: Subtle low tick
const synthMenuClose: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playSweep(ctx, dest, 1100, 500, t0, 0.035, 0.12);
};

// 14. Menu Navigate: High subtle tick
const synthMenuNavigate: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playHarmonicChord(ctx, dest, [1250], t0, 0.025, 0.1, [1.0]);
};

// 15. Recycle Bin Empty: Paper rustle sweep
const synthRecycle: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  const duration = 0.4;
  const sampleRate = ctx.sampleRate || 44100;
  const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
  const channelData = buffer.getChannelData(0);

  for (let i = 0; i < channelData.length; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-6 * t);
    channelData[i] = (Math.random() * 2 - 1) * env * 0.2;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(800, t0);
  filter.frequency.exponentialRampToValueAtTime(300, t0 + duration);
  filter.Q.setValueAtTime(1.5, t0);

  noiseSource.connect(filter);
  filter.connect(dest);

  noiseSource.start(t0);
  noiseSource.stop(t0 + duration + 0.05);

  // Subtle low thud underneath
  playSweep(ctx, dest, 350, 120, t0 + 0.02, 0.22, 0.14);
};

// 16. Default Beep: Standard 800Hz sine beep
const synthBeep: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playHarmonicChord(ctx, dest, [800], t0, 0.08, 0.2, [1.0]);
};

// 17. Button / Taskbar click: Subtle tactile tap
const synthClick: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playSweep(ctx, dest, 1200, 700, t0, 0.02, 0.14);
};

// 18. Paint Tool: Soft wooden tap
const synthPaintTool: SynthFunction = (ctx, dest) => {
  const t0 = ctx.currentTime;
  playHarmonicChord(ctx, dest, [1100], t0, 0.02, 0.12, [1.0, 0.2]);
};

/**
 * Procedural synthesizer functions for each sound event.
 */
export const SYNTHESIZERS: Record<string, SynthFunction> = {
  logon: synthLogon,
  logoff: synthLogoff,
  startup: synthLogon,
  shutdown: synthShutdown,
  chord: synthChord,
  error: synthChord,
  'error-dialog': synthChord,
  ding: synthDing,
  warning: synthDing,
  exclamation: synthDing,
  notify: synthNotify,
  information: synthNotify,
  balloon: synthNotify,
  question: synthQuestion,
  'window-open': synthWindowOpen,
  'window-close': synthWindowClose,
  'window-minimize': synthWindowMinimize,
  'window-restore': synthWindowRestore,
  'window-maximize': synthWindowRestore,
  'menu-open': synthMenuOpen,
  'menu-close': synthMenuClose,
  'menu-navigate': synthMenuNavigate,
  'menu-command': synthClick,
  recycle: synthRecycle,
  'recycle-bin-empty': synthRecycle,
  beep: synthBeep,
  'default-beep': synthBeep,
  'default-sound': synthDing,
  click: synthClick,
  'paint-tool': synthPaintTool,
};
