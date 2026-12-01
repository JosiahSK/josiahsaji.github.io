import { useLayoutEffect, useRef, useState } from 'react';
import { withBasePath } from '../app/basePath';
import { Desktop } from '../os/Desktop';
import { useWindowStore } from '../os/windowStore';
import {
  APP_REGISTRY,
  getAppsForPersona,
  launchApp,
} from './appRegistry';
import type { Persona, RegisteredApp } from './appRegistry';
import { DesktopIcons } from './DesktopIcons';
import { executeFocusRecovery, resolveFocusRecovery } from './shellLogic';
import type { OriginatingLauncher } from './shellLogic';
import { StartMenu } from './StartMenu';
import { Taskbar } from './Taskbar';
import { DesktopWidgetLayer } from './widgets/DesktopWidgetLayer';
import { soundManager } from '../sound/soundManager';
import './shell.css';

export interface ShellProps {
  persona: Persona;
  onLogOff?: () => void;
}

export function Shell({ persona, onLogOff }: ShellProps) {
  const [isStartOpen, setIsStartOpen] = useState(false);
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const windows = useWindowStore((state) => state.windows);
  const prevWindowsRef = useRef(windows);
  const windowLaunchersRef = useRef<Map<string, OriginatingLauncher>>(new Map());

  const personaApps = getAppsForPersona(persona);
  const desktopApps = personaApps.filter((app) => app.onDesktop);
  const startMenuApps = personaApps.filter((app) => app.inStartMenu);

  // Map registry for Desktop to look up app definitions
  const appsRecord: Record<string, RegisteredApp> = Object.fromEntries(
    APP_REGISTRY.map((app) => [app.id, app]),
  );

  const handleLaunchFromDesktop = (appId: string) => {
    const windowId = launchApp(appId, persona);
    if (windowId) {
      windowLaunchersRef.current.set(windowId, { source: 'desktop', appId });
    }
  };

  const handleLaunchFromStartMenu = (appId: string) => {
    const windowId = launchApp(appId, persona);
    if (windowId) {
      windowLaunchersRef.current.set(windowId, { source: 'start-menu', appId });
    }
  };

  const handleToggleStart = () => {
    setIsStartOpen((prev) => {
      const next = !prev;
      soundManager.playSystemSound(next ? 'menu-open' : 'menu-close');
      return next;
    });
  };

  const handleCloseStart = (options?: { silent?: boolean }) => {
    if (isStartOpen && !options?.silent) {
      soundManager.playSystemSound('menu-close');
    }
    setIsStartOpen(false);
  };

  // Logical focus recovery when a window is closed
  useLayoutEffect(() => {
    const prevWindows = prevWindowsRef.current;
    prevWindowsRef.current = windows;

    if (prevWindows.length > windows.length) {
      const closed = prevWindows.find((pw) => !windows.some((w) => w.id === pw.id));
      if (closed) {
        const launcher = windowLaunchersRef.current.get(closed.id);
        windowLaunchersRef.current.delete(closed.id);

        const action = resolveFocusRecovery({
          closedWindowId: closed.id,
          closedAppId: closed.appId,
          remainingWindows: windows,
          originatingLauncher: launcher,
          hasDesktopIcon: (appId) => desktopApps.some((a) => a.id === appId),
        });

        executeFocusRecovery(action, startButtonRef);
      }
    }
  }, [windows, desktopApps]);

  // Windows XP Bliss Wallpaper Architecture:
  // Photographic Bliss wallpaper (landscape for desktop, portrait for narrow displays)
  // preserved consistently in both development and production environments.
  const wallpaperDesktopUrl = withBasePath('wallpapers/bliss-xp-desktop.webp');
  const wallpaperPortraitUrl = withBasePath('wallpapers/bliss-xp-portrait.webp');

  return (
    <div className="shell-root" tabIndex={-1}>
      <div
        className="shell-workspace"
        style={
          {
            '--shell-wallpaper': `url("${wallpaperDesktopUrl}")`,
            '--shell-wallpaper-portrait': `url("${wallpaperPortraitUrl}")`,
          } as React.CSSProperties
        }
      >
        {/* Recruiter Mode Floating Experience Switcher */}
        <div className="shell-experience-switcher">
          <button
            type="button"
            className="shell-recruiter-pill-btn"
            onClick={() => handleLaunchFromDesktop('recruiter-mode')}
            title="Open Streamlined Professional Recruiter Mode & Engineering Dossier"
            aria-label="Open Recruiter Mode"
          >
            <span className="pill-badge">Recruiter Mode</span>
            <span className="pill-label">Josiah Saji &bull; Robotics B.Tech</span>
          </button>
        </div>

        <DesktopIcons apps={desktopApps} onLaunchApp={handleLaunchFromDesktop} />
        <DesktopWidgetLayer
          persona={persona}
          onOpenProject={(projectId) => {
            handleLaunchFromDesktop('projects');
          }}
        />
        <Desktop className="shell-desktop" apps={appsRecord} />
      </div>

      <StartMenu
        isOpen={isStartOpen}
        apps={startMenuApps}
        persona={persona}
        onClose={handleCloseStart}
        onLaunchApp={handleLaunchFromStartMenu}
        onLogOff={onLogOff}
        startButtonRef={startButtonRef}
      />

      <Taskbar
        apps={appsRecord}
        isStartOpen={isStartOpen}
        onToggleStart={handleToggleStart}
        onLaunchApp={handleLaunchFromDesktop}
        startButtonRef={startButtonRef}
      />
    </div>
  );
}
