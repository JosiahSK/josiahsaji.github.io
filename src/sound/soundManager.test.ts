// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { soundManager, playSystemSound, AUTHENTIC_SOUND_MAP } from './soundManager';
import type { SoundSettings } from './soundManager';
import { SYNTHESIZERS } from './soundSynthesis';
import type { SystemSoundId } from './soundSynthesis';
import { getProfileItem, setProfileItem } from '../os/profiles/profileStorage';

describe('SoundManager', () => {
  beforeEach(() => {
    soundManager.__resetForTesting();
    vi.clearAllMocks();
  });

  it('initializes with default sound settings (windows-original authentic)', () => {
    const settings = soundManager.getSettings();
    expect(settings.volume).toBe(0.75);
    expect(settings.isMuted).toBe(false);
    expect(settings.soundEnabled).toBe(true);
    expect(settings.scheme).toBe('windows-original');
  });

  it('allows master volume adjustment within [0.0, 1.0]', () => {
    soundManager.setMasterVolume(0.5);
    expect(soundManager.getSettings().volume).toBe(0.5);

    // Clamps out of range values
    soundManager.setMasterVolume(1.5);
    expect(soundManager.getSettings().volume).toBe(1.0);

    soundManager.setMasterVolume(-0.2);
    expect(soundManager.getSettings().volume).toBe(0.0);
  });

  it('toggles and sets mute correctly', () => {
    expect(soundManager.getSettings().isMuted).toBe(false);
    soundManager.setMuted(true);
    expect(soundManager.getSettings().isMuted).toBe(true);
    soundManager.toggleMute();
    expect(soundManager.getSettings().isMuted).toBe(false);
  });

  it('switches sound schemes between windows-original, xp-synthesized, and no-sounds', () => {
    soundManager.setSoundScheme('no-sounds');
    expect(soundManager.getSettings().scheme).toBe('no-sounds');

    soundManager.setSoundScheme('xp-synthesized');
    expect(soundManager.getSettings().scheme).toBe('xp-synthesized');

    soundManager.setSoundScheme('windows-original');
    expect(soundManager.getSettings().scheme).toBe('windows-original');
  });

  it('notifies subscribers upon settings change', () => {
    const listener = vi.fn();
    const unsubscribe = soundManager.subscribe(listener);

    // Listener is called immediately upon subscribing
    expect(listener).toHaveBeenCalledTimes(1);

    soundManager.setMasterVolume(0.9);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener.mock.calls[1]![0].volume).toBe(0.9);

    unsubscribe();
    soundManager.setMasterVolume(0.4);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('persists and restores profile-isolated sound preferences', () => {
    // Set settings for Josiah profile
    soundManager.initProfile('josiah');
    soundManager.setMasterVolume(0.42);
    soundManager.setSoundScheme('no-sounds');

    // Verify stored in profileStorage
    const storedJosiah = getProfileItem<Partial<SoundSettings>>('josiah', 'sound_settings', { volume: 0 });
    expect(storedJosiah.volume).toBe(0.42);
    expect(storedJosiah.scheme).toBe('no-sounds');

    // Switch to Guest profile — Guest should have independent default settings
    soundManager.initProfile('guest');
    expect(soundManager.getSettings().volume).toBe(0.75);
    expect(soundManager.getSettings().scheme).toBe('windows-original');

    // Switch back to Josiah profile — settings restored
    soundManager.initProfile('josiah');
    expect(soundManager.getSettings().volume).toBe(0.42);
    expect(soundManager.getSettings().scheme).toBe('no-sounds');
  });

  it('suppresses audio playback when muted, disabled, or scheme is no-sounds', () => {
    soundManager.setSoundScheme('xp-synthesized');
    const synthSpy = vi.spyOn(SYNTHESIZERS, 'logon');

    // Setup mock AudioContext
    const mockResume = vi.fn().mockResolvedValue(undefined);
    const mockCreateGain = vi.fn().mockReturnValue({
      gain: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
    });
    (window as unknown as { AudioContext: unknown }).AudioContext = class {
      state = 'running';
      currentTime = 0;
      destination = {};
      resume = mockResume;
      createGain = mockCreateGain;
    };

    // 1. Suppressed when isMuted = true
    soundManager.setMuted(true);
    soundManager.playSystemSound('logon');
    expect(synthSpy).not.toHaveBeenCalled();

    // 2. Suppressed when soundEnabled = false
    soundManager.setMuted(false);
    soundManager.setSoundEnabled(false);
    soundManager.playSystemSound('logon');
    expect(synthSpy).not.toHaveBeenCalled();

    // 3. Suppressed when scheme = 'no-sounds'
    soundManager.setSoundEnabled(true);
    soundManager.setSoundScheme('no-sounds');
    soundManager.playSystemSound('logon');
    expect(synthSpy).not.toHaveBeenCalled();
  });

  it('debounces rapid duplicate triggers of the same sound to prevent echo', () => {
    soundManager.setSoundScheme('xp-synthesized');
    const synthSpy = vi.spyOn(SYNTHESIZERS, 'click');

    (window as unknown as { AudioContext: unknown }).AudioContext = class {
      state = 'running';
      currentTime = 0;
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      createGain = vi.fn().mockReturnValue({
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      });
      createOscillator = vi.fn().mockReturnValue({
        type: 'sine',
        frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      });
    };

    // Play once
    playSystemSound('click');
    expect(synthSpy).toHaveBeenCalledTimes(1);

    // Play immediately again (within debounce window) -> debounced
    playSystemSound('click');
    expect(synthSpy).toHaveBeenCalledTimes(1);
  });

  it('does not suppress different legitimate sounds triggered within the same interval', () => {
    soundManager.setSoundScheme('xp-synthesized');
    const clickSpy = vi.spyOn(SYNTHESIZERS, 'click');
    const openSpy = vi.spyOn(SYNTHESIZERS, 'window-open');

    (window as unknown as { AudioContext: unknown }).AudioContext = class {
      state = 'running';
      currentTime = 0;
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      createGain = vi.fn().mockReturnValue({
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      });
      createOscillator = vi.fn().mockReturnValue({
        type: 'sine',
        frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      });
    };

    // Trigger two distinct sound IDs in rapid succession
    playSystemSound('click');
    playSystemSound('window-open');

    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenCalledTimes(1);
  });

  it('handles missing AudioContext or headless environment without throwing', () => {
    // Delete AudioContext to simulate headless or unsupported browser
    // @ts-expect-error test override
    delete window.AudioContext;

    expect(() => {
      soundManager.unlockAudio();
      soundManager.playSystemSound('window-open');
    }).not.toThrow();
  });

  it('does not fall back to synthesized audio when authentic file is missing', async () => {
    soundManager.setSoundScheme('windows-original');
    const synthLogonSpy = vi.spyOn(SYNTHESIZERS, 'logon');

    // Simulate fetch 404 for authentic sound file
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    } as Response);

    await soundManager.loadAuthenticSound('Windows XP Logon Sound.wav');
    expect(soundManager.isSoundFileAvailable('Windows XP Logon Sound.wav')).toBe(false);

    // Play sound under windows-original scheme
    soundManager.playSystemSound('logon');

    // Synthesizer must NOT be called (no silent fallback to synthesis under authentic scheme)
    expect(synthLogonSpy).not.toHaveBeenCalled();
  });

  it('caches missing authentic audio status without firing repeated 404 fetches', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      headers: new Headers(),
    } as unknown as Response);
    global.fetch = fetchMock;

    await soundManager.loadAuthenticSound('Windows XP Menu Command.wav');
    await soundManager.loadAuthenticSound('Windows XP Menu Command.wav');

    expect(soundManager.isSoundFileAvailable('Windows XP Menu Command.wav')).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('resolves playSystemSoundWithCompletion without hanging when AudioContext.resume remains pending', async () => {
    soundManager.setSoundScheme('windows-original');
    (window as unknown as { AudioContext: unknown }).AudioContext = class {
      state = 'suspended';
      currentTime = 0;
      destination = {};
      resume = vi.fn(() => new Promise<void>(() => {}));
      createGain = vi.fn().mockReturnValue({
        gain: { setValueAtTime: vi.fn() },
        connect: vi.fn(),
      });
    };
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      headers: new Headers(),
    } as unknown as Response);

    const start = Date.now();
    await soundManager.playSystemSoundWithCompletion('logoff');
    expect(Date.now() - start).toBeLessThan(1000);
  });
});
