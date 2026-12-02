import { soundManager } from '../../../sound/soundManager';
import type { PinballSoundEvent } from './types';

function getAudioContextConstructor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: new () => AudioContext;
    webkitAudioContext?: new () => AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export class PinballAudio {
  private ctx: AudioContext | null = null;
  private localEnabled = true;
  private lastBumperAt = 0;

  public setEnabled(enabled: boolean): void {
    this.localEnabled = enabled;
  }

  public isEnabled(): boolean {
    return this.localEnabled;
  }

  public unlock(): void {
    soundManager.unlockAudio();
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.localEnabled) return null;
    const settings = soundManager.getSettings();
    if (settings.isMuted || !settings.soundEnabled || settings.scheme === 'no-sounds') {
      return null;
    }
    if (!this.ctx) {
      const Ctor = getAudioContextConstructor();
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getVolume(): number {
    const settings = soundManager.getSettings();
    return Math.max(0.05, Math.min(0.85, (settings.volume ?? 0.6) * 0.35));
  }

  public play(event: PinballSoundEvent): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = this.getVolume();

    switch (event.type) {
      case 'flipper': {
        this.tone(ctx, now, 185, 95, 0.055, 'triangle', vol * 0.8);
        break;
      }
      case 'bumper': {
        const ms = performance.now();
        if (ms - this.lastBumperAt < 28) return;
        this.lastBumperAt = ms;
        const pitches = [440, 523.25, 659.25, 587.33];
        const base = pitches[event.pitchIndex % pitches.length] ?? 523.25;
        this.tone(ctx, now, base, base * 1.4, 0.11, 'sine', vol);
        break;
      }
      case 'slingshot': {
        this.tone(ctx, now, 310, 175, 0.08, 'sawtooth', vol * 0.55);
        break;
      }
      case 'target': {
        this.tone(ctx, now, 698.46, 880, 0.09, 'triangle', vol * 0.75);
        if (event.bankCompleted) {
          this.tone(ctx, now + 0.07, 880, 1046.5, 0.14, 'sine', vol * 0.9);
          this.tone(ctx, now + 0.14, 1046.5, 1318.5, 0.18, 'sine', vol * 0.9);
        }
        break;
      }
      case 'lane': {
        this.tone(ctx, now, 587.33, 783.99, 0.09, 'sine', vol * 0.7);
        if (event.setCompleted) {
          this.tone(ctx, now + 0.08, 783.99, 1174.66, 0.18, 'triangle', vol * 0.85);
        }
        break;
      }
      case 'launch': {
        this.tone(ctx, now, 130, 420 + event.charge * 180, 0.16, 'sawtooth', vol * 0.65);
        break;
      }
      case 'start': {
        this.tone(ctx, now, 440, 554.37, 0.1, 'triangle', vol * 0.7);
        this.tone(ctx, now + 0.08, 659.25, 880, 0.14, 'triangle', vol * 0.75);
        break;
      }
      case 'drain': {
        this.tone(ctx, now, 330, 130, 0.28, 'sawtooth', vol * 0.6);
        break;
      }
      case 'game-over': {
        this.tone(ctx, now, 392, 349.23, 0.16, 'triangle', vol * 0.65);
        this.tone(ctx, now + 0.16, 349.23, 261.63, 0.24, 'triangle', vol * 0.65);
        this.tone(ctx, now + 0.38, 261.63, 196, 0.34, 'sine', vol * 0.65);
        break;
      }
    }
  }

  private tone(
    ctx: AudioContext,
    startTime: number,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, startTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(Math.max(0.001, peakGain), startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    } catch {
      // Ignore oscillator scheduling issues in restricted environments
    }
  }

  public dispose(): void {
    if (this.ctx) {
      const ctx = this.ctx;
      this.ctx = null;
      if (ctx.state !== 'closed') {
        void ctx.close().catch(() => {});
      }
    }
  }
}
