/**
 * Centralized Windows XP Sound Manager.
 *
 * Manages AudioContext lifecycle, master volume, muting, sound schemes,
 * profile-isolated settings, debounce prevention, authentic uncompressed WAV playback,
 * and fail-safe procedural fallback.
 */

import type { Persona } from '../app/appState';
import { getProfileItem, setProfileItem } from '../os/profiles/profileStorage';
import { SYNTHESIZERS } from './soundSynthesis';
import type { SystemSoundId } from './soundSynthesis';

export type SoundSchemeId = 'windows-original' | 'xp-synthesized' | 'no-sounds' | 'windows-default';

export interface SoundSettings {
  volume: number; // 0.0 to 1.0
  isMuted: boolean;
  soundEnabled: boolean;
  scheme: SoundSchemeId;
}

export interface AudioPlaybackTelemetry {
  soundId: SystemSoundId;
  resolvedFile: string;
  bufferDuration: number;
  audioCtxState: string;
  playbackStartTime: number;
  onendedTime: number | null;
  resolutionReason: 'onended' | 'timeout' | 'immediate' | 'error';
  totalElapsedMs: number;
  requestCount: number;
}

const DEFAULT_SETTINGS: SoundSettings = {
  volume: 0.75,
  isMuted: false,
  soundEnabled: true,
  scheme: 'windows-original',
};

/**
 * Authentic Windows XP system sound mapping.
 * Only events with genuine assigned audio in the default Windows XP sound scheme are mapped.
 */
export const AUTHENTIC_SOUND_MAP: Partial<Record<SystemSoundId, string>> = {
  logon: 'Windows XP Logon Sound.wav',
  logoff: 'Windows XP Logoff Sound.wav',
  startup: 'Windows XP Startup.wav',
  shutdown: 'Windows XP Shutdown.wav',
  chord: 'Windows XP Critical Stop.wav',
  error: 'Windows XP Critical Stop.wav',
  'error-dialog': 'Windows XP Error.wav',
  ding: 'Windows XP Ding.wav',
  warning: 'Windows XP Exclamation.wav',
  exclamation: 'Windows XP Exclamation.wav',
  notify: 'Windows XP Notify.wav',
  information: 'Windows XP Notify.wav',
  balloon: 'Windows XP Balloon.wav',
  'default-sound': 'Windows XP Ding.wav',
  recycle: 'Windows XP Recycle.wav',
  'recycle-bin-empty': 'Windows XP Recycle.wav',
  'menu-command': 'Windows XP Menu Command.wav',
  click: 'Windows XP Menu Command.wav',
  'menu-navigate': 'Windows XP Start.wav',
  'window-minimize': 'Windows XP Minimize.wav',
  'window-restore': 'Windows XP Restore.wav',
  'window-maximize': 'Windows XP Restore.wav',
  beep: 'Windows XP Default.wav',
  'default-beep': 'Windows XP Default.wav',
  // Note: Open Program, Close Program, Menu Popup, Question are unassigned (None) in Windows XP Default scheme
};

/**
 * Standard fallback audio file mapping for public distribution or non-authentic environments.
 */
export const FALLBACK_SOUND_MAP: Partial<Record<SystemSoundId, string>> = {
  logon: 'logon.wav',
  logoff: 'logoff.wav',
  shutdown: 'shutdown.wav',
  beep: 'beep.wav',
  chord: 'chord.wav',
  click: 'click.wav',
  ding: 'ding.wav',
  notify: 'notify.wav',
  recycle: 'recycle.wav',
  'window-close': 'window-close.wav',
  'window-minimize': 'window-minimize.wav',
  'window-open': 'window-open.wav',
  'window-restore': 'window-restore.wav',
  'menu-open': 'menu-open.wav',
  'menu-close': 'menu-close.wav',
  'menu-navigate': 'menu-navigate.wav',
};

type SettingsListener = (settings: SoundSettings) => void;

class SoundManager {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activePersona: Persona | null = null;
  private settings: SoundSettings = { ...DEFAULT_SETTINGS };
  private listeners: Set<SettingsListener> = new Set();
  private lastPlayedTime: Map<string, number> = new Map();
  private isUnlocked = false;

  // Authentic Audio Buffer Cache and State
  private audioBuffers: Map<string, AudioBuffer | null> = new Map();
  private fileAvailability: Map<string, boolean> = new Map();
  private loadingPromises: Map<string, Promise<AudioBuffer | null>> = new Map();
  private activeCompletionPromises: Map<SystemSoundId, Promise<void>> = new Map();

