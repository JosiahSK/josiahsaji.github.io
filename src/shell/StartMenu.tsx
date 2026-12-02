import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { withBasePath } from '../app/basePath';
import type { Persona, RegisteredApp } from './appRegistry';
import { JosiahChessAvatar, GuestFlowerAvatar } from '../os/profiles/ProfileAvatars';
import { getNextMenuIndex } from './shellLogic';
import { XpAppIcon } from './icons/XpAppIcon';
import { soundManager } from '../sound/soundManager';

export interface StartMenuProps {
  isOpen: boolean;
  apps: RegisteredApp[];
  persona?: Persona;
  onClose: (options?: { silent?: boolean }) => void;
  onLaunchApp: (appId: string) => void;
  onLogOff?: () => void;
  startButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

const APP_SUBTITLES: Record<string, string> = {
  projects: 'ROS 2 & Robotics Engineering Portfolio',
  'recruiter-mode': 'Executive Dossier & ATS Résumé',
  'system-info': 'Hardware, Peripherals & Environment',
  resume: 'Curriculum Vitae & Competencies',
  about: 'System Properties & Biography',
  contact: 'Professional Inquiries & Channels',
  terminal: 'Interactive Command Prompt (cmd.exe)',
  github: 'Open-Source Code Repositories',
  game: 'Educational 2D Quadruped Simulation',
  pinball: 'Classic Arcade Pinball Table',
  'media-player': 'Windows Media Player 9 Series',
};

interface SubmenuAppItem {
  id: string;
  title: string;
  glyph?: string;
  subtitle?: string;
}

const ALL_PROGRAMS_MAIN_APPS: SubmenuAppItem[] = [
  { id: 'projects', title: 'Projects', subtitle: 'ROS 2 & Robotics Engineering Portfolio' },
  { id: 'resume', title: 'Resume', subtitle: 'Curriculum Vitae & Competencies' },
  { id: 'about', title: 'About', subtitle: 'System Properties & Biography' },
  { id: 'contact', title: 'Contact', subtitle: 'Professional Inquiries & Channels' },
  { id: 'terminal', title: 'Terminal', subtitle: 'Interactive Command Prompt (cmd.exe)' },
  { id: 'github', title: 'GitHub', subtitle: 'Open-Source Code Repositories' },
  { id: 'game', title: 'Robot Game', subtitle: 'Educational 2D Quadruped Simulation' },
  { id: 'pinball', title: 'Windows XP Pinball', subtitle: 'Classic Arcade Pinball Table' },
  { id: 'media-player', title: 'Windows Media Player', subtitle: 'Windows Media Player 9 Series' },
];

const ACCESSORIES_APPS: SubmenuAppItem[] = [
  { id: 'paint', title: 'Paint', subtitle: 'Classic MS Paint Bitmap Editor' },
];

export function StartMenu({
  isOpen,
  apps,
  persona,
  onClose,
  onLaunchApp,
  onLogOff,
  startButtonRef,
}: StartMenuProps) {
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [isAllProgramsOpen, setIsAllProgramsOpen] = useState<boolean>(false);
  const [isAccessoriesOpen, setIsAccessoriesOpen] = useState<boolean>(false);
  const [allProgramsIndex, setAllProgramsIndex] = useState<number>(0);
  const [accessoriesIndex, setAccessoriesIndex] = useState<number>(0);
  const [flyoutFlipped, setFlyoutFlipped] = useState<boolean>(false);
  const [accessoriesFlipped, setAccessoriesFlipped] = useState<boolean>(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const allProgramsBtnRef = useRef<HTMLButtonElement | null>(null);
  const allProgramsFlyoutRef = useRef<HTMLDivElement>(null);
  const allProgramsItemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const accessoriesFlyoutRef = useRef<HTMLDivElement>(null);
  const accessoriesItemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const isLoggingOffRef = useRef(false);

  // Timers for hover grace
  const openAllProgramsTimer = useRef<number | null>(null);
  const closeAllProgramsTimer = useRef<number | null>(null);
  const openAccessoriesTimer = useRef<number | null>(null);
  const closeAccessoriesTimer = useRef<number | null>(null);

  // Clear timers helper
  const clearTimers = () => {
    if (openAllProgramsTimer.current) window.clearTimeout(openAllProgramsTimer.current);
    if (closeAllProgramsTimer.current) window.clearTimeout(closeAllProgramsTimer.current);
    if (openAccessoriesTimer.current) window.clearTimeout(openAccessoriesTimer.current);
    if (closeAccessoriesTimer.current) window.clearTimeout(closeAccessoriesTimer.current);
  };

  // Reset states when menu opens/closes
  useEffect(() => {
    if (isOpen) {
      isLoggingOffRef.current = false;
      setActiveIndex(-1);
      setIsAllProgramsOpen(false);
      setIsAccessoriesOpen(false);
      setAllProgramsIndex(0);
      setAccessoriesIndex(0);
      const timer = window.setTimeout(() => {
        itemsRef.current[0]?.focus();
      }, 0);
      return () => window.clearTimeout(timer);
    } else {
      clearTimers();
      setIsAllProgramsOpen(false);
      setIsAccessoriesOpen(false);
    }
  }, [isOpen]);

  // Handle outside click dismissal
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (menuRef.current?.contains(target)) return;
      if (startButtonRef?.current?.contains(target)) return;
      onClose();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen, onClose, startButtonRef]);

