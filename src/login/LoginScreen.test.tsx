// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginScreen } from './LoginScreen';

describe('LoginScreen component', () => {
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

  it('renders all three account tiles with proper labels, initials, and avatars', async () => {
    const onSelect = vi.fn();
    const root = createRoot(container);

    await act(async () => {
      root.render(<LoginScreen onSelectPersona={onSelect} />);
    });

    const heading = container.querySelector('.login-heading');
    expect(heading?.textContent).toBe('Choose an account');

    const tiles = container.querySelectorAll('.login-account-tile');
    expect(tiles).toHaveLength(3);

    // Profile 1: Josiah
    expect(tiles[0]?.querySelector('.login-avatar')?.textContent?.trim()).toBe('JS');
    expect(tiles[0]?.querySelector('.login-account-label')?.textContent?.trim()).toBe('Josiah');

    // Profile 2: Guest
    expect(tiles[1]?.querySelector('.login-avatar')?.textContent?.trim()).toBe('HR');
    expect(tiles[1]?.querySelector('.login-account-label')?.textContent?.trim()).toBe('Guest');
    expect(tiles[1]?.textContent).toContain('HugeRobotics Industries');

    // Profile 3: Standard Portfolio (Legacy HTML Web Experience)
    expect(tiles[2]?.querySelector('.login-avatar')?.textContent?.trim()).toBe('HTML');
    expect(tiles[2]?.querySelector('.login-account-label')?.textContent?.trim()).toBe('Standard Portfolio');
    expect(tiles[2]?.textContent).toContain('Original HTML Web Experience');

    const standardView = container.querySelector<HTMLAnchorElement>('.login-standard-view-link');
    expect(standardView).not.toBeNull();
    expect(standardView?.textContent?.trim()).toBe('Standard View');
    expect(standardView?.getAttribute('href')).toContain('legacy/index.html');

    await act(async () => {
      root.unmount();
    });
  });

  it('places initial focus on the Josiah account tile', async () => {
    const onSelect = vi.fn();
    const root = createRoot(container);

    await act(async () => {
      root.render(<LoginScreen onSelectPersona={onSelect} />);
    });

    const tiles = container.querySelectorAll<HTMLButtonElement>('.login-account-tile');
    expect(document.activeElement).toBe(tiles[0]);

    await act(async () => {
      root.unmount();
    });
  });

  it('activates persona via click and guarantees idempotency against rapid clicks', async () => {
    const onSelect = vi.fn();
    const root = createRoot(container);

    await act(async () => {
      root.render(<LoginScreen onSelectPersona={onSelect} />);
    });

    const tiles = container.querySelectorAll<HTMLButtonElement>('.login-account-tile');

    await act(async () => {
      tiles[0]?.click();
      tiles[0]?.click();
      tiles[1]?.click();
    });

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('personal');

    await act(async () => {
      root.unmount();
    });
  });

  it('activates company persona via click', async () => {
    const onSelect = vi.fn();
    const root = createRoot(container);

    await act(async () => {
      root.render(<LoginScreen onSelectPersona={onSelect} />);
    });

    const tiles = container.querySelectorAll<HTMLButtonElement>('.login-account-tile');

    await act(async () => {
      tiles[1]?.click();
    });

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('company');

    await act(async () => {
      root.unmount();
    });
  });

  it('navigates to legacy HTML portfolio without selecting persona when Standard Portfolio is clicked', async () => {
    const onSelect = vi.fn();
    const root = createRoot(container);

    const originalLocation = window.location;
    const locationMock = { href: '' };
    Object.defineProperty(window, 'location', {
      value: locationMock,
      writable: true,
      configurable: true,
    });

    try {
      await act(async () => {
        root.render(<LoginScreen onSelectPersona={onSelect} />);
      });

      const tiles = container.querySelectorAll<HTMLButtonElement>('.login-account-tile');
      expect(tiles).toHaveLength(3);

      await act(async () => {
        tiles[2]?.click();
      });

      expect(onSelect).not.toHaveBeenCalled();
      expect(locationMock.href).toContain('legacy/index.html');
    } finally {
      Object.defineProperty(window, 'location', {
        value: originalLocation,
        writable: true,
        configurable: true,
      });
      await act(async () => {
        root.unmount();
      });
    }
  });

  it('supports arrow key navigation cycling through all three profiles', async () => {
    const onSelect = vi.fn();
    const root = createRoot(container);

    await act(async () => {
      root.render(<LoginScreen onSelectPersona={onSelect} />);
    });

    const main = container.querySelector<HTMLElement>('.xp-login-screen');
    const tiles = container.querySelectorAll<HTMLButtonElement>('.login-account-tile');

    expect(tiles).toHaveLength(3);
    expect(document.activeElement).toBe(tiles[0]);

    // Down arrow: 0 -> 1 (Guest)
    await act(async () => {
      main?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(document.activeElement).toBe(tiles[1]);

    // Down arrow: 1 -> 2 (Standard Portfolio)
    await act(async () => {
      main?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(document.activeElement).toBe(tiles[2]);

    // Down arrow: 2 -> 0 (Josiah, wraps around)
    await act(async () => {
      main?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(document.activeElement).toBe(tiles[0]);

    // Up arrow: 0 -> 2 (Standard Portfolio, wraps around backward)
    await act(async () => {
      main?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    });
    expect(document.activeElement).toBe(tiles[2]);

    await act(async () => {
      root.unmount();
    });
  });
});
