// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { soundManager } from '../sound/soundManager';
import { LoggingOffOverlay, WelcomeOverlay } from './LoginTransitions';

describe('Windows XP Login and Logout Transitions', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    soundManager.__resetForTesting();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    soundManager.__resetForTesting();
  });

  describe('WelcomeOverlay component', () => {
    it('renders authentic Windows XP Welcome screen for personal (Josiah) profile', async () => {
      const onComplete = vi.fn();
      const root = createRoot(container);

      await act(async () => {
        root.render(<WelcomeOverlay persona="personal" onComplete={onComplete} durationMs={1000} />);
      });

      const overlay = container.querySelector('.xp-welcome-overlay');
      expect(overlay).not.toBeNull();
      expect(overlay?.getAttribute('role')).toBe('status');
      expect(overlay?.getAttribute('aria-label')).toBe('Welcome Josiah');

      // Check Windows XP branding
      expect(overlay?.querySelector('.xp-welcome-brand-text')?.textContent).toBe('Windows');
      expect(overlay?.querySelector('.xp-welcome-brand-xp')?.textContent).toBe('XP');

      // Check User details
      expect(overlay?.querySelector('.xp-transition-name')?.textContent).toBe('Josiah');
      expect(overlay?.querySelector('.xp-transition-status')?.textContent).toContain('Loading your personal settings');
      expect(overlay?.querySelector('.xp-transition-dots')).not.toBeNull();

      // Check top and bottom bands
      expect(overlay?.querySelector('.xp-welcome-top')).not.toBeNull();
      expect(overlay?.querySelector('.xp-welcome-bottom')).not.toBeNull();

      await act(async () => {
        root.unmount();
      });
    });

    it('renders authentic Windows XP Welcome screen for Guest profile', async () => {
      const onComplete = vi.fn();
      const root = createRoot(container);

      await act(async () => {
        root.render(<WelcomeOverlay persona="company" onComplete={onComplete} durationMs={1000} />);
      });

      const overlay = container.querySelector('.xp-welcome-overlay');
      expect(overlay).not.toBeNull();
      expect(overlay?.getAttribute('aria-label')).toBe('Welcome Guest');
      expect(overlay?.querySelector('.xp-transition-name')?.textContent).toBe('Guest');

      await act(async () => {
        root.unmount();
      });
    });

    it('triggers onComplete callback after specified duration and fade-out', async () => {
      vi.useFakeTimers();
      try {
        const onComplete = vi.fn();
        const root = createRoot(container);

        await act(async () => {
          root.render(<WelcomeOverlay persona="personal" onComplete={onComplete} durationMs={500} />);
        });

        expect(onComplete).not.toHaveBeenCalled();

        // Advance to trigger fade-out (500ms)
        await act(async () => {
          vi.advanceTimersByTime(500);
        });

        const overlay = container.querySelector('.xp-welcome-overlay');
        expect(overlay?.classList.contains('fade-out')).toBe(true);

        // Advance fade duration (350ms)
        await act(async () => {
          vi.advanceTimersByTime(350);
        });

        expect(onComplete).toHaveBeenCalledTimes(1);

        await act(async () => {
          root.unmount();
        });
      } finally {
        vi.useRealTimers();
      }
    });

    it('cleans up timers cleanly on unmount', async () => {
      vi.useFakeTimers();
      try {
        const onComplete = vi.fn();
        const root = createRoot(container);

        await act(async () => {
          root.render(<WelcomeOverlay persona="personal" onComplete={onComplete} durationMs={500} />);
        });

        // Unmount before timer fires
        await act(async () => {
          root.unmount();
        });

        // Advance time past the original timer
        await act(async () => {
          vi.advanceTimersByTime(1000);
        });

        // Should not have been called because component unmounted
        expect(onComplete).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    });
  });

  describe('LoggingOffOverlay component', () => {
    it('renders authentic Windows XP Logging Off screen and updates status text', async () => {
      vi.useFakeTimers();
      try {
        const root = createRoot(container);

        await act(async () => {
          root.render(<LoggingOffOverlay persona="personal" />);
        });

        const overlay = container.querySelector('.xp-logging-off-overlay');
        expect(overlay).not.toBeNull();
        expect(overlay?.getAttribute('role')).toBe('status');
        expect(overlay?.getAttribute('aria-label')).toBe('Logging off Josiah');

        // Initial status
        expect(overlay?.querySelector('.xp-transition-status')?.textContent).toContain('Windows is logging off');

        // Advance past initial timer (450ms)
        await act(async () => {
          vi.advanceTimersByTime(500);
        });

        // Updated status
        expect(overlay?.querySelector('.xp-transition-status')?.textContent).toContain('Saving your settings');
        expect(overlay?.querySelector('.xp-transition-dots')).not.toBeNull();

        await act(async () => {
          root.unmount();
        });
      } finally {
        vi.useRealTimers();
      }
    });

    it('renders authentic Windows XP Logging Off screen for Guest profile', async () => {
      const root = createRoot(container);

      await act(async () => {
        root.render(<LoggingOffOverlay persona="guest" />);
      });

      const overlay = container.querySelector('.xp-logging-off-overlay');
      expect(overlay).not.toBeNull();
      expect(overlay?.getAttribute('aria-label')).toBe('Logging off Guest');
      expect(overlay?.querySelector('.xp-transition-name')?.textContent).toBe('Guest');

      await act(async () => {
        root.unmount();
      });
    });
  });

  describe('soundManager.playSystemSoundWithCompletion', () => {
    it('resolves immediately when muted, disabled, or scheme is no-sounds', async () => {
      soundManager.setMuted(true);
      const mutedPromise = soundManager.playSystemSoundWithCompletion('logoff');
      await expect(mutedPromise).resolves.toBeUndefined();

      soundManager.setMuted(false);
      soundManager.setSoundEnabled(false);
      const disabledPromise = soundManager.playSystemSoundWithCompletion('logoff');
      await expect(disabledPromise).resolves.toBeUndefined();

      soundManager.setSoundEnabled(true);
      soundManager.setSoundScheme('no-sounds');
      const noSoundsPromise = soundManager.playSystemSoundWithCompletion('logoff');
      await expect(noSoundsPromise).resolves.toBeUndefined();
    });

    it('returns the same active Promise when called repeatedly (deduplication)', async () => {
      soundManager.setSoundScheme('xp-synthesized');

      const mockResume = vi.fn().mockResolvedValue(undefined);
      const mockCreateGain = vi.fn().mockReturnValue({
        gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      });
      (window as unknown as { AudioContext: unknown }).AudioContext = class {
        state = 'running';
        currentTime = 0;
        destination = {};
        resume = mockResume;
        createGain = mockCreateGain;
        createOscillator = vi.fn().mockReturnValue({
          type: 'sine',
          frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
          connect: vi.fn(),
          start: vi.fn(),
          stop: vi.fn(),
        });
      };

      const p1 = soundManager.playSystemSoundWithCompletion('logoff');
      const p2 = soundManager.playSystemSoundWithCompletion('logoff');

      // Both calls should return the exact same in-flight Promise
      expect(p1).toBe(p2);

      await p1;
    });

    it('resolves when AudioBufferSourceNode onended fires in windows-original scheme', async () => {
      soundManager.setSoundScheme('windows-original');

      let onendedCallback: (() => void) | null = null;
      const mockBuffer = { duration: 2.037 } as AudioBuffer;

      // Mock AudioContext with createBufferSource
      (window as unknown as { AudioContext: unknown }).AudioContext = class {
        state = 'running';
        currentTime = 0;
        destination = {};
        resume = vi.fn().mockResolvedValue(undefined);
        createGain = vi.fn().mockReturnValue({
          gain: { setValueAtTime: vi.fn() },
          connect: vi.fn(),
        });
        createBufferSource = vi.fn().mockImplementation(() => {
          const src = {
            buffer: null as AudioBuffer | null,
            connect: vi.fn(),
            start: vi.fn(),
            set onended(cb: (() => void) | null) {
              onendedCallback = cb;
            },
            get onended() {
              return onendedCallback;
            },
          };
          return src;
        });
        decodeAudioData = vi.fn().mockResolvedValue(mockBuffer);
      };

      // Mock fetch returning successful audio
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        headers: { get: () => 'audio/wav' },
        arrayBuffer: async () => new ArrayBuffer(100),
      } as unknown as Response);

      let resolved = false;
      const completionPromise = soundManager.playSystemSoundWithCompletion('logoff').then(() => {
        resolved = true;
      });

      // Wait a microtask for load and start
      await new Promise((r) => setTimeout(r, 10));

      expect(resolved).toBe(false);
      expect(onendedCallback).toBeTypeOf('function');

      // Trigger onended (simulating audio completion)
      onendedCallback!();

      await completionPromise;
      expect(resolved).toBe(true);
    });

    it('resolves safely via timeout fallback when audio asset fails to load', async () => {
      soundManager.setSoundScheme('windows-original');

      // Mock fetch 404
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        headers: { get: () => 'text/html' },
      } as unknown as Response);

      // Should resolve safely and not hang
      const promise = soundManager.playSystemSoundWithCompletion('logoff');
      await expect(promise).resolves.toBeUndefined();
    });
  });

  describe('Full App integration: login tile feedback and logout completion flow', () => {
    it('provides immediate active visual feedback on clicked tile upon login', async () => {
      const successfulImporter = vi.fn().mockResolvedValue({});
      const root = createRoot(container);

      await act(async () => {
        root.render(<App themeImporter={successfulImporter} initialBootCompleted={true} />);
      });

      const tiles = container.querySelectorAll<HTMLButtonElement>('.login-account-tile');
      expect(tiles).toHaveLength(3);

      await act(async () => {
        tiles[0]?.click();
      });

      // Shell should be mounted underneath
      expect(container.querySelector('.shell-root')).not.toBeNull();

      // Welcome overlay should be present on top
      const welcome = container.querySelector('.xp-welcome-overlay');
      expect(welcome).not.toBeNull();
      expect(welcome?.textContent).toContain('Josiah');
      expect(welcome?.textContent).toContain('Loading your personal settings');

      await act(async () => {
        root.unmount();
      });
    });

    it('StartMenu Log Off initiates logout transition without unmounting Shell before sound finishes', async () => {
      let resolveSound!: () => void;
      const soundPromise = new Promise<void>((r) => {
        resolveSound = r;
      });

      // Spy on playSystemSoundWithCompletion to control when logoff sound finishes
      const playSpy = vi.spyOn(soundManager, 'playSystemSoundWithCompletion').mockReturnValue(soundPromise);

      const successfulImporter = vi.fn().mockResolvedValue({});
      const root = createRoot(container);

      await act(async () => {
        root.render(<App themeImporter={successfulImporter} initialBootCompleted={true} />);
      });

      // 1. Log in as Josiah
      const tiles = container.querySelectorAll<HTMLButtonElement>('.login-account-tile');
      await act(async () => {
        tiles[0]?.click();
      });

      expect(container.querySelector('.shell-root')).not.toBeNull();

      // 2. Open Start Menu by clicking Start button
      const startButton = container.querySelector<HTMLButtonElement>('.taskbar-start-btn');
      await act(async () => {
        startButton?.click();
      });

      const startMenu = container.querySelector('.shell-start-menu');
      expect(startMenu).not.toBeNull();

      // 3. Click Log Off
      const logOffButton = container.querySelector<HTMLButtonElement>('.start-footer-btn');
      expect(logOffButton?.textContent).toContain('Log Off');

      await act(async () => {
        logOffButton?.click();
      });

      // playSystemSoundWithCompletion('logoff') should have been called
      expect(playSpy).toHaveBeenCalledWith('logoff');

      // Shell should STILL BE IN THE DOM while LoggingOffOverlay is displayed!
      expect(container.querySelector('.shell-root')).not.toBeNull();
      const loggingOffOverlay = container.querySelector('.xp-logging-off-overlay');
      expect(loggingOffOverlay).not.toBeNull();
      expect(loggingOffOverlay?.textContent).toContain('Windows is logging off');

      // Rapid subsequent clicks should not trigger double logoff
      await act(async () => {
        logOffButton?.click();
      });
      expect(playSpy).toHaveBeenCalledTimes(1);

      // 4. Resolve the logoff sound completion
      await act(async () => {
        resolveSound();
        await soundPromise;
      });

      // Now Shell is unmounted, and LoginScreen is mounted
      expect(container.querySelector('.shell-root')).toBeNull();
      expect(container.querySelector('.xp-login-screen')).not.toBeNull();

      // Josiah tile is automatically focused
      const returnedTiles = container.querySelectorAll<HTMLButtonElement>('.login-account-tile');
      expect(document.activeElement).toBe(returnedTiles[0]);

      await act(async () => {
        root.unmount();
      });
    });
  });
});
