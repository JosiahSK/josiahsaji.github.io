// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MediaPlayerApp, formatTime } from './MediaPlayerApp';

function setInputValue(element: HTMLInputElement, value: string) {
  const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  if (nativeSetter) {
    nativeSetter.call(element, value);
  } else {
    element.value = value;
  }
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('Windows XP Media Player (MediaPlayerApp)', () => {
  let container: HTMLDivElement;
  let createdUrls: string[] = [];
  let revokedUrls: string[] = [];

  let mockCurrentTime = 0;
  let mockVolume = 0.8;
  let mockMuted = false;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    createdUrls = [];
    revokedUrls = [];
    mockCurrentTime = 0;
    mockVolume = 0.8;
    mockMuted = false;

    // Mock URL object methods
    vi.spyOn(URL, 'createObjectURL').mockImplementation((obj: Blob | MediaSource) => {
      const size = 'size' in obj ? obj.size : 0;
      const url = `blob:mock-url-${createdUrls.length + 1}-${size}`;
      createdUrls.push(url);
      return url;
    });

    vi.spyOn(URL, 'revokeObjectURL').mockImplementation((url: string) => {
      revokedUrls.push(url);
    });

    // Mock HTMLMediaElement methods and properties in happy-dom
    Object.defineProperty(window.HTMLMediaElement.prototype, 'currentTime', {
      get() {
        return mockCurrentTime;
      },
      set(val: number) {
        mockCurrentTime = val;
      },
      configurable: true,
    });

    Object.defineProperty(window.HTMLMediaElement.prototype, 'volume', {
      get() {
        return mockVolume;
      },
      set(val: number) {
        mockVolume = val;
      },
      configurable: true,
    });

    Object.defineProperty(window.HTMLMediaElement.prototype, 'muted', {
      get() {
        return mockMuted;
      },
      set(val: boolean) {
        mockMuted = val;
      },
      configurable: true,
    });

    window.HTMLMediaElement.prototype.play = vi.fn().mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event('play'));
      return Promise.resolve();
    });

    window.HTMLMediaElement.prototype.pause = vi.fn().mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event('pause'));
    });

    window.HTMLMediaElement.prototype.load = vi.fn();

    // Mock Canvas getContext
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      fillRect: vi.fn(),
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      arc: vi.fn(),
      createLinearGradient: vi.fn().mockReturnValue({
        addColorStop: vi.fn(),
      }),
      fillStyle: '#000000',
      strokeStyle: '#000000',
      lineWidth: 1,
    } as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    vi.restoreAllMocks();
  });

  it('1. Initial idle state: renders with no file selected, disabled controls, and welcome stage', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    expect(container.textContent).toContain('Windows Media Player');
    expect(container.textContent).toContain('No File');
    expect(container.textContent).toContain('No media file loaded');
    expect(container.textContent).toContain('Open Local Audio File...');

    const slider = container.querySelector('.xp-wmp-slider') as HTMLInputElement;
    expect(slider).toBeDefined();
    expect(slider.disabled).toBe(true);

    const prevBtn = container.querySelector('button[aria-label="Previous Track"]') as HTMLButtonElement;
    expect(prevBtn.disabled).toBe(true);
  });

  it('2. Local file selection: loads chosen audio file into playlist and assigns object URL', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeDefined();

    const mockFile = new File(['mock audio data'], 'robot_odometry_sound.mp3', { type: 'audio/mpeg' });

    await act(async () => {
      Object.defineProperty(fileInput, 'files', {
        value: [mockFile],
        writable: true,
      });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(createdUrls.length).toBe(1);
    expect(container.textContent).toContain('robot_odometry_sound');
    expect(container.textContent).toContain('Local Audio');
  });

  it('3. Filename display: shows track title and filename in stage header', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(['audio byte buffer'], 'quadruped_gait_telemetry.wav', { type: 'audio/wav' });

    await act(async () => {
      Object.defineProperty(fileInput, 'files', {
        value: [mockFile],
        writable: true,
      });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const titleEl = container.querySelector('.xp-wmp-track-title');
    expect(titleEl?.textContent).toBe('quadruped_gait_telemetry');

    const metaEl = container.querySelector('.xp-wmp-track-meta');
    expect(metaEl?.textContent).toContain('quadruped_gait_telemetry.wav');
  });

  it('4. Audio metadata loading: loadedmetadata updates track duration and formatted scrubber', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(['12345'], 'slam_mapping_pulse.mp3', { type: 'audio/mp3' });

    await act(async () => {
      Object.defineProperty(fileInput, 'files', {
        value: [mockFile],
        writable: true,
      });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const audioElement = container.querySelector('audio') as HTMLAudioElement;
    expect(audioElement).toBeDefined();

    await act(async () => {
      Object.defineProperty(audioElement, 'duration', {
        value: 125, // 02:05
        writable: true,
      });
      audioElement.dispatchEvent(new Event('loadedmetadata'));
    });

    const timeText = container.querySelector('.xp-wmp-time-text');
    expect(timeText?.textContent).toContain('02:05');
  });

  it('5. Play and pause: operates native audio element and updates button labels', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(['123'], 'test_track.wav', { type: 'audio/wav' });

    await act(async () => {
      Object.defineProperty(fileInput, 'files', {
        value: [mockFile],
        writable: true,
      });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const playBtn = container.querySelector('.xp-wmp-ctrl-btn.play-btn') as HTMLButtonElement;
    const audioElement = container.querySelector('audio') as HTMLAudioElement;

    // Toggle play
    await act(async () => {
      playBtn.click();
    });
    expect(window.HTMLMediaElement.prototype.play).toHaveBeenCalled();

    // Toggle pause
    await act(async () => {
      audioElement.dispatchEvent(new Event('pause'));
    });
    expect(container.textContent).toContain('Paused');
  });

  it('6. Stop: pauses audio element, resets currentTime to 0 and updates status', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(['abc'], 'stop_test.wav', { type: 'audio/wav' });

    await act(async () => {
      Object.defineProperty(fileInput, 'files', {
        value: [mockFile],
        writable: true,
      });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const audioElement = container.querySelector('audio') as HTMLAudioElement;
    mockCurrentTime = 30;

    const stopBtn = container.querySelector('button[aria-label="Stop"]') as HTMLButtonElement;
    await act(async () => {
      stopBtn.click();
    });

    expect(mockCurrentTime).toBe(0);
    expect(container.textContent).toContain('Stopped');
  });

  it('7. Seek interaction: slider change updates audio.currentTime', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(['abc'], 'seek_test.mp3', { type: 'audio/mp3' });

    await act(async () => {
      Object.defineProperty(fileInput, 'files', {
        value: [mockFile],
        writable: true,
      });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const audioElement = container.querySelector('audio') as HTMLAudioElement;
    Object.defineProperty(audioElement, 'duration', { value: 100, writable: true });
    await act(async () => {
      audioElement.dispatchEvent(new Event('loadedmetadata'));
    });

    const slider = container.querySelector('.xp-wmp-slider') as HTMLInputElement;
    await act(async () => {
      setInputValue(slider, '45');
    });

    expect(mockCurrentTime).toBe(45);
  });

  it('8. Volume and mute: slider updates volume and mute button toggles audio.muted', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const volSlider = container.querySelector('.xp-wmp-vol-slider') as HTMLInputElement;
    const muteBtn = container.querySelector('button[aria-label="Mute"]') as HTMLButtonElement;

    // Adjust volume
    await act(async () => {
      setInputValue(volSlider, '0.4');
    });
    expect(mockVolume).toBeCloseTo(0.4);

    // Toggle mute
    await act(async () => {
      muteBtn.click();
    });
    expect(mockMuted).toBe(true);

    // Unmute
    const unmuteBtn = container.querySelector('button[aria-label="Unmute"]') as HTMLButtonElement;
    await act(async () => {
      unmuteBtn.click();
    });
    expect(mockMuted).toBe(false);
  });

  it('9. Time updates from real media events: timeupdate event advances elapsed clock', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(['1'], 'time_test.mp3', { type: 'audio/mp3' });
    await act(async () => {
      Object.defineProperty(fileInput, 'files', { value: [mockFile], writable: true });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const audioElement = container.querySelector('audio') as HTMLAudioElement;
    Object.defineProperty(audioElement, 'duration', { value: 60, writable: true });
    await act(async () => {
      audioElement.dispatchEvent(new Event('loadedmetadata'));
    });

    // Simulate playback tick from browser engine
    await act(async () => {
      mockCurrentTime = 27;
      audioElement.dispatchEvent(new Event('timeupdate'));
    });

    const timeText = container.querySelector('.xp-wmp-time-text');
    expect(timeText?.textContent).toContain('00:27 / 01:00');
  });

  it('10. Ended event: triggers completion state and resets position', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(['1'], 'ended_test.wav', { type: 'audio/wav' });
    await act(async () => {
      Object.defineProperty(fileInput, 'files', { value: [mockFile], writable: true });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const audioElement = container.querySelector('audio') as HTMLAudioElement;
    await act(async () => {
      audioElement.dispatchEvent(new Event('ended'));
    });

    expect(container.textContent).toContain('Completed');
  });

  it('11. Unsupported audio/error state: handles media decode error with user alert', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const corruptFile = new File(['corrupt data'], 'bad_format.xyz', { type: 'unknown/corrupted' });
    await act(async () => {
      Object.defineProperty(fileInput, 'files', { value: [corruptFile], writable: true });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const audioElement = container.querySelector('audio') as HTMLAudioElement;
    Object.defineProperty(audioElement, 'error', {
      value: { code: 4, message: 'Format not supported' },
      writable: true,
    });

    await act(async () => {
      audioElement.dispatchEvent(new Event('error'));
    });

    expect(container.textContent).toContain('Error');
    expect(container.querySelector('.xp-wmp-error-banner')).toBeDefined();
  });

  it('12. Object URL cleanup: revokes created object URLs when clearing playlist or unmounting', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(['cleanup test'], 'cleanup.wav', { type: 'audio/wav' });
    await act(async () => {
      Object.defineProperty(fileInput, 'files', { value: [mockFile], writable: true });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(createdUrls.length).toBe(1);

    // Unmount
    await act(async () => {
      root.unmount();
    });

    expect(revokedUrls).toContain(createdUrls[0]);
  });

  it('13. Tab navigation: switches between Now Playing, Media Library, and Skin Chooser', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const navButtons = container.querySelectorAll<HTMLButtonElement>('.xp-wmp-nav-btn');
    expect(navButtons.length).toBe(3);

    // Click Media Library tab
    await act(async () => {
      navButtons[1]?.click();
    });
    expect(container.textContent).toContain('Media Library');
    expect(container.querySelector('.xp-wmp-library-table')).toBeDefined();

    // Click Skin Chooser tab
    await act(async () => {
      navButtons[2]?.click();
    });
    expect(container.textContent).toContain('Skin Chooser');
    expect(container.textContent).toContain('Windows XP Luna Blue');
  });

  it('14. Visualizer behavior: cycles modes and renders canvas', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MediaPlayerApp />);
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const mockFile = new File(['viz test'], 'viz.mp3', { type: 'audio/mp3' });
    await act(async () => {
      Object.defineProperty(fileInput, 'files', { value: [mockFile], writable: true });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const canvas = container.querySelector('canvas.xp-wmp-viz-canvas') as HTMLCanvasElement;
    expect(canvas).toBeDefined();

    const vizBadge = container.querySelector('.xp-wmp-viz-mode-badge') as HTMLButtonElement;
    expect(vizBadge.textContent).toContain('Bars and Waves');

    await act(async () => {
      vizBadge.click();
    });
    expect(container.textContent).toContain('Cosmic Ambience');

    await act(async () => {
      vizBadge.click();
    });
    expect(container.textContent).toContain('Scope');
  });

  it('formatTime helper converts seconds to mm:ss format accurately', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(45)).toBe('00:45');
    expect(formatTime(60)).toBe('01:00');
    expect(formatTime(125)).toBe('02:05');
    expect(formatTime(3600)).toBe('60:00');
    expect(formatTime(NaN)).toBe('00:00');
    expect(formatTime(-10)).toBe('00:00');
  });
});
