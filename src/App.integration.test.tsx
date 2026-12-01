// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { LOGIN_HEADING } from './app/appState';
import { BOOT_COMPLETED_KEY, clearBootSession } from './app/bootSession';

describe('App lifecycle & live integration', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    clearBootSession();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  it('Section 9.5: Live App integration test - handles XP.css import rejection gracefully and renders Login', async () => {
    // 1. Mock the XP.css dynamic import so that it rejects with an error
    let rejectTheme!: (err: Error) => void;
    const themePromise = new Promise((_, rej) => {
      rejectTheme = rej;
    });
    const failingImporter = vi.fn().mockReturnValue(themePromise);
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    // 2. Render the live App and drive the Boot completion or skip transition
    const root = createRoot(container);

    await act(async () => {
      // Use very short boot duration (10ms) so boot settles rapidly
      root.render(<App themeImporter={failingImporter} bootDurationMs={10} />);
    });

    // Check that BootScreen was mounted initially
    expect(container.querySelector('.boot-screen')).not.toBeNull();

    // Fast-forward or trigger click to skip Boot
    await act(async () => {
      const bootScreen = container.querySelector<HTMLElement>('.boot-screen');
      bootScreen?.click();
    });

    // Wait for theme-loading attempt to settle
    await act(async () => {
      rejectTheme(new Error('Network error: Failed to fetch XP.css stylesheet'));
      try {
        await themePromise;
      } catch {
        // Expected rejection
      }
    });

    // 3. Confirm that the failing importer was called
    expect(failingImporter).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalled();

    // 4. Confirm that Login renders with the heading 'Choose an account'
    const heading = container.querySelector('.login-heading');
    expect(heading).not.toBeNull();
    expect(heading?.textContent).toBe(LOGIN_HEADING);
    expect(heading?.textContent).toBe('Choose an account');

    // 5. Confirm that all three account tiles and the Standard View link remain available
    const tiles = container.querySelectorAll('.login-account-tile');
    expect(tiles).toHaveLength(3);
    expect(tiles[0]?.textContent).toContain('Josiah');
    expect(tiles[1]?.textContent).toContain('HugeRobotics Industries');
    expect(tiles[2]?.textContent).toContain('Standard Portfolio');

    const standardViewLink = container.querySelector<HTMLAnchorElement>('.login-standard-view-link');
    expect(standardViewLink).not.toBeNull();
    expect(standardViewLink?.textContent).toContain('Standard View');
    expect(standardViewLink?.getAttribute('href')).toContain('legacy/index.html');

    // 6. Confirm that the rejected import did not leave the application in THEME_LOADING
    // (LoginScreen is mounted, not stuck in null/loading)
    expect(container.querySelector('.login-screen')).not.toBeNull();

    // 7. Confirm that no uncaught error prevents interaction with Login: clicking Josiah mounts Shell
    await act(async () => {
      const josiahTile = tiles[0] as HTMLElement;
      josiahTile.click();
    });

    // Shell should be mounted with personal persona
    expect(container.querySelector('.shell-root')).not.toBeNull();
    expect(container.querySelector('.desktop-icon-btn')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('bypasses Boot sequence when boot session flag is already set', async () => {
    // Set session flag
    sessionStorage.setItem(BOOT_COMPLETED_KEY, 'true');

    let resolveTheme: () => void;
    const themePromise = new Promise<void>((r) => {
      resolveTheme = r;
    });
    const successfulImporter = vi.fn().mockReturnValue(themePromise);
    const root = createRoot(container);

    await act(async () => {
      root.render(<App themeImporter={successfulImporter} />);
    });

    // BootScreen should never be mounted
    expect(container.querySelector('.boot-screen')).toBeNull();

    // Settle theme import inside act
    await act(async () => {
      resolveTheme!();
      await themePromise;
    });

    // Should be at LoginScreen directly
    expect(container.querySelector('.login-screen')).not.toBeNull();
    expect(container.querySelector('.login-heading')?.textContent).toBe('Choose an account');

    await act(async () => {
      root.unmount();
    });
  });

  it('selects company persona and transitions to Desktop when HugeRobotics account is activated', async () => {
    let resolveTheme: () => void;
    const themePromise = new Promise<void>((r) => {
      resolveTheme = r;
    });
    const successfulImporter = vi.fn().mockReturnValue(themePromise);
    const root = createRoot(container);

    await act(async () => {
      // Start directly with initialBootCompleted to test Login -> Desktop transition
      root.render(<App themeImporter={successfulImporter} initialBootCompleted={true} />);
    });

    await act(async () => {
      resolveTheme!();
      await themePromise;
    });

    const companyTile = container.querySelectorAll<HTMLElement>('.login-account-tile')[1];
    expect(companyTile?.textContent).toContain('HugeRobotics Industries');

    await act(async () => {
      companyTile?.click();
    });

    // Shell should be mounted with company persona
    const shellRoot = container.querySelector('.shell-root');
    expect(shellRoot).not.toBeNull();

    // Check company persona apps (Services, Products, Case Studies)
    const iconButtons = Array.from(container.querySelectorAll('.desktop-icon-btn'));
    const iconLabels = iconButtons.map((b) => b.getAttribute('aria-label'));
    expect(iconLabels).toContain('Services');
    expect(iconLabels).toContain('Products');
    expect(iconLabels).toContain('Case Studies');
    expect(iconLabels).not.toContain('Projects'); // Projects is personal only

    await act(async () => {
      root.unmount();
    });
  });

  it('places initial Login focus on the first account tile (Josiah)', async () => {
    let resolveTheme: () => void;
    const themePromise = new Promise<void>((r) => {
      resolveTheme = r;
    });
    const successfulImporter = vi.fn().mockReturnValue(themePromise);
    const root = createRoot(container);

    await act(async () => {
      root.render(<App themeImporter={successfulImporter} initialBootCompleted={true} />);
    });

    await act(async () => {
      resolveTheme!();
      await themePromise;
    });

    const firstTile = container.querySelectorAll<HTMLElement>('.login-account-tile')[0];
    expect(document.activeElement).toBe(firstTile);

    await act(async () => {
      root.unmount();
    });
  });
});
