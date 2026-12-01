import { beforeEach, describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useWindowStore } from '../os/windowStore';
import {
  APP_REGISTRY,
  getAppsForPersona,
  getRegisteredApp,
  launchApp,
} from './appRegistry';
import { XpAppIcon } from './icons/XpAppIcon';
import { resetTestStore } from './testUtils';
import {
  getNextIconIndex,
  getNextMenuIndex,
  resolveFocusRecovery,
  executeFocusRecovery,
  resolveTaskbarItemAction,
} from './shellLogic';
import type { WindowInstance } from '../os/types';

function makeTestWindow(overrides: Partial<WindowInstance> = {}): WindowInstance {
  return {
    id: 'win-1',
    appId: 'test',
    title: 'Test',
    x: 10,
    y: 10,
    width: 400,
    height: 300,
    zIndex: 1,
    isMinimized: false,
    isMaximized: false,
    restoreBounds: null,
    ...overrides,
  };
}

describe('application registry', () => {
  beforeEach(() => {
    resetTestStore();
  });

  it('guarantees all registered app IDs are unique', () => {
    const ids = APP_REGISTRY.map((app) => app.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('guarantees zero registered apps define emoji fallbacks in registry', () => {
    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}]/u;
    for (const app of APP_REGISTRY) {
      expect(app.iconId).toBeDefined();
      expect(app.iconId).not.toMatch(emojiRegex);
      if (app.glyph) {
        expect(app.glyph).not.toMatch(emojiRegex);
      }
    }
  });

  it('guarantees every registered application renders an authentic vector SVG and zero emoji fallbacks', () => {
    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}]/u;
    for (const app of APP_REGISTRY) {
      const markup = renderToStaticMarkup(createElement(XpAppIcon, { id: app.id, size: 32 }));
      expect(markup).toContain('<svg');
      expect(markup).not.toMatch(emojiRegex);
    }
  });

  it('guarantees XpAppIcon never renders emoji fallback text even if fallbackGlyph is provided', () => {
    const markup = renderToStaticMarkup(
      createElement(XpAppIcon, { id: 'non-existent-app-id', size: 16, fallbackGlyph: '📁' })
    );
    expect(markup).toContain('<svg');
    expect(markup).not.toContain('📁');
    expect(markup).not.toContain('<text');
  });

  it('filters apps correctly for personal persona', () => {
    const personalApps = getAppsForPersona('personal');
    const ids = personalApps.map((a) => a.id);
    expect(ids).toContain('projects');
    expect(ids).toContain('resume');
    expect(ids).toContain('about');
    expect(ids).toContain('contact');
    expect(ids).toContain('terminal');
    expect(ids).toContain('github');
    expect(ids).toContain('game');
    expect(ids).not.toContain('services');
    expect(ids).not.toContain('products');
    expect(ids).not.toContain('case-studies');
  });

  it('filters apps correctly for company persona', () => {
    const companyApps = getAppsForPersona('company');
    const ids = companyApps.map((a) => a.id);
    expect(ids).toContain('services');
    expect(ids).toContain('products');
    expect(ids).toContain('case-studies');
    expect(ids).toContain('contact');
    expect(ids).not.toContain('projects');
    expect(ids).not.toContain('resume');
    expect(ids).not.toContain('about');
    expect(ids).not.toContain('terminal');
    expect(ids).not.toContain('github');
    expect(ids).not.toContain('game');
  });

  it('retrieves an app by ID via getRegisteredApp', () => {
    const app = getRegisteredApp('projects');
    expect(app).toBeDefined();
    expect(app?.title).toBe('Projects');
  });

  it('refuses to launch an app not registered for the active persona', () => {
    const result = launchApp('services', 'personal');
    expect(result).toBeNull();
    expect(useWindowStore.getState().windows).toHaveLength(0);
  });

  it('refuses to launch an unknown app ID', () => {
    const result = launchApp('unknown-app', 'personal');
    expect(result).toBeNull();
    expect(useWindowStore.getState().windows).toHaveLength(0);
  });

  it('launches a singleton app and focuses existing window on second launch', () => {
    const firstId = launchApp('projects', 'personal');
    expect(firstId).toBeTruthy();
    expect(useWindowStore.getState().windows).toHaveLength(1);

    const secondId = launchApp('projects', 'personal');
    expect(secondId).toBe(firstId);
    expect(useWindowStore.getState().windows).toHaveLength(1);
    expect(useWindowStore.getState().focusedWindowId).toBe(firstId);
  });

  it('restores a minimized singleton app when launched again', () => {
    const id = launchApp('resume', 'personal');
    expect(id).toBeTruthy();
    if (!id) return;

    useWindowStore.getState().minimizeWindow(id);
    expect(useWindowStore.getState().windows[0]?.isMinimized).toBe(true);

    const secondId = launchApp('resume', 'personal');
    expect(secondId).toBe(id);
    const restored = useWindowStore.getState().windows[0];
    expect(restored?.isMinimized).toBe(false);
    expect(useWindowStore.getState().focusedWindowId).toBe(id);
  });
});