  // Boundary clamping for All Programs flyout
  useEffect(() => {
    if (isAllProgramsOpen && allProgramsFlyoutRef.current) {
      const rect = allProgramsFlyoutRef.current.getBoundingClientRect();
      if (rect.right > window.innerWidth) {
        setFlyoutFlipped(true);
      } else {
        setFlyoutFlipped(false);
      }
    }
  }, [isAllProgramsOpen]);

  // Boundary clamping for Accessories flyout
  useEffect(() => {
    if (isAccessoriesOpen && accessoriesFlyoutRef.current) {
      const rect = accessoriesFlyoutRef.current.getBoundingClientRect();
      if (rect.right > window.innerWidth) {
        setAccessoriesFlipped(true);
      } else {
        setAccessoriesFlipped(false);
      }
    }
  }, [isAccessoriesOpen]);

  if (!isOpen) return null;

  // Total items in left column: apps.length pinned apps + 1 All Programs button
  const totalLeftItems = apps.length + 1;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (isAccessoriesOpen) {
        setIsAccessoriesOpen(false);
        allProgramsItemsRef.current[0]?.focus();
        return;
      }
      if (isAllProgramsOpen) {
        setIsAllProgramsOpen(false);
        allProgramsBtnRef.current?.focus();
        return;
      }
      onClose();
      startButtonRef?.current?.focus();
      return;
    }

    // When All Programs flyout or Accessories is open, don't let root handler steal arrow keys
    if (isAllProgramsOpen || isAccessoriesOpen) {
      return;
    }

    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      const nextIndex = getNextMenuIndex(activeIndex, totalLeftItems, event.key);
      if (nextIndex >= 0) {
        setActiveIndex(nextIndex);
        if (nextIndex === apps.length) {
          allProgramsBtnRef.current?.focus();
        } else {
          itemsRef.current[nextIndex]?.focus();
        }
      }
      return;
    }

    if (event.key === 'ArrowRight') {
      if (activeIndex === apps.length) {
        event.preventDefault();
        setIsAllProgramsOpen(true);
        setAllProgramsIndex(0);
        window.setTimeout(() => {
          allProgramsItemsRef.current[0]?.focus();
        }, 30);
      }
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (activeIndex === apps.length) {
        setIsAllProgramsOpen((prev) => !prev);
        if (!isAllProgramsOpen) {
          setAllProgramsIndex(0);
          window.setTimeout(() => {
            allProgramsItemsRef.current[0]?.focus();
          }, 30);
        }
      } else {
        const app = apps[activeIndex];
        if (app) {
          onLaunchApp(app.id);
          onClose();
        }
      }
    }
  };

  // Keyboard navigation for All Programs flyout
  const totalAllProgramsItems = 1 + ALL_PROGRAMS_MAIN_APPS.length; // Accessories + apps

  const handleAllProgramsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setIsAllProgramsOpen(false);
      setIsAccessoriesOpen(false);
      allProgramsBtnRef.current?.focus();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (allProgramsIndex + 1) % totalAllProgramsItems;
      setAllProgramsIndex(next);
      allProgramsItemsRef.current[next]?.focus();
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (allProgramsIndex - 1 + totalAllProgramsItems) % totalAllProgramsItems;
      setAllProgramsIndex(next);
      allProgramsItemsRef.current[next]?.focus();
      return;
    }

    if (event.key === 'ArrowRight') {
      if (allProgramsIndex === 0) {
        // Open Accessories
        event.preventDefault();
        setIsAccessoriesOpen(true);
        setAccessoriesIndex(0);
        window.setTimeout(() => {
          accessoriesItemsRef.current[0]?.focus();
        }, 30);
      }
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (allProgramsIndex === 0) {
        setIsAccessoriesOpen((prev) => !prev);
        if (!isAccessoriesOpen) {
          setAccessoriesIndex(0);
          window.setTimeout(() => {
            accessoriesItemsRef.current[0]?.focus();
          }, 30);
        }
      } else {
        const selectedApp = ALL_PROGRAMS_MAIN_APPS[allProgramsIndex - 1];
        if (selectedApp) {
          onLaunchApp(selectedApp.id);
          onClose();
        }
      }
    }
  };

  // Keyboard navigation for Accessories flyout
  const handleAccessoriesKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setIsAccessoriesOpen(false);
      allProgramsItemsRef.current[0]?.focus();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (accessoriesIndex + 1) % ACCESSORIES_APPS.length;
      setAccessoriesIndex(next);
      accessoriesItemsRef.current[next]?.focus();
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (accessoriesIndex - 1 + ACCESSORIES_APPS.length) % ACCESSORIES_APPS.length;
      setAccessoriesIndex(next);
      accessoriesItemsRef.current[next]?.focus();
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const selected = ACCESSORIES_APPS[accessoriesIndex];
      if (selected) {
        onLaunchApp(selected.id);
        onClose();
      }
    }
  };

  // Mouse hover grace for All Programs
  const handleAllProgramsBtnMouseEnter = () => {
    setActiveIndex(apps.length);
    if (closeAllProgramsTimer.current) window.clearTimeout(closeAllProgramsTimer.current);
    openAllProgramsTimer.current = window.setTimeout(() => {
      soundManager.playSystemSound('menu-navigate');
      setIsAllProgramsOpen(true);
    }, 120);
  };

  const handleAllProgramsBtnMouseLeave = () => {
    if (openAllProgramsTimer.current) window.clearTimeout(openAllProgramsTimer.current);
    closeAllProgramsTimer.current = window.setTimeout(() => {
      if (!accessoriesFlyoutRef.current?.matches(':hover') && !allProgramsFlyoutRef.current?.matches(':hover')) {
        setIsAllProgramsOpen(false);
        setIsAccessoriesOpen(false);
      }
    }, 280);
  };

  const handleAllProgramsFlyoutMouseEnter = () => {
    if (closeAllProgramsTimer.current) window.clearTimeout(closeAllProgramsTimer.current);
  };

  const handleAllProgramsFlyoutMouseLeave = () => {
    closeAllProgramsTimer.current = window.setTimeout(() => {
      if (!allProgramsBtnRef.current?.matches(':hover') && !accessoriesFlyoutRef.current?.matches(':hover')) {
        setIsAllProgramsOpen(false);
        setIsAccessoriesOpen(false);
      }
    }, 280);
  };

  // Mouse hover grace for Accessories
  const handleAccessoriesItemMouseEnter = () => {
    setAllProgramsIndex(0);
    if (closeAccessoriesTimer.current) window.clearTimeout(closeAccessoriesTimer.current);
    openAccessoriesTimer.current = window.setTimeout(() => {
      soundManager.playSystemSound('menu-navigate');
      setIsAccessoriesOpen(true);
    }, 120);
  };

  const handleAccessoriesItemMouseLeave = () => {
    if (openAccessoriesTimer.current) window.clearTimeout(openAccessoriesTimer.current);
    closeAccessoriesTimer.current = window.setTimeout(() => {
      if (!accessoriesFlyoutRef.current?.matches(':hover')) {
        setIsAccessoriesOpen(false);
      }
    }, 280);
  };

  const handleAccessoriesFlyoutMouseEnter = () => {
    if (closeAccessoriesTimer.current) window.clearTimeout(closeAccessoriesTimer.current);
    if (closeAllProgramsTimer.current) window.clearTimeout(closeAllProgramsTimer.current);
  };

  const handleAccessoriesFlyoutMouseLeave = () => {
    closeAccessoriesTimer.current = window.setTimeout(() => {
      setIsAccessoriesOpen(false);
    }, 280);
  };

  const handleLogOff = () => {
    if (isLoggingOffRef.current) return;
    isLoggingOffRef.current = true;
    onClose({ silent: true });
    if (onLogOff) {
      onLogOff();
    } else {
      soundManager.playSystemSound('logoff');
      window.location.reload();
    }
  };

  const handleRestart = () => {
    soundManager.playSystemSound('shutdown');
    onClose();
    sessionStorage.clear();
    setTimeout(() => {
      window.location.reload();
    }, 400);
  };

  const isGuest = persona === 'company' || persona === 'guest';
  const username = isGuest ? 'Guest' : 'Josiah Saji';
  const usertitle = isGuest ? 'Guest Workstation' : 'Robotics Systems Engineer';

  return (
    <div
      ref={menuRef}
      className="shell-start-menu"
      role="menu"
      aria-label="Start menu"
      onKeyDown={handleKeyDown}
    >
      {/* Top Windows XP User Banner */}
      <div className="start-menu-header">
        <div className="start-header-avatar" aria-hidden="true">
          {isGuest ? (
            <GuestFlowerAvatar size={42} />
          ) : (
            <JosiahChessAvatar size={42} />
          )}
        </div>
        <div className="start-header-user">
          <span className="start-username">{username}</span>
          <span className="start-usertitle">{usertitle}</span>
        </div>
      </div>

      {/* Main Two-Tone Body */}
      <div className="start-menu-body">
        {/* Left Column: Programs List */}
        <div className="start-menu-items">
          <div className="start-pinned-list">
            {apps.map((app, index) => {
              const isFocused = index === activeIndex;
              return (
                <button
                  key={app.id}
                  ref={(el) => {
                    itemsRef.current[index] = el;
                  }}
                  type="button"
                  role="menuitem"
                  tabIndex={isFocused ? 0 : -1}
                  className={`start-menu-item${isFocused ? ' active' : ''}`}
                  onClick={() => {
                    onLaunchApp(app.id);
                    onClose();
                  }}
                  onMouseEnter={() => {
                    setActiveIndex(index);
                    if (isAllProgramsOpen) {
                      setIsAllProgramsOpen(false);
                      setIsAccessoriesOpen(false);
                    }
                  }}
                >
                  <span className="start-menu-glyph" aria-hidden="true">
                    <XpAppIcon id={app.iconId || app.id} size={24} />
                  </span>
                  <div className="start-menu-text-col">
                    <span className="start-menu-title">{app.title}</span>
                    {APP_SUBTITLES[app.id] && (
                      <span className="start-menu-subtext">{APP_SUBTITLES[app.id]}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Separator before All Programs */}
          <div className="start-all-programs-separator" />

          {/* All Programs Trigger Button */}
          <div className="start-all-programs-bar">
            <button
              ref={allProgramsBtnRef}
              type="button"
              role="menuitem"
              aria-haspopup="true"
              aria-expanded={isAllProgramsOpen}
              tabIndex={activeIndex === apps.length ? 0 : -1}
              className={`start-all-programs-btn${isAllProgramsOpen ? ' active' : ''}${
                activeIndex === apps.length ? ' focused' : ''
              }`}
              onClick={() => {
                setIsAllProgramsOpen((prev) => !prev);
                if (!isAllProgramsOpen) {
                  setAllProgramsIndex(0);
                  window.setTimeout(() => {
                    allProgramsItemsRef.current[0]?.focus();
                  }, 40);
                }
              }}
              onMouseEnter={handleAllProgramsBtnMouseEnter}
              onMouseLeave={handleAllProgramsBtnMouseLeave}
            >
              <span className="all-programs-text">All Programs</span>
              <span className="all-programs-arrow" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <polygon points="4,2 14,8 4,14" fill="#00aa00" stroke="#006600" strokeWidth="1" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        {/* Right Column: Classic Windows XP System Locations & Settings */}
        <div className="start-menu-sidebar">
          {/* 1. My Documents */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => {
              onLaunchApp('my-documents');
              onClose();
            }}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="my-documents" size={24} />
            </span>
            <div className="side-text">
              <strong>My Documents</strong>
            </div>
          </button>

          {/* 2. My Recent Documents ▶ */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => soundManager.playSystemSound('menu-navigate')}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="recent-documents" size={24} />
            </span>
            <div className="side-text" style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>My Recent Documents</strong>
              <span style={{ fontSize: 9, color: '#333' }}>▶</span>
            </div>
          </button>

          {/* 3. My Pictures */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => {
              onLaunchApp('image-viewer');
              onClose();
            }}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="my-pictures" size={24} />
            </span>
            <div className="side-text">
              <strong>My Pictures</strong>
            </div>
          </button>

          {/* 4. My Music */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => soundManager.playSystemSound('click')}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="my-music" size={24} />
            </span>
            <div className="side-text">
              <strong>My Music</strong>
            </div>
          </button>

          {/* 5. My Computer */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => {
              onLaunchApp('my-computer');
              onClose();
            }}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="my-computer" size={24} />
            </span>
            <div className="side-text">
              <strong>My Computer</strong>
            </div>
          </button>

          <div className="start-side-separator" />

          {/* 6. Control Panel */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => {
              onLaunchApp('control-panel');
              onClose();
            }}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="control-panel" size={24} />
            </span>
            <div className="side-text">
              <span>Control Panel</span>
            </div>
          </button>

          {/* 7. System Properties */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => {
              onLaunchApp('system-info');
              onClose();
            }}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="system-properties" size={24} />
            </span>
            <div className="side-text">
              <span>System Properties</span>
            </div>
          </button>

          {/* 8. Connect To ▶ */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => soundManager.playSystemSound('menu-navigate')}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="network-places" size={24} />
            </span>
            <div className="side-text" style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Connect To</span>
              <span style={{ fontSize: 9, color: '#333' }}>▶</span>
            </div>
          </button>

          {/* 9. Printers and Faxes */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => soundManager.playSystemSound('click')}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="printer" size={24} />
            </span>
            <div className="side-text">
              <span>Printers and Faxes</span>
            </div>
          </button>

          <div className="start-side-separator" />

          {/* 10. Help and Support */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => soundManager.playSystemSound('click')}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="help-support" size={24} />
            </span>
            <div className="side-text">
              <span>Help and Support</span>
            </div>
          </button>

          {/* 11. Search */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => soundManager.playSystemSound('click')}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="search" size={24} />
            </span>
            <div className="side-text">
              <span>Search</span>
            </div>
          </button>

          {/* 12. Run */}
          <button
            type="button"
            className="start-side-item"
            onClick={() => soundManager.playSystemSound('click')}
          >
            <span className="side-glyph" aria-hidden="true">
              <XpAppIcon id="run" size={24} />
            </span>
            <div className="side-text">
              <span>Run...</span>
            </div>
          </button>
        </div>
      </div>

      {/* Cascading All Programs Flyout Menu */}
      {isAllProgramsOpen && (
        <div
          ref={allProgramsFlyoutRef}
          className={`all-programs-flyout${flyoutFlipped ? ' flipped' : ''}`}
          role="menu"
          aria-label="All Programs"
          onKeyDown={handleAllProgramsKeyDown}
          onMouseEnter={handleAllProgramsFlyoutMouseEnter}
          onMouseLeave={handleAllProgramsFlyoutMouseLeave}
        >
          {/* Top Folder Item: Accessories ▶ */}
          <button
            ref={(el) => {
              allProgramsItemsRef.current[0] = el;
            }}
            type="button"
            role="menuitem"
            aria-haspopup="true"
            aria-expanded={isAccessoriesOpen}
            tabIndex={allProgramsIndex === 0 ? 0 : -1}
            className={`all-programs-item folder-item${allProgramsIndex === 0 ? ' focused' : ''}${
              isAccessoriesOpen ? ' active' : ''
            }`}
            onClick={() => {
              setIsAccessoriesOpen((prev) => !prev);
              if (!isAccessoriesOpen) {
                setAccessoriesIndex(0);
                window.setTimeout(() => {
                  accessoriesItemsRef.current[0]?.focus();
                }, 40);
              }
            }}
            onMouseEnter={handleAccessoriesItemMouseEnter}
            onMouseLeave={handleAccessoriesItemMouseLeave}
          >
            <span className="all-programs-glyph" aria-hidden="true">
              <XpAppIcon id="accessories" size={16} />
            </span>
            <span className="all-programs-label">Accessories</span>
            <span className="all-programs-chevron" aria-hidden="true">▶</span>
          </button>

          <div className="all-programs-divider" />

          {/* Applications list */}
          {ALL_PROGRAMS_MAIN_APPS.map((item, idx) => {
            const itemIndex = idx + 1;
            const isFocused = allProgramsIndex === itemIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  allProgramsItemsRef.current[itemIndex] = el;
                }}
                type="button"
                role="menuitem"
                tabIndex={isFocused ? 0 : -1}
                className={`all-programs-item${isFocused ? ' focused' : ''}`}
                onClick={() => {
                  onLaunchApp(item.id);
                  onClose();
                }}
                onMouseEnter={() => {
                  setAllProgramsIndex(itemIndex);
                  if (isAccessoriesOpen) {
                    setIsAccessoriesOpen(false);
                  }
                }}
              >
                <span className="all-programs-glyph" aria-hidden="true">
                  <XpAppIcon id={item.id} size={16} />
                </span>
                <span className="all-programs-label">{item.title}</span>
              </button>
            );
          })}

          {/* Cascading Accessories Submenu */}
          {isAccessoriesOpen && (
            <div
              ref={accessoriesFlyoutRef}
              className={`accessories-flyout${accessoriesFlipped ? ' flipped' : ''}`}
              role="menu"
              aria-label="Accessories"
              onKeyDown={handleAccessoriesKeyDown}
              onMouseEnter={handleAccessoriesFlyoutMouseEnter}
              onMouseLeave={handleAccessoriesFlyoutMouseLeave}
            >
              {ACCESSORIES_APPS.map((item, idx) => {
                const isFocused = accessoriesIndex === idx;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      accessoriesItemsRef.current[idx] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={isFocused ? 0 : -1}
                    className={`all-programs-item${isFocused ? ' focused' : ''}`}
                    onClick={() => {
                      onLaunchApp(item.id);
                      onClose();
                    }}
                    onMouseEnter={() => {
                      setAccessoriesIndex(idx);
                    }}
                  >
                    <span className="all-programs-glyph" aria-hidden="true">
                      <XpAppIcon id={item.id} size={16} />
                    </span>
                    <span className="all-programs-label">{item.title}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Bottom Footer Actions */}
      <div className="start-menu-footer">
        <button
          type="button"
          className="start-footer-btn"
          onClick={handleLogOff}
          disabled={isLoggingOffRef.current}
          title="Log off current workstation persona"
        >
          <span className="footer-glyph" aria-hidden="true">
            <XpAppIcon id="log-off" size={24} />
          </span>
          <span>Log Off</span>
        </button>
        <button
          type="button"
          className="start-footer-btn shutdown-btn"
          onClick={handleRestart}
          title="Turn off / restart workstation"
        >
          <span className="footer-glyph" aria-hidden="true">
            <XpAppIcon id="turn-off" size={24} />
          </span>
          <span>Turn Off Computer</span>
        </button>
      </div>
    </div>
  );
}
