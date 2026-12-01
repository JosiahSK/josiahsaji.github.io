import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import type { RegisteredApp } from './appRegistry';
import { getNextIconIndex } from './shellLogic';
import { XpAppIcon } from './icons/XpAppIcon';
import { soundManager } from '../sound/soundManager';

export interface DesktopIconsProps {
  apps: RegisteredApp[];
  onLaunchApp: (appId: string) => void;
}

interface ContextMenuPos {
  x: number;
  y: number;
}

interface IconContextMenuState {
  x: number;
  y: number;
  app: RegisteredApp;
}

interface SelectionBox {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export function DesktopIcons({ apps, onLaunchApp }: DesktopIconsProps) {
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuPos | null>(null);
  const [iconContextMenu, setIconContextMenu] = useState<IconContextMenuState | null>(null);
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);
  const isDraggingRef = useRef(false);
  const lastPointerTypeRef = useRef<string>('mouse');
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Close context menu on outside click or escape
  useEffect(() => {
    if (!contextMenu && !iconContextMenu) return;

    const handlePointerDown = () => {
      setContextMenu(null);
      setIconContextMenu(null);
    };

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setContextMenu(null);
        setIconContextMenu(null);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextMenu, iconContextMenu]);

  const handleContainerContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    soundManager.playSystemSound('menu-open');
    setIconContextMenu(null);
    setContextMenu({ x: event.clientX, y: event.clientY });
  };

  const handleIconContextMenu = (event: MouseEvent<HTMLButtonElement>, app: RegisteredApp) => {
    event.preventDefault();
    event.stopPropagation();
    setSelectedAppId(app.id);
    soundManager.playSystemSound('menu-open');
    setContextMenu(null);
    setIconContextMenu({ x: event.clientX, y: event.clientY, app });
  };

  const handleContainerPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if (event.target === event.currentTarget) {
      setSelectedAppId(null);
      isDraggingRef.current = true;
      setSelectionBox({
        startX: event.clientX,
        startY: event.clientY,
        currentX: event.clientX,
        currentY: event.clientY,
      });
    }
  };

  const handleContainerPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !selectionBox) return;
    setSelectionBox((prev) =>
      prev ? { ...prev, currentX: event.clientX, currentY: event.clientY } : null,
    );
  };

  const handleContainerPointerUp = () => {
    isDraggingRef.current = false;
    setSelectionBox(null);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    lastPointerTypeRef.current = event.pointerType;
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>, app: RegisteredApp) => {
    if (event.detail === 0) {
      onLaunchApp(app.id);
      return;
    }

    if (lastPointerTypeRef.current === 'touch') {
      onLaunchApp(app.id);
      return;
    }

    setSelectedAppId(app.id);
  };

  const handleDoubleClick = (_event: MouseEvent<HTMLButtonElement>, app: RegisteredApp) => {
    onLaunchApp(app.id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight'
    ) {
      event.preventDefault();
      const nextIndex = getNextIconIndex(currentIndex, apps.length, event.key);
      if (nextIndex >= 0) {
        buttonRefs.current[nextIndex]?.focus();
        setSelectedAppId(apps[nextIndex]?.id ?? null);
      }
    }
  };

  // Compute selection box dimensions
  let boxStyle: React.CSSProperties | null = null;
  if (selectionBox) {
    const left = Math.min(selectionBox.startX, selectionBox.currentX);
    const top = Math.min(selectionBox.startY, selectionBox.currentY);
    const width = Math.abs(selectionBox.currentX - selectionBox.startX);
    const height = Math.abs(selectionBox.currentY - selectionBox.startY);
    if (width > 4 || height > 4) {
      boxStyle = { left, top, width, height };
    }
  }

  return (
    <div
      className="shell-desktop-icons"
      role="region"
      aria-label="Desktop icons"
      onContextMenu={handleContainerContextMenu}
      onPointerDown={handleContainerPointerDown}
      onPointerMove={handleContainerPointerMove}
      onPointerUp={handleContainerPointerUp}
      onPointerCancel={handleContainerPointerUp}
    >
      {/* Marquee Drag Selection Box */}
      {boxStyle && <div className="desktop-marquee-box" style={boxStyle} />}

      {/* Desktop Shortcut Icons */}
      {apps.map((app, index) => {
        const isSelected = selectedAppId === app.id;
        const displayLabel = app.desktopLabel || (app.id === 'paint' ? 'Paint' : app.title);
        return (
          <button
            key={app.id}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            className={`desktop-icon-btn${isSelected ? ' selected' : ''}`}
            aria-label={displayLabel}
            aria-pressed={isSelected}
            data-app-id={app.id}
            onPointerDown={handlePointerDown}
            onClick={(e) => handleClick(e, app)}
            onDoubleClick={(e) => handleDoubleClick(e, app)}
            onContextMenu={(e) => handleIconContextMenu(e, app)}
            onKeyDown={(e) => handleKeyDown(e, index)}
          >
            <span className="desktop-icon-glyph" aria-hidden="true">
              <XpAppIcon id={app.iconId || app.id} size={32} />
            </span>
            <span className="desktop-icon-title">{displayLabel}</span>
          </button>
        );
      })}

      {/* Desktop Right-Click Context Menu */}
      {contextMenu && (
        <div
          className="desktop-context-menu"
          role="menu"
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              setContextMenu(null);
            }}
          >
            <span>Arrange Icons By</span>
            <span className="menu-arrow" aria-hidden="true">▶</span>
          </button>

          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              setSelectedAppId(null);
              setContextMenu(null);
            }}
          >
            <span>Refresh</span>
          </button>

          <div className="context-menu-divider" />

          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onLaunchApp('projects');
              setContextMenu(null);
            }}
          >
            <span className="menu-item-icon" aria-hidden="true">
              <XpAppIcon id="projects" size={16} />
            </span>
            <span>Open Projects</span>
          </button>

          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onLaunchApp('terminal');
              setContextMenu(null);
            }}
          >
            <span className="menu-item-icon" aria-hidden="true">
              <XpAppIcon id="terminal" size={16} />
            </span>
            <span>Open Terminal</span>
          </button>

          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onLaunchApp('resume');
              setContextMenu(null);
            }}
          >
            <span className="menu-item-icon" aria-hidden="true">
              <XpAppIcon id="resume" size={16} />
            </span>
            <span>Open Resume</span>
          </button>

          <div className="context-menu-divider" />

          <button
            type="button"
            className="context-menu-item"
            role="menuitem"
            onClick={() => {
              onLaunchApp('about');
              setContextMenu(null);
            }}
          >
            <span className="menu-item-icon" aria-hidden="true">
              <XpAppIcon id="system-properties" size={16} />
            </span>
            <span>Properties</span>
          </button>
        </div>
      )}

      {/* Desktop Icon Context Menu */}
      {iconContextMenu && (
        <div
          className="desktop-context-menu icon-context-menu"
          role="menu"
          style={{ left: `${iconContextMenu.x}px`, top: `${iconContextMenu.y}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="context-menu-item default-action"
            role="menuitem"
            style={{ fontWeight: 'bold' }}
            onClick={() => {
              soundManager.playSystemSound('menu-command');
              onLaunchApp(iconContextMenu.app.id);
              setIconContextMenu(null);
            }}
          >
            <span>Open</span>
          </button>
        </div>
      )}
    </div>
  );
}
