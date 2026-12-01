/**
 * Windows XP Professional Luna — Authentic Explorer Toolbar
 * Reusable, shared toolbar conforming to standard Windows XP Explorer design.
 */

import { useState, useRef, useEffect } from 'react';
import { soundManager } from '../../sound/soundManager';
import { XpAppIcon } from '../icons/XpAppIcon';
import './ExplorerToolbar.css';

export type ExplorerViewMode = 'tiles' | 'icons' | 'list' | 'details';

export interface ExplorerToolbarProps {
  canGoBack?: boolean;
  canGoForward?: boolean;
  canGoUp?: boolean;
  onBack?: () => void;
  onForward?: () => void;
  onUp?: () => void;

  isSearchOpen?: boolean;
  onToggleSearch?: () => void;

  isFoldersOpen?: boolean;
  onToggleFolders?: () => void;

  viewMode?: ExplorerViewMode;
  onChangeViewMode?: (mode: ExplorerViewMode) => void;
  supportedViewModes?: ExplorerViewMode[];
}

function UpIcon({ disabled }: { disabled?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      {/* Folder body */}
      <path
        d="M2 7 C2 5.5 3.5 5 5 5 L10 5 L12 7 L20 7 C21.5 7 22 8 22 9.5 L22 18 C22 19.5 21 20 19.5 20 L4.5 20 C3 20 2 19 2 17.5 Z"
        fill={disabled ? '#c0c0c0' : '#ffe177'}
        stroke={disabled ? '#888888' : '#c48f19'}
        strokeWidth="1.2"
      />
      <path
        d="M3 9.5 L21 9.5 L19.5 19 L4.5 19 Z"
        fill={disabled ? '#dcdcdc' : '#ffd043'}
        stroke={disabled ? '#999999' : '#b7800e'}
        strokeWidth="1.2"
      />
      {/* Up Arrow */}
      <path
        d="M12 7.5 L7.5 12.5 L10.5 12.5 L10.5 17.5 L13.5 17.5 L13.5 12.5 L16.5 12.5 Z"
        fill={disabled ? '#888888' : '#27a52e'}
        stroke={disabled ? '#555555' : '#146313'}
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FoldersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      {/* Main Folder */}
      <path
        d="M2 6 C2 5 3 4.5 4 4.5 L9 4.5 L11 6.5 L18 6.5 C19 6.5 19.5 7.5 19.5 8.5 L19.5 16 C19.5 17 19 17.5 18 17.5 L4 17.5 C3 17.5 2 17 2 16 Z"
        fill="#ffd043"
        stroke="#b7800e"
        strokeWidth="1.2"
      />
      {/* Directory tree line */}
      <path d="M6 13 L6 19.5 L11 19.5" stroke="#555555" strokeWidth="1.2" strokeLinecap="square" />
      {/* Subfolder */}
      <rect x="11" y="16" width="10" height="7" rx="1" fill="#ffe177" stroke="#c48f19" strokeWidth="1" />
    </svg>
  );
}

function ViewsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      {/* Window / view frame */}
      <rect x="3" y="4" width="18" height="16" rx="1.5" fill="#ffffff" stroke="#316ac5" strokeWidth="1.5" />
      <rect x="3" y="4" width="18" height="4" fill="#316ac5" />
      {/* Thumbnails/List indication */}
      <rect x="5.5" y="10.5" width="4.5" height="3.5" fill="#4d8ee8" />
      <rect x="12" y="10.5" width="6.5" height="1.5" fill="#888888" />
      <rect x="12" y="13" width="5" height="1" fill="#aaaaaa" />
      <rect x="5.5" y="15.5" width="4.5" height="3" fill="#4d8ee8" />
      <rect x="12" y="15.5" width="6.5" height="1.5" fill="#888888" />
    </svg>
  );
}