  // Audio Playback Telemetry & Logging
  private playbackTelemetry: AudioPlaybackTelemetry | null = null;
  private soundRequestCounts: Map<SystemSoundId, number> = new Map();
  private soundEventLog: { soundId: SystemSoundId; timestamp: number }[] = [];

  constructor() {
    // Lazy initialization on first user gesture or profile selection
  }

  /**
   * Helper to resolve the correct base path for public assets.
   * If filename starts with 'Windows XP ', loads from authentic directory.
   * Otherwise loads from general sounds directory.
   */
  private getSoundAssetUrl(filename: string): string {
    const rawBase = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/';
    const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
    if (filename.startsWith('Windows XP ')) {
      return `${base}sounds/authentic/${encodeURIComponent(filename)}`;
    }
    return `${base}sounds/${encodeURIComponent(filename)}`;
  }

  /**
   * Initialize settings for a given user persona (Josiah or Guest).
   */
  public initProfile(persona: Persona): void {
    this.activePersona = persona;
    const stored = getProfileItem<SoundSettings>(persona, 'sound_settings', DEFAULT_SETTINGS);

    let resolvedScheme: SoundSchemeId = 'windows-original';
    if (stored.scheme === 'no-sounds') {
      resolvedScheme = 'no-sounds';
    } else if (stored.scheme === 'xp-synthesized') {
      resolvedScheme = 'xp-synthesized';
    } else {
      // Migrate legacy 'windows-default' or undefined to 'windows-original'
      resolvedScheme = 'windows-original';
    }

    this.settings = {
      volume: typeof stored.volume === 'number' ? Math.max(0, Math.min(1, stored.volume)) : DEFAULT_SETTINGS.volume,
      isMuted: Boolean(stored.isMuted),
      soundEnabled: stored.soundEnabled !== false,
      scheme: resolvedScheme,
    };
    this.updateMasterGain();
    this.notifyListeners();

    // Trigger preload of core authentic sounds if audio context is active
    if (this.isUnlocked) {
      this.preloadCoreSounds();
    }
  }

  /**
   * Current active settings.
   */
  public getSettings(): SoundSettings {
    return { ...this.settings };
  }

  /**
   * Subscribe to sound settings changes.
   */
  public subscribe(listener: SettingsListener): () => void {
    this.listeners.add(listener);
    listener(this.getSettings());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    const s = this.getSettings();
    this.listeners.forEach((listener) => {
      try {
        listener(s);
      } catch (err) {
        console.warn('Sound settings listener error:', err);
      }
    });
  }

  private persistSettings(): void {
    if (this.activePersona) {
      setProfileItem(this.activePersona, 'sound_settings', this.settings);
    }
  }

  /**
   * Unlock AudioContext on the first genuine user gesture.
   */
  public unlockAudio(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxClass) return false;

