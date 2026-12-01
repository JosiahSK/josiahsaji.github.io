import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { WindowInstance } from '../os/types';
import { getAppsForPersona } from './appRegistry';
import type { RegisteredApp } from './appRegistry';
import { DesktopIcons } from './DesktopIcons';
import { Shell } from './Shell';
import { StartMenu } from './StartMenu';
import { TaskbarView } from './Taskbar';

function makeWindow(overrides: Partial<WindowInstance> = {}): WindowInstance {
  return {
    id: 'test-win-1',
    appId: 'projects',
    title: 'Projects',
    x: 50,
    y: 50,
    width: 600,
    height: 400,
    zIndex: 1,
    isMinimized: false,
    isMaximized: false,
    restoreBounds: null,
    ...overrides,
  };
}

describe('shell presentational rendering & ARIA contracts', () => {
  const dummyApp: RegisteredApp = {
    id: 'projects',
    title: 'Projects',
    component: () => null,
    personas: ['personal'],
    onDesktop: true,
    inStartMenu: true,
    iconId: 'projects',
    glyph: 'projects',
  };
  const appsRecord: Record<string, RegisteredApp> = { projects: dummyApp };

  it('renders TaskbarView Start button with proper ARIA attributes', () => {
    const markupClosed = renderToStaticMarkup(
      createElement(TaskbarView, {
        windows: [],
        focusedWindowId: null,
        apps: appsRecord,
        isStartOpen: false,
        onToggleStart: () => {},
        onWindowClick: () => {},
      }),
    );
    expect(markupClosed).toContain('aria-haspopup="true"');
    expect(markupClosed).toContain('aria-expanded="false"');

    const markupOpen = renderToStaticMarkup(
      createElement(TaskbarView, {
        windows: [],
        focusedWindowId: null,
        apps: appsRecord,
        isStartOpen: true,
        onToggleStart: () => {},
        onWindowClick: () => {},
      }),
    );
    expect(markupOpen).toContain('aria-expanded="true"');
  });

  it('renders TaskbarView window entries with aria-pressed for focus and handles minimized state', () => {
    const focusedWin = makeWindow({ id: 'win-1', title: 'Focused Window' });
    const minimizedWin = makeWindow({
      id: 'win-2',
      title: 'Minimized Window',
      isMinimized: true,
    });

    const markup = renderToStaticMarkup(
      createElement(TaskbarView, {
        windows: [focusedWin, minimizedWin],
        focusedWindowId: 'win-1',
        apps: appsRecord,
        isStartOpen: false,
        onToggleStart: () => {},
        onWindowClick: () => {},
      }),
    );

    // Focused window has aria-pressed="true"
    expect(markup).toContain('aria-pressed="true"');
    expect(markup).toContain('Focused Window');

    // Minimized window has aria-pressed="false" and accessible label indicating minimized
    expect(markup).toContain('aria-pressed="false"');
    expect(markup).toContain('Minimized Window (minimized)');
  });

  it('renders StartMenu with role="menu" and role="menuitem" for persona apps when open', () => {
    const personalMenuApps = getAppsForPersona('personal').filter((a) => a.inStartMenu);
    const markup = renderToStaticMarkup(
      createElement(StartMenu, {
        isOpen: true,
        apps: personalMenuApps,
        onClose: () => {},
        onLaunchApp: () => {},
      }),
    );

    expect(markup).toContain('role="menu"');
    expect(markup).toContain('role="menuitem"');
    expect(markup).toContain('Projects');
    expect(markup).toContain('Terminal');
    expect(markup).not.toContain('Services');
  });

  it('does not render StartMenu DOM when isOpen is false', () => {
    const personalMenuApps = getAppsForPersona('personal').filter((a) => a.inStartMenu);
    const markup = renderToStaticMarkup(
      createElement(StartMenu, {
        isOpen: false,
        apps: personalMenuApps,
        onClose: () => {},
        onLaunchApp: () => {},
      }),
    );
    expect(markup).toBe('');
  });

  it('renders DesktopIcons with accessible names and aria-pressed attributes', () => {
    const personalDesktopApps = getAppsForPersona('personal').filter((a) => a.onDesktop);
    const markup = renderToStaticMarkup(
      createElement(DesktopIcons, {
        apps: personalDesktopApps,
        onLaunchApp: () => {},
      }),
    );

    expect(markup).toContain('role="region"');
    expect(markup).toContain('aria-label="Desktop icons"');
    expect(markup).toContain('aria-label="Projects"');
    expect(markup).toContain('aria-pressed="false"');
  });

  it('renders Shell workspace with DesktopIcons before Desktop in DOM order for correct stacking context', () => {
    const markup = renderToStaticMarkup(createElement(Shell, { persona: 'personal' }));
    const iconsIndex = markup.indexOf('class="shell-desktop-icons');
    const desktopIndex = markup.indexOf('class="shell-desktop"');

    expect(iconsIndex).toBeGreaterThan(-1);
    expect(desktopIndex).toBeGreaterThan(-1);
    expect(iconsIndex).toBeLessThan(desktopIndex);
  });

  it('omits top floating Recruiter Mode pill while keeping Recruiter Mode accessible via Desktop, Start Menu, and Quick Launch', () => {
    const shellMarkup = renderToStaticMarkup(createElement(Shell, { persona: 'personal' }));
    expect(shellMarkup).not.toContain('shell-experience-switcher');
    expect(shellMarkup).not.toContain('shell-recruiter-pill-btn');

    expect(shellMarkup).toContain('aria-label="Recruiter Mode"');

    const startMarkup = renderToStaticMarkup(
      createElement(StartMenu, {
        isOpen: true,
        apps: getAppsForPersona('personal').filter((a) => a.inStartMenu),
        onClose: () => {},
        onLaunchApp: () => {},
      }),
    );
    expect(startMarkup).toContain('Recruiter Mode &amp; Engineering Dossier');

    const taskbarMarkup = renderToStaticMarkup(
      createElement(TaskbarView, {
        windows: [],
        focusedWindowId: null,
        apps: appsRecord,
        isStartOpen: false,
        onToggleStart: () => {},
        onWindowClick: () => {},
      }),
    );
    expect(taskbarMarkup).toContain('aria-label="Recruiter Mode"');
  });
});