export function ExplorerToolbar({
  canGoBack = false,
  canGoForward = false,
  canGoUp = false,
  onBack,
  onForward,
  onUp,
  isSearchOpen = false,
  onToggleSearch,
  isFoldersOpen = false,
  onToggleFolders,
  viewMode = 'details',
  onChangeViewMode,
  supportedViewModes = ['tiles', 'icons', 'list', 'details'],
}: ExplorerToolbarProps) {
  const [isViewsMenuOpen, setIsViewsMenuOpen] = useState(false);
  const viewsWrapperRef = useRef<HTMLDivElement>(null);

  // Close views menu on outside click
  useEffect(() => {
    if (!isViewsMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (viewsWrapperRef.current && !viewsWrapperRef.current.contains(e.target as Node)) {
        setIsViewsMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [isViewsMenuOpen]);

  const handleBackClick = () => {
    if (!canGoBack) return;
    soundManager.playSystemSound('click');
    onBack?.();
  };

  const handleForwardClick = () => {
    if (!canGoForward) return;
    soundManager.playSystemSound('click');
    onForward?.();
  };

  const handleUpClick = () => {
    if (!canGoUp) return;
    soundManager.playSystemSound('click');
    onUp?.();
  };

  const handleSearchClick = () => {
    soundManager.playSystemSound('click');
    onToggleSearch?.();
  };

  const handleFoldersClick = () => {
    soundManager.playSystemSound('click');
    onToggleFolders?.();
  };

  const handleViewsButtonClick = () => {
    soundManager.playSystemSound('click');
    setIsViewsMenuOpen((prev) => !prev);
  };

  const handleSelectViewMode = (mode: ExplorerViewMode) => {
    soundManager.playSystemSound('click');
    onChangeViewMode?.(mode);
    setIsViewsMenuOpen(false);
  };

  return (
    <div className="xp-explorer-toolbar" role="toolbar" aria-label="Standard Buttons">
      {/* Gripper */}
      <div className="xp-toolbar-grip" aria-hidden="true" />

      {/* Group 1: Navigation */}
      <div className="xp-toolbar-group" role="group" aria-label="Navigation">
        <button
          type="button"
          className={`xp-toolbar-btn xp-tool-btn${!canGoBack ? ' disabled' : ''}`}
          disabled={!canGoBack}
          onClick={handleBackClick}
          title="Back"
          aria-label="Back"
        >
          <div className={`xp-toolbar-circle-back${!canGoBack ? ' disabled' : ''}`}>◀</div>
          <span>Back</span>
          <span className="xp-toolbar-dropdown-arrow">▼</span>
        </button>

        <button
          type="button"
          className={`xp-toolbar-btn xp-tool-btn${!canGoForward ? ' disabled' : ''}`}
          disabled={!canGoForward}
          onClick={handleForwardClick}
          title="Forward"
          aria-label="Forward"
        >
          <div className={`xp-toolbar-circle-forward${!canGoForward ? ' disabled' : ''}`}>▶</div>
          <span className="xp-toolbar-dropdown-arrow">▼</span>
        </button>

        <button
          type="button"
          className={`xp-toolbar-btn xp-tool-btn${!canGoUp ? ' disabled' : ''}`}
          disabled={!canGoUp}
          onClick={handleUpClick}
          title="Up"
          aria-label="Up"
        >
          <UpIcon disabled={!canGoUp} />
        </button>
      </div>

      {/* Separator */}
      <div className="xp-toolbar-separator" aria-hidden="true" />

      {/* Group 2: Explorer Tools */}
      <div className="xp-toolbar-group" role="group" aria-label="Explorer Tools">
        <button
          type="button"
          className={`xp-toolbar-btn xp-tool-btn${isSearchOpen ? ' active' : ''}`}
          onClick={handleSearchClick}
          title="Search"
          aria-label="Search"
          aria-pressed={isSearchOpen}
        >
          <XpAppIcon id="search" size={16} />
          <span>Search</span>
        </button>

        <button
          type="button"
          className={`xp-toolbar-btn xp-tool-btn${isFoldersOpen ? ' active' : ''}`}
          onClick={handleFoldersClick}
          title="Folders"
          aria-label="Folders"
          aria-pressed={isFoldersOpen}
        >
          <FoldersIcon />
          <span>Folders</span>
        </button>
      </div>

      {/* Separator */}
      <div className="xp-toolbar-separator" aria-hidden="true" />

      {/* Group 3: View Controls */}
      <div className="xp-toolbar-group" role="group" aria-label="View Controls">
        <div className="xp-toolbar-views-wrapper" ref={viewsWrapperRef}>
          <button
            type="button"
            className={`xp-toolbar-btn xp-tool-btn${isViewsMenuOpen ? ' active' : ''}`}
            onClick={handleViewsButtonClick}
            title="Views"
            aria-label="Views"
            aria-haspopup="true"
            aria-expanded={isViewsMenuOpen}
          >
            <ViewsIcon />
            <span className="xp-toolbar-dropdown-arrow">▼</span>
          </button>

          {isViewsMenuOpen && (
            <div className="xp-toolbar-views-menu" role="menu">
              {supportedViewModes.map((mode) => {
                const label =
                  mode === 'tiles'
                    ? 'Tiles'
                    : mode === 'icons'
                    ? 'Icons'
                    : mode === 'list'
                    ? 'List'
                    : 'Details';
                const isSelected = viewMode === mode;
                return (
                  <div
                    key={mode}
                    className="xp-toolbar-views-menu-item"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectViewMode(mode)}
                  >
                    <span className="xp-toolbar-views-bullet">{isSelected ? '●' : ''}</span>
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