      if (!this.audioCtx) {
        this.audioCtx = new AudioCtxClass();
      }

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }

      if (!this.masterGain && this.audioCtx) {
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.connect(this.audioCtx.destination);
        this.updateMasterGain();
      }

      this.isUnlocked = true;
      this.preloadCoreSounds();
      return true;
    } catch {
      return false;
    }
  }

  private updateMasterGain(): void {
    if (!this.masterGain || !this.audioCtx) return;
    try {
      const targetGain = this.settings.isMuted || !this.settings.soundEnabled || this.settings.scheme === 'no-sounds'
        ? 0
        : this.settings.volume;
      this.masterGain.gain.setValueAtTime(targetGain, this.audioCtx.currentTime);
    } catch {
      // Ignore audio param errors in edge cases
    }
  }

  public setMasterVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.settings.volume = clamped;
    this.updateMasterGain();
    this.persistSettings();
    this.notifyListeners();
  }

  public setMuted(muted: boolean): void {
    this.settings.isMuted = Boolean(muted);
    this.updateMasterGain();
    this.persistSettings();
    this.notifyListeners();
  }

  public toggleMute(): void {
    this.setMuted(!this.settings.isMuted);
  }

  public setSoundEnabled(enabled: boolean): void {
    this.settings.soundEnabled = Boolean(enabled);
    this.updateMasterGain();
    this.persistSettings();
    this.notifyListeners();
  }

  public setSoundScheme(scheme: SoundSchemeId): void {
    if (scheme === 'no-sounds') {
      this.settings.scheme = 'no-sounds';
    } else if (scheme === 'xp-synthesized') {
      this.settings.scheme = 'xp-synthesized';
    } else {
      this.settings.scheme = 'windows-original';
    }
    this.updateMasterGain();
    this.persistSettings();
    this.notifyListeners();
  }

  /**
   * Preload essential authentic Windows XP audio files into memory.
   */
  public preloadCoreSounds(): void {
    if (typeof window === 'undefined') return;
    const coreFiles = [
      'Windows XP Logon Sound.wav',
      'Windows XP Logoff Sound.wav',
      'Windows XP Startup.wav',
      'Windows XP Shutdown.wav',
      'Windows XP Critical Stop.wav',
      'Windows XP Exclamation.wav',
      'Windows XP Error.wav',
      'Windows XP Notify.wav',
      'Windows XP Balloon.wav',
      'Windows XP Ding.wav',
      'Windows XP Recycle.wav',
      'Windows XP Menu Command.wav',
      'Windows XP Minimize.wav',
      'Windows XP Restore.wav',
      'Windows XP Start.wav',
      'Windows XP Default.wav',
    ];
    coreFiles.forEach((file) => {
      this.loadAuthenticSound(file).catch(() => {});
    });
  }

  /**
   * Check whether an authentic sound file is known to be available.
   * Returns:
   *  true  - file verified reachable on the server (HTTP 200 with audio/wav)
   *  false - file confirmed missing/failed (404, HTML SPA fallback, or network error)
   *  undefined - pending verification
   */
  public isSoundFileAvailable(filename: string): boolean | undefined {
    return this.fileAvailability.get(filename);
  }

  /**
   * Check whether the authentic sound scheme as a whole is available.
   * In local development with all 16 WAV files installed, returns true.
   * In public distribution builds where proprietary audio is excluded, returns false.
   */
  public isAuthenticSchemeAvailable(): boolean {
    const coreFiles = Object.values(AUTHENTIC_SOUND_MAP).filter(Boolean) as string[];
    // If any known file has been determined unavailable, the authentic scheme is unavailable
    for (const f of coreFiles) {
      if (this.fileAvailability.get(f) === false) {
        return false;
      }
    }
    return true;
  }

  /**
   * Load and decode an authentic Windows XP WAV file.
   * If the file is missing (404 or SPA HTML), records failure and returns null without falling back to synthesis.
   * Caches successful AudioBuffers without permanently locking in transient AudioContext states.
   */
  public async loadAuthenticSound(filename: string): Promise<AudioBuffer | null> {
    if (this.fileAvailability.get(filename) === false) {
      return null;
    }

    const cached = this.audioBuffers.get(filename);
    if (cached) {
      return cached;
    }

    if (this.loadingPromises.has(filename)) {
      return this.loadingPromises.get(filename)!;
    }

    const loadPromise = (async (): Promise<AudioBuffer | null> => {
      try {
        const url = this.getSoundAssetUrl(filename);
        const resp = await fetch(url);
        const contentType = resp.headers.get('content-type') || '';

        // If file returns 404 or returns SPA index.html fallback, asset is missing
        if (!resp.ok || contentType.includes('text/html')) {
          this.fileAvailability.set(filename, false);
          return null;
        }

        // Asset is confirmed present and served with valid audio MIME type
        this.fileAvailability.set(filename, true);
        const arrayBuffer = await resp.arrayBuffer();

        // Ensure AudioContext is initialized
        if (!this.audioCtx) {
          this.unlockAudio();
        }
        if (!this.audioCtx) {
          // AudioContext not unlocked by user gesture yet; asset availability is still confirmed true
          return null;
        }

        // Clone arrayBuffer for decodeAudioData (which detaches on decode)
        const audioBuffer = await this.audioCtx.decodeAudioData(arrayBuffer.slice(0));
        this.audioBuffers.set(filename, audioBuffer);
        return audioBuffer;
      } catch {
        // If fetch failed completely (network failure)
        if (this.fileAvailability.get(filename) === undefined) {
          this.fileAvailability.set(filename, false);
        }
        return null;
      } finally {
        this.loadingPromises.delete(filename);
      }
    })();

    this.loadingPromises.set(filename, loadPromise);
    return loadPromise;
  }

  /**
   * Play a system sound event.
   *
   * Includes duplicate suppression (debounce per soundId), mute checks,
   * authentic WAV playback with AudioBuffer decoding, and fail-safe handling.
   */
  public playSystemSound(soundId: SystemSoundId): void {
    if (typeof window === 'undefined') return;

    // Check mute / disabled / scheme
    if (!this.settings.soundEnabled || this.settings.isMuted || this.settings.scheme === 'no-sounds') {
      return;
    }

    // Debounce duplicate triggers within 45ms to avoid rerender/double-click echo
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const lastPlayed = this.lastPlayedTime.get(soundId) || 0;
    if (now - lastPlayed < 45) {
      return;
    }
    this.lastPlayedTime.set(soundId, now);
    this.soundEventLog.push({ soundId, timestamp: now });

    try {
      // Ensure audio context is ready
      this.unlockAudio();
      if (!this.audioCtx || !this.masterGain) return;

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }

      // Route based on active sound scheme
      if (this.settings.scheme === 'windows-original' || this.settings.scheme === 'windows-default') {
        const authenticFilename = AUTHENTIC_SOUND_MAP[soundId];
        if (!authenticFilename) {
          // Event has no audio in authentic Windows XP default scheme (e.g., window open/close)
          return;
        }

        const cachedBuffer = this.audioBuffers.get(authenticFilename);
        if (cachedBuffer) {
          this.playAudioBuffer(cachedBuffer);
        } else {
          // Asynchronously load and play once ready; if missing, remains silent (NO synthesized fallback)
          this.loadAuthenticSound(authenticFilename).then((buffer) => {
            if (buffer && this.settings.scheme !== 'no-sounds' && !this.settings.isMuted && this.settings.soundEnabled) {
              this.playAudioBuffer(buffer);
            }
          }).catch(() => {});
        }
      } else if (this.settings.scheme === 'xp-synthesized') {
        const synth = SYNTHESIZERS[soundId];
        if (synth) {
          synth(this.audioCtx, this.masterGain);
        }
      }
    } catch (err) {
      // Audio playback must never crash the UI
      console.warn(`[SoundManager] Could not play sound "${soundId}":`, err);
    }
  }

  /**
   * Internal helper to play a decoded AudioBuffer through the master gain node.
   */
  private playAudioBuffer(buffer: AudioBuffer): void {
    if (!this.audioCtx || !this.masterGain) return;
    try {
      const source = this.audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.masterGain);
      source.start(0);
    } catch (err) {
      console.warn('[SoundManager] playAudioBuffer error:', err);
    }
  }

  /**
   * Play a system sound event and return a Promise that resolves when the audio
   * has finished playing (or immediately if muted/unsupported/silent).
   * Includes duplicate suppression and a safety timeout fallback.
   */
  public playSystemSoundWithCompletion(soundId: SystemSoundId): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve();
    }

    // Check mute / disabled / scheme
    if (!this.settings.soundEnabled || this.settings.isMuted || this.settings.scheme === 'no-sounds') {
      return Promise.resolve();
    }

    // Deduplication: if this sound is already playing with completion, return the existing active Promise
    const existing = this.activeCompletionPromises.get(soundId);
    if (existing) {
      return existing;
    }

    const currentCount = (this.soundRequestCounts.get(soundId) || 0) + 1;
    this.soundRequestCounts.set(soundId, currentCount);

    const promise = this.executePlayWithCompletion(soundId);
    this.activeCompletionPromises.set(soundId, promise);
    promise.finally(() => {
      this.activeCompletionPromises.delete(soundId);
    });
    return promise;
  }

  private async executePlayWithCompletion(soundId: SystemSoundId): Promise<void> {
    try {
      this.unlockAudio();
      if (!this.audioCtx || !this.masterGain) {
        return;
      }

      if (this.audioCtx.state === 'suspended') {
        await Promise.race([
          this.audioCtx.resume().catch(() => {}),
          new Promise<void>((resolve) => setTimeout(resolve, 150)),
        ]);
      }

      if (this.settings.scheme === 'windows-original' || this.settings.scheme === 'windows-default') {
        const authenticFilename = AUTHENTIC_SOUND_MAP[soundId];
        let buffer: AudioBuffer | null = null;
        let resolvedFilename = '';

        if (authenticFilename) {
          buffer = this.audioBuffers.get(authenticFilename) || null;
          if (!buffer) {
            buffer = await this.loadAuthenticSound(authenticFilename);
          }
          if (buffer) {
            resolvedFilename = authenticFilename;
          }
        }

        // If authentic file is missing (e.g., in public distribution build where authentic is purged),
        // try fallback sound asset (e.g. logoff.wav)
        if (!buffer) {
          const fallbackFilename = FALLBACK_SOUND_MAP[soundId];
          if (fallbackFilename) {
            buffer = this.audioBuffers.get(fallbackFilename) || null;
            if (!buffer) {
              buffer = await this.loadAuthenticSound(fallbackFilename);
            }
            if (buffer) {
              resolvedFilename = fallbackFilename;
            }
          }
        }

        if (!buffer) {
          // No audio buffer available; resolve safely without hanging UI
          this.playbackTelemetry = {
            soundId,
            resolvedFile: 'none',
            bufferDuration: 0,
            audioCtxState: this.audioCtx?.state || 'none',
            playbackStartTime: performance.now(),
            onendedTime: null,
            resolutionReason: 'immediate',
            totalElapsedMs: 0,
            requestCount: this.soundRequestCounts.get(soundId) || 1,
          };
          if (typeof window !== 'undefined') {
            (window as unknown as { __SOUND_TELEMETRY__?: AudioPlaybackTelemetry }).__SOUND_TELEMETRY__ = this.playbackTelemetry;
          }
          return;
        }

        // Re-check mute/disabled or autoplay-blocked suspended state before awaiting hardware playback
        if (!this.settings.soundEnabled || this.settings.isMuted || this.audioCtx.state === 'suspended') {
          return;
        }

        const startTime = performance.now();
        const requestCount = this.soundRequestCounts.get(soundId) || 1;

        return new Promise<void>((resolve) => {
          try {
            const source = this.audioCtx!.createBufferSource();
            source.buffer = buffer;
            source.connect(this.masterGain!);

            let settled = false;
            const settle = (reason: 'onended' | 'timeout') => {
              if (!settled) {
                settled = true;
                const endTime = performance.now();
                source.onended = null;
                clearTimeout(timeoutId);

                this.playbackTelemetry = {
                  soundId,
                  resolvedFile: resolvedFilename,
                  bufferDuration: buffer.duration,
                  audioCtxState: this.audioCtx!.state,
                  playbackStartTime: startTime,
                  onendedTime: reason === 'onended' ? endTime : null,
                  resolutionReason: reason,
                  totalElapsedMs: endTime - startTime,
                  requestCount,
                };

                if (typeof window !== 'undefined') {
                  (window as unknown as { __SOUND_TELEMETRY__?: AudioPlaybackTelemetry }).__SOUND_TELEMETRY__ = this.playbackTelemetry;
                }

                resolve();
              }
            };

            source.onended = () => settle('onended');
            // Safety timeout: buffer duration + 350ms, max 4500ms
            const durationMs = Math.ceil((buffer.duration || 2.0) * 1000) + 350;
            const timeoutId = setTimeout(() => settle('timeout'), Math.min(durationMs, 4500));

            source.start(0);
          } catch (err) {
            console.warn(`[SoundManager] playSystemSoundWithCompletion buffer source error:`, err);
            resolve();
          }
        });
      } else if (this.settings.scheme === 'xp-synthesized') {
        const synth = SYNTHESIZERS[soundId];
        if (synth) {
          synth(this.audioCtx, this.masterGain);
          const synthDurationMs = soundId === 'logoff' ? 1200 : (soundId === 'logon' ? 1500 : 500);
          return new Promise<void>((resolve) => {
            setTimeout(resolve, synthDurationMs);
          });
        }
      }
    } catch (err) {
      console.warn(`[SoundManager] playSystemSoundWithCompletion error for "${soundId}":`, err);
    }
  }

  public getPlaybackTelemetry(): AudioPlaybackTelemetry | null {
    return this.playbackTelemetry ? { ...this.playbackTelemetry } : null;
  }

  public getSoundEventLog(): { soundId: SystemSoundId; timestamp: number }[] {
    return [...this.soundEventLog];
  }

  public clearSoundEventLog(): void {
    this.soundEventLog = [];
  }

  /**
   * Reset internal state for test harnesses.
   */
  public __resetForTesting(): void {
    this.audioCtx = null;
    this.masterGain = null;
    this.activePersona = null;
    this.settings = { ...DEFAULT_SETTINGS };
    this.listeners.clear();
    this.lastPlayedTime.clear();
    this.audioBuffers.clear();
    this.fileAvailability.clear();
    this.loadingPromises.clear();
    this.activeCompletionPromises.clear();
    this.playbackTelemetry = null;
    this.soundRequestCounts.clear();
    this.soundEventLog = [];
    this.isUnlocked = false;
  }
}

// Global Singleton Instance
export const soundManager = new SoundManager();

if (typeof window !== 'undefined') {
  (window as unknown as { __SOUND_MANAGER__?: SoundManager }).__SOUND_MANAGER__ = soundManager;
  const handleFirstInteraction = () => {
    soundManager.unlockAudio();
    window.removeEventListener('pointerdown', handleFirstInteraction, true);
    window.removeEventListener('keydown', handleFirstInteraction, true);
  };
  window.addEventListener('pointerdown', handleFirstInteraction, true);
  window.addEventListener('keydown', handleFirstInteraction, true);
}

export function playSystemSound(soundId: SystemSoundId): void {
  soundManager.playSystemSound(soundId);
}

export function playSystemSoundWithCompletion(soundId: SystemSoundId): Promise<void> {
  return soundManager.playSystemSoundWithCompletion(soundId);
}