describe('shell logic - taskbar actions', () => {
  it('resolves minimized window click to restore action', () => {
    const win = makeTestWindow({ isMinimized: true });
    expect(resolveTaskbarItemAction(win)).toBe('restore');
  });

  it('resolves visible unfocused window click to focus action', () => {
    const win = makeTestWindow({ isMinimized: false });
    expect(resolveTaskbarItemAction(win, false)).toBe('focus');
  });

  it('resolves visible already focused window click to minimize action', () => {
    const win = makeTestWindow({ isMinimized: false });
    expect(resolveTaskbarItemAction(win, true)).toBe('minimize');
  });

  it('defaults isFocused to false when omitted', () => {
    const win = makeTestWindow({ isMinimized: false });
    expect(resolveTaskbarItemAction(win)).toBe('focus');
  });
});

describe('shell logic - start menu navigation', () => {
  it('navigates ArrowDown with wrapping', () => {
    expect(getNextMenuIndex(0, 3, 'ArrowDown')).toBe(1);
    expect(getNextMenuIndex(2, 3, 'ArrowDown')).toBe(0);
    expect(getNextMenuIndex(-1, 3, 'ArrowDown')).toBe(0);
  });

  it('navigates ArrowUp with wrapping', () => {
    expect(getNextMenuIndex(1, 3, 'ArrowUp')).toBe(0);
    expect(getNextMenuIndex(0, 3, 'ArrowUp')).toBe(2);
    expect(getNextMenuIndex(-1, 3, 'ArrowUp')).toBe(2);
  });

  it('navigates Home and End directly to extremes', () => {
    expect(getNextMenuIndex(1, 5, 'Home')).toBe(0);
    expect(getNextMenuIndex(1, 5, 'End')).toBe(4);
  });

  it('handles empty menu gracefully', () => {
    expect(getNextMenuIndex(0, 0, 'ArrowDown')).toBe(-1);
  });
});

describe('shell logic - desktop icons navigation', () => {
  it('navigates ArrowRight and ArrowDown forward with wrapping', () => {
    expect(getNextIconIndex(0, 4, 'ArrowRight')).toBe(1);
    expect(getNextIconIndex(3, 4, 'ArrowRight')).toBe(0);
    expect(getNextIconIndex(1, 4, 'ArrowDown')).toBe(2);
    expect(getNextIconIndex(-1, 4, 'ArrowRight')).toBe(0);
  });

  it('navigates ArrowLeft and ArrowUp backward with wrapping', () => {
    expect(getNextIconIndex(2, 4, 'ArrowLeft')).toBe(1);
    expect(getNextIconIndex(0, 4, 'ArrowLeft')).toBe(3);
    expect(getNextIconIndex(2, 4, 'ArrowUp')).toBe(1);
    expect(getNextIconIndex(-1, 4, 'ArrowUp')).toBe(3);
  });

  it('handles empty icons gracefully', () => {
    expect(getNextIconIndex(0, 0, 'ArrowRight')).toBe(-1);
  });
});

