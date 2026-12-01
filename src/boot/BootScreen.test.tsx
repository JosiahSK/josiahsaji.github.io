// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BootScreen } from './BootScreen';

describe('BootScreen component', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  it('completes naturally after the configured duration', async () => {
    const onComplete = vi.fn();
    const root = createRoot(container);

    await act(async () => {
      // 50ms test duration
      root.render(<BootScreen onComplete={onComplete} durationMs={50} />);
    });

    expect(onComplete).not.toHaveBeenCalled();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 70));
    });

    expect(onComplete).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
  });

  it('skips immediately on screen click / tap', async () => {
    const onComplete = vi.fn();
    const root = createRoot(container);

    await act(async () => {
      root.render(<BootScreen onComplete={onComplete} durationMs={2000} />);
    });

    const bootElement = container.querySelector<HTMLElement>('.boot-screen');
    expect(bootElement).not.toBeNull();

    await act(async () => {
      bootElement?.click();
    });

    expect(onComplete).toHaveBeenCalledTimes(1);

    // Repeated clicks should be idempotent
    await act(async () => {
      bootElement?.click();
    });

    expect(onComplete).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
  });

  it('skips on Space key and prevents default scroll behavior', async () => {
    const onComplete = vi.fn();
    const root = createRoot(container);

    await act(async () => {
      root.render(<BootScreen onComplete={onComplete} durationMs={2000} />);
    });

    let defaultPrevented = false;
    const spaceEvent = new KeyboardEvent('keydown', {
      key: ' ',
      code: 'Space',
      bubbles: true,
      cancelable: true,
    });

    await act(async () => {
      window.dispatchEvent(spaceEvent);
      defaultPrevented = spaceEvent.defaultPrevented;
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(defaultPrevented).toBe(true);

    await act(async () => {
      root.unmount();
    });
  });

  it('skips on Escape key', async () => {
    const onComplete = vi.fn();
    const root = createRoot(container);

    await act(async () => {
      root.render(<BootScreen onComplete={onComplete} durationMs={2000} />);
    });

    await act(async () => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
      );
    });

    expect(onComplete).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
  });

  it('handles reduced-motion preference and finishes within 250ms', async () => {
    const onComplete = vi.fn();

    // Mock matchMedia for prefers-reduced-motion
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion: reduce'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const root = createRoot(container);

    await act(async () => {
      // Pass durationMs higher than 250 to verify it caps to <= 250ms
      root.render(<BootScreen onComplete={onComplete} durationMs={500} />);
    });

    expect(onComplete).not.toHaveBeenCalled();

    // After 260ms, it must have completed
    await act(async () => {
      await new Promise((r) => setTimeout(r, 260));
    });

    expect(onComplete).toHaveBeenCalledTimes(1);

    window.matchMedia = originalMatchMedia;
    await act(async () => {
      root.unmount();
    });
  });
});
