import { useEffect, useRef, useState } from 'react';
import type { WindowInstance } from '../os/types';
import { useWindowStore } from '../os/windowStore';
import type { RegisteredApp } from './appRegistry';
import { resolveTaskbarItemAction } from './shellLogic';
import { XpAppIcon } from './icons/XpAppIcon';
import { soundManager } from '../sound/soundManager';
import { DateAndTimePopup } from './DateAndTimePopup';

function TrayVolumeIcon({ isMuted = false }: { isMuted?: boolean }) {
  if (isMuted) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="tray-icon" aria-hidden="true">
        <polygon points="2,6 5,6 8,3 8,13 5,10 2,10" fill="#a0a0a0" stroke="#707070" strokeWidth="0.75" />
        <path d="M10 6 L 14 10 M 14 6 L 10 10" stroke="#d32f2f" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="tray-icon" aria-hidden="true">
      <polygon points="2,6 5,6 8,3 8,13 5,10 2,10" fill="#f1c40f" stroke="#b7950b" strokeWidth="0.75" />
      <path d="M10 5 C 11.5 6.5, 11.5 9.5, 10 11" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
      <path d="M12 3 C 14.5 5.5, 14.5 10.5, 12 13" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

function getSystemTime(): string {
  if (typeof window === 'undefined') return '12:00 PM';
  try {
    return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '12:00 PM';
  }
}

function getSystemDate(): string {
  if (typeof window === 'undefined') return 'Saturday, November 21, 2026';
  try {
    return new Date().toLocaleDateString([], {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return 'Saturday, November 21, 2026';
  }
}

export function SystemTray() {
  const [time, setTime] = useState(getSystemTime);
  const [date, setDate] = useState(getSystemDate);
  const [soundSettings, setSoundSettings] = useState(() => soundManager.getSettings());
  const [isVolumePopupOpen, setIsVolumePopupOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const volumeBtnRef = useRef<HTMLButtonElement>(null);
  const clockBtnRef = useRef<HTMLButtonElement>(null);
  const openWindow = useWindowStore((state) => state.openWindow);

  useEffect(() => {
    return soundManager.subscribe((newSettings) => {
      setSoundSettings(newSettings);
    });
  }, []);

  useEffect(() => {
    const update = () => {
      setTime(getSystemTime());
      setDate(getSystemDate());
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Dismiss volume popup on outside click or escape
  useEffect(() => {
    if (!isVolumePopupOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        popupRef.current &&
        !popupRef.current.contains(target) &&
        volumeBtnRef.current &&
        !volumeBtnRef.current.contains(target)
      ) {
        setIsVolumePopupOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsVolumePopupOpen(false);
        volumeBtnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVolumePopupOpen]);

  const isMuted = soundSettings.isMuted || soundSettings.scheme === 'no-sounds' || !soundSettings.soundEnabled;
  const audioTitle = isMuted ? 'Workstation Audio: Muted' : `Workstation Audio: ${Math.round(soundSettings.volume * 100)}%`;

  return (
    <div className="taskbar-system-tray" role="region" aria-label="Notification area">
      <div className="system-tray-icons">
        <button
          ref={volumeBtnRef}
          type="button"
          className="tray-btn tray-volume-btn"
          onClick={() => {
            soundManager.playSystemSound('click');
            setIsVolumePopupOpen((prev) => !prev);
            setIsCalendarOpen(false);
          }}
          title={audioTitle}
          aria-label={audioTitle}
          aria-expanded={isVolumePopupOpen}
        >
          <TrayVolumeIcon isMuted={isMuted} />
        </button>
      </div>

      <button
        ref={clockBtnRef}
        type="button"
        className="taskbar-clock-btn"
        onClick={() => {
          soundManager.playSystemSound('click');
          setIsCalendarOpen((prev) => !prev);
          setIsVolumePopupOpen(false);
        }}
        title={`${date} - Click to view date and time`}
        aria-label={`Current time: ${time}. Click to view date and time.`}
        aria-expanded={isCalendarOpen}
      >
        {time}
      </button>

      {isVolumePopupOpen && (
        <div
          ref={popupRef}
          className="xp-tray-volume-popup"
          role="dialog"
          aria-label="Volume Control"
        >
          <div className="xp-tray-volume-title">Volume</div>
          <div className="xp-tray-volume-slider-wrap">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              className="xp-tray-volume-slider"
              value={soundSettings.volume}
              onChange={(e) => soundManager.setMasterVolume(parseFloat(e.target.value))}
              aria-label="Master Volume Slider"
            />
          </div>
          <div className="xp-tray-volume-percent">
            {Math.round(soundSettings.volume * 100)}%
          </div>
          <label className="xp-tray-volume-mute-label">
            <input
              type="checkbox"
              checked={soundSettings.isMuted}
              onChange={(e) => soundManager.setMuted(e.target.checked)}
            />
            <span>Mute</span>
          </label>
          <div className="xp-tray-volume-divider" />
          <button
            type="button"
            className="xp-tray-volume-props-btn"
            onClick={() => {
              openWindow('sound-properties', 'Sounds and Audio Devices Properties');
              setIsVolumePopupOpen(false);
            }}
          >
            Audio Properties...
          </button>
        </div>
      )}

      {isCalendarOpen && (
        <DateAndTimePopup
          onClose={() => setIsCalendarOpen(false)}
          anchorRef={clockBtnRef}
        />
      )}
    </div>
  );
}

export interface TaskbarViewProps {
  windows: WindowInstance[];
  focusedWindowId: string | null;
  apps: Record<string, RegisteredApp>;
  isStartOpen: boolean;
  onToggleStart: () => void;
  onWindowClick: (window: WindowInstance) => void;
  onShowDesktop?: () => void;
  onQuickLaunch?: (appId: string) => void;
  startButtonRef?: React.Ref<HTMLButtonElement>;
}

export function WindowsFlagIcon() {
  return (
    <svg
      className="taskbar-start-flag"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="xp-flag-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff5733" />
          <stop offset="60%" stopColor="#e52b00" />
          <stop offset="100%" stopColor="#ba1900" />
        </linearGradient>
        <linearGradient id="xp-flag-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7ad818" />
          <stop offset="60%" stopColor="#48a400" />
          <stop offset="100%" stopColor="#2e7000" />
        </linearGradient>
        <linearGradient id="xp-flag-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38a5ff" />
          <stop offset="60%" stopColor="#0074d9" />
          <stop offset="100%" stopColor="#004d9c" />
        </linearGradient>
        <linearGradient id="xp-flag-yellow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffdd33" />
          <stop offset="60%" stopColor="#f5a300" />
          <stop offset="100%" stopColor="#cc7a00" />
        </linearGradient>
        <filter id="xp-flag-shadow" x="-20%" y="-20%" width="150%" height="150%">
          <feDropShadow dx="0.5" dy="1" stdDeviation="0.7" floodColor="#000000" floodOpacity="0.5" />
        </filter>
      </defs>
      <g filter="url(#xp-flag-shadow)">
        {/* Top-Left Red Pane */}
        <path
          d="M9.302 1.415c-1.184.02-2.592.32-4.341 1.044l-2.283 7.949c1.846-.761 3.311-1.114 4.537-1.1a7.596 7.596 0 014.37 1.593l2.296-7.92c-1.26-.855-2.607-1.599-4.58-1.566z"
          fill="url(#xp-flag-red)"
        />
        {/* Top-Right Green Pane */}
        <path
          d="M15.052 3.826l-2.256 7.949c2.016 1.367 4.44 2.494 8.907.493L24 4.333h-.042c-4.651 1.931-6.906.846-8.907-.507z"
          fill="url(#xp-flag-green)"
        />
        {/* Bottom-Left Blue Pane */}
        <path
          d="M6.617 10.77c-1.184.018-2.591.315-4.335 1.034L0 19.779c4.65-1.93 6.863-.803 8.878.55l2.326-7.99c-1.26-.855-2.613-1.6-4.586-1.57z"
          fill="url(#xp-flag-blue)"
        />
        {/* Bottom-Right Yellow Pane */}
        <path
          d="M12.412 13.122l-2.294 7.898c2.015 1.367 4.256 2.453 8.906.522l2.297-7.92c-4.641 1.927-6.882.85-8.909-.5Z"
          fill="url(#xp-flag-yellow)"
        />
      </g>
    </svg>
  );
}

export function TaskbarView({
  windows,
  focusedWindowId,
  apps,
  isStartOpen,
  onToggleStart,
  onWindowClick,
  onShowDesktop,
  onQuickLaunch,
  startButtonRef,
}: TaskbarViewProps) {
  return (
    <nav className="shell-taskbar" aria-label="Taskbar">
      <button
        ref={startButtonRef}
        type="button"
        className={`taskbar-start-btn${isStartOpen ? ' active' : ''}`}
        aria-haspopup="true"
        aria-expanded={isStartOpen}
        aria-label="Start"
        onClick={onToggleStart}
      >
        <WindowsFlagIcon />
        <span className="taskbar-start-label">start</span>
      </button>

      {/* Quick Launch Strip */}
      <div className="taskbar-quick-launch" role="toolbar" aria-label="Quick Launch">
        <div className="quick-launch-handle" aria-hidden="true" title="Quick Launch" />
        <button
          type="button"
          className="quick-launch-btn"
          title="Show Desktop"
          aria-label="Show Desktop"
          onClick={onShowDesktop}
        >
          <XpAppIcon id="show-desktop" size={16} />
        </button>
        <button
          type="button"
          className="quick-launch-btn"
          title="Recruiter Mode & Engineering Dossier"
          aria-label="Recruiter Mode"
          onClick={() => onQuickLaunch?.('recruiter-mode')}
        >
          <XpAppIcon id="resume" size={16} />
        </button>
        <button
          type="button"
          className="quick-launch-btn"
          title="Internet Explorer"
          aria-label="Internet Explorer"
          onClick={() => onQuickLaunch?.('internet-explorer')}
        >
          <XpAppIcon id="internet-explorer" size={16} />
        </button>
        <button
          type="button"
          className="quick-launch-btn"
          title="Windows Media Player"
          aria-label="Windows Media Player"
          onClick={() => onQuickLaunch?.('media-player')}
        >
          <XpAppIcon id="media-player" size={16} />
        </button>
        <div className="taskbar-divider" aria-hidden="true" />
      </div>

      <div className="taskbar-windows-container" role="toolbar" aria-label="Running applications">
        {windows.map((window) => {
          const isFocused = focusedWindowId === window.id && !window.isMinimized;
          const app = apps[window.appId];
          return (
            <button
              key={window.id}
              type="button"
              className={`taskbar-item${isFocused ? ' active' : ''}${window.isMinimized ? ' minimized' : ''}`}
              aria-pressed={isFocused}
              data-window-id={window.id}
              onClick={() => onWindowClick(window)}
              aria-label={window.isMinimized ? `${window.title} (minimized)` : window.title}
              title={window.title}
            >
              <span className="taskbar-item-glyph" aria-hidden="true">
                <XpAppIcon id={window.appId} size={16} />
              </span>
              <span className="taskbar-item-title">{window.title}</span>
            </button>
          );
        })}
      </div>

      <SystemTray />
    </nav>
  );
}

export interface TaskbarProps {
  apps: Record<string, RegisteredApp>;
  isStartOpen: boolean;
  onToggleStart: () => void;
  onLaunchApp?: (appId: string) => void;
  startButtonRef?: React.Ref<HTMLButtonElement>;
}

export function Taskbar({ apps, isStartOpen, onToggleStart, onLaunchApp, startButtonRef }: TaskbarProps) {
  const windows = useWindowStore((state) => state.windows);
  const focusedWindowId = useWindowStore((state) => state.focusedWindowId);
  const restoreWindow = useWindowStore((state) => state.restoreWindow);
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow);
  const focusWindow = useWindowStore((state) => state.focusWindow);

  const handleWindowClick = (window: WindowInstance) => {
    soundManager.playSystemSound('click');
    const isFocused = focusedWindowId === window.id;
    const action = resolveTaskbarItemAction(window, isFocused);
    if (action === 'minimize') {
      minimizeWindow(window.id);
    } else if (action === 'restore') {
      restoreWindow(window.id);
      focusWindow(window.id);
    } else {
      focusWindow(window.id);
    }
  };

  const handleShowDesktop = () => {
    soundManager.playSystemSound('click');
    const hasUnminimized = windows.some((w) => !w.isMinimized);
    if (hasUnminimized) {
      windows.forEach((w) => {
        if (!w.isMinimized) minimizeWindow(w.id);
      });
    } else {
      windows.forEach((w) => {
        if (w.isMinimized) restoreWindow(w.id);
      });
    }
  };

  const handleQuickLaunch = (appId: string) => {
    soundManager.playSystemSound('click');
    if (onLaunchApp) {
      onLaunchApp(appId);
    } else {
      useWindowStore.getState().openWindow(appId);
    }
  };

  return (
    <TaskbarView
      windows={windows}
      focusedWindowId={focusedWindowId}
      apps={apps}
      isStartOpen={isStartOpen}
      onToggleStart={onToggleStart}
      onWindowClick={handleWindowClick}
      onShowDesktop={handleShowDesktop}
      onQuickLaunch={handleQuickLaunch}
      startButtonRef={startButtonRef}
    />
  );
}