describe('shell logic - focus recovery after closing a window', () => {
  it('moves focus to the remaining visible window when another visible window remains', () => {
    const win1 = makeTestWindow({ id: 'win-1', zIndex: 1, isMinimized: false });
    const win2 = makeTestWindow({ id: 'win-2', zIndex: 2, isMinimized: false });
    const action = resolveFocusRecovery({
      closedWindowId: 'win-2',
      closedAppId: 'about',
      remainingWindows: [win1],
      originatingLauncher: { source: 'desktop', appId: 'about' },
      hasDesktopIcon: () => true,
    });
    expect(action).toEqual({ type: 'window', windowId: 'win-1' });
  });

  it('selects the highest z-index visible window when multiple visible windows remain', () => {
    const win1 = makeTestWindow({ id: 'win-1', zIndex: 1, isMinimized: false });
    const win3 = makeTestWindow({ id: 'win-3', zIndex: 3, isMinimized: false });
    const action = resolveFocusRecovery({
      closedWindowId: 'win-2',
      closedAppId: 'about',
      remainingWindows: [win1, win3],
      originatingLauncher: { source: 'desktop', appId: 'about' },
      hasDesktopIcon: () => true,
    });
    expect(action).toEqual({ type: 'window', windowId: 'win-3' });
  });

  it('returns focus to originating desktop launcher when no visible window remains', () => {
    const action = resolveFocusRecovery({
      closedWindowId: 'win-1',
      closedAppId: 'projects',
      remainingWindows: [],
      originatingLauncher: { source: 'desktop', appId: 'projects' },
      hasDesktopIcon: (appId) => appId === 'projects',
    });
    expect(action).toEqual({ type: 'desktop-launcher', appId: 'projects' });
  });

  it('falls back to Start button when closed window was launched through StartMenu', () => {
    const action = resolveFocusRecovery({
      closedWindowId: 'win-1',
      closedAppId: 'resume',
      remainingWindows: [],
      originatingLauncher: { source: 'start-menu', appId: 'resume' },
      hasDesktopIcon: () => true,
    });
    expect(action).toEqual({ type: 'start-button' });
  });

  it('falls back to Start button when originating desktop launcher is no longer available', () => {
    const action = resolveFocusRecovery({
      closedWindowId: 'win-1',
      closedAppId: 'image-viewer',
      remainingWindows: [],
      originatingLauncher: { source: 'desktop', appId: 'image-viewer' },
      hasDesktopIcon: () => false, // not on desktop
    });
    expect(action).toEqual({ type: 'start-button' });
  });

  it('treats remaining minimized windows as not visible and recovers to launcher', () => {
    const minimizedWin = makeTestWindow({ id: 'win-min', zIndex: 1, isMinimized: true });
    const action = resolveFocusRecovery({
      closedWindowId: 'win-1',
      closedAppId: 'projects',
      remainingWindows: [minimizedWin],
      originatingLauncher: { source: 'desktop', appId: 'projects' },
      hasDesktopIcon: () => true,
    });
    expect(action).toEqual({ type: 'desktop-launcher', appId: 'projects' });
  });

  it('executes DOM focus recovery to the window container element, not to any child control', () => {
    let focusedElement: unknown = null;
    const mockFocus = function (this: unknown) {
      focusedElement = this;
    };

    // The window container is the top-level .window-shell element (tabIndex={-1}).
    const mockWindowContainer = { focus: mockFocus };
    const mockDesktopBtn = { focus: mockFocus, 'data-app-id': 'projects' };
    const mockStartBtn = { focus: mockFocus, className: 'taskbar-start-btn' };

    const originalDocument = globalThis.document;
    try {
      (globalThis as unknown as Record<string, unknown>).document = {
        querySelector: (selector: string) => {
          if (selector.includes('.window-shell[data-window-id="win-1"]')) return mockWindowContainer;
          if (selector.includes('data-app-id="projects"')) return mockDesktopBtn;
          if (selector.includes('taskbar-start-btn')) return mockStartBtn;
          return null;
        },
      };

      // 1. Recover to window container — never to Close button or any child
      const winSuccess = executeFocusRecovery({ type: 'window', windowId: 'win-1' });
      expect(winSuccess).toBe(true);
      expect(focusedElement).toBe(mockWindowContainer);

      // 2. Recover to desktop launcher
      const deskSuccess = executeFocusRecovery({ type: 'desktop-launcher', appId: 'projects' });
      expect(deskSuccess).toBe(true);
      expect(focusedElement).toBe(mockDesktopBtn);

      // 3. Recover to start button
      const startSuccess = executeFocusRecovery({ type: 'start-button' });
      expect(startSuccess).toBe(true);
      expect(focusedElement).toBe(mockStartBtn);
    } finally {
      (globalThis as unknown as Record<string, unknown>).document = originalDocument;
    }
  });

  it('launches shared shell folders and Recruiter Mode across both personal and company personas and records requested project slug', () => {
    expect(launchApp('my-documents', 'company')).not.toBeNull();
    expect(launchApp('system-info', 'company')).not.toBeNull();
    expect(launchApp('recruiter-mode', 'company')).not.toBeNull();
    expect(launchApp('recruiter-mode', 'personal')).not.toBeNull();

    useWindowStore.getState().requestProjectDetail('tilling-robot');
    expect(useWindowStore.getState().requestedProjectSlug).toBe('tilling-robot');
    useWindowStore.getState().requestProjectDetail(null);
    expect(useWindowStore.getState().requestedProjectSlug).toBeNull();
  });
});
