/**
 * Windows XP Professional Luna — Control Panel (Category & Classic View)
 * Modeled strictly after authentic Windows XP Luna references.
 */

import { useState } from 'react';
import { useWindowStore } from '../../os/windowStore';
import { XpAppIcon } from '../icons/XpAppIcon';
import type { XpIconId } from '../icons/XpAppIcon';
import { soundManager } from '../../sound/soundManager';
import { ExplorerToolbar } from './ExplorerToolbar';
import './ControlPanelApp.css';

interface CategoryItem {
  id: string;
  name: string;
  iconId: XpIconId;
  description: string;
  action?: () => void;
}

interface ClassicApplet {
  id: string;
  name: string;
  iconId: XpIconId;
  description: string;
  action?: () => void;
}

export function ControlPanelApp() {
  const [viewMode, setViewMode] = useState<'category' | 'classic'>('category');
  const [isControlPanelGroupOpen, setIsControlPanelGroupOpen] = useState(true);
  const [isSeeAlsoGroupOpen, setIsSeeAlsoGroupOpen] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFoldersOpen, setIsFoldersOpen] = useState(false);

  const openWindow = useWindowStore((state) => state.openWindow);

  const handleOpenSoundProperties = () => {
    soundManager.playSystemSound('click');
    openWindow('sound-properties', 'Sounds and Audio Devices Properties');
  };

  const handleOpenSystemProperties = () => {
    soundManager.playSystemSound('click');
    openWindow('system-info', 'System Properties');
  };

  const switchView = (newMode: 'category' | 'classic') => {
    soundManager.playSystemSound('click');
    setViewMode(newMode);
  };

  const categories: CategoryItem[] = [
    {
      id: 'appearance',
      name: 'Appearance and Themes',
      iconId: 'cp-appearance',
      description: 'Change the computer’s theme or background, or choose a screen saver',
      action: () => soundManager.playSystemSound('click'),
    },
    {
      id: 'printers',
      name: 'Printers and Other Hardware',
      iconId: 'cp-printers',
      description: 'View installed printers or fax printers, a mouse or keyboard, or add new hardware',
      action: () => soundManager.playSystemSound('click'),
    },
    {
      id: 'network',
      name: 'Network and Internet Connections',
      iconId: 'cp-network',
      description: 'Connect to the Internet, set up or change home or small office network',
      action: () => soundManager.playSystemSound('click'),
    },
    {
      id: 'users',
      name: 'User Accounts',
      iconId: 'cp-users',
      description: 'Change user account settings and passwords for people who share this computer',
      action: () => soundManager.playSystemSound('click'),
    },
    {
      id: 'programs',
      name: 'Add or Remove Programs',
      iconId: 'cp-programs',
      description: 'Install or remove programs and Windows components',
      action: () => soundManager.playSystemSound('click'),
    },
    {
      id: 'regional',
      name: 'Date, Time, Language, and Regional Options',
      iconId: 'cp-regional',
      description: 'Change the date, time, time zone, language, and regional preferences',
      action: () => soundManager.playSystemSound('click'),
    },
    {
      id: 'sounds',
      name: 'Sounds, Speech, and Audio Devices',
      iconId: 'cp-sounds',
      description: 'Adjust the system volume, change sound schemes, or configure audio devices',
      action: handleOpenSoundProperties,
    },
    {
      id: 'accessibility',
      name: 'Accessibility Options',
      iconId: 'cp-accessibility',
      description: 'Adjust your computer settings for vision, hearing, and mobility',
      action: () => soundManager.playSystemSound('click'),
    },
    {
      id: 'performance',
      name: 'Performance and Maintenance',
      iconId: 'cp-performance',
      description: 'View system information, reorganize hard disk space, or configure backups',
      action: handleOpenSystemProperties,
    },
    {
      id: 'security',
      name: 'Security Center',
      iconId: 'cp-security',
      description: 'Configure antivirus, firewall, and automatic update settings',
      action: () => soundManager.playSystemSound('click'),
    },
  ];

  const classicApplets: ClassicApplet[] = [
    {
      id: 'sounds-applet',
      name: 'Sounds and Audio Devices',
      iconId: 'cp-sounds',
      description: 'Configure system sounds and audio volume.',
      action: handleOpenSoundProperties,
    },
    {
      id: 'system-applet',
      name: 'System',
      iconId: 'system-properties',
      description: 'View workstation hardware, drivers, and configuration.',
      action: handleOpenSystemProperties,
    },
    {
      id: 'display-applet',
      name: 'Display',
      iconId: 'cp-appearance',
      description: 'Change workstation themes, background, and resolution.',
    },
    {
      id: 'network-applet',
      name: 'Network Connections',
      iconId: 'cp-network',
      description: 'Connect to remote robots and network adapters.',
    },
    {
      id: 'user-applet',
      name: 'User Accounts',
      iconId: 'cp-users',
      description: 'Manage Josiah and Guest workstation personas.',
    },
    {
      id: 'datetime-applet',
      name: 'Date and Time',
      iconId: 'cp-regional',
      description: 'Set the date, time, and time zone.',
    },
    {
      id: 'security-applet',
      name: 'Security Center',
      iconId: 'cp-security',
      description: 'Workstation security and firewall management.',
    },
    {
      id: 'hardware-applet',
      name: 'Printers and Faxes',
      iconId: 'printer',
      description: 'Manage local and network printers.',
    },
  ];

  const q = searchQuery.toLowerCase().trim();
  const filteredCategories = q
    ? categories.filter((c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))
    : categories;
  const filteredApplets = q
    ? classicApplets.filter((a) => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q))
    : classicApplets;

  return (
    <div className="xp-control-panel-app" role="region" aria-label="Control Panel">
      {/* Explorer Menu Bar */}
      <div className="xp-explorer-menubar" role="menubar">
        <span className="xp-menu-btn" role="menuitem">File</span>
        <span className="xp-menu-btn" role="menuitem">Edit</span>
        <span className="xp-menu-btn" role="menuitem">View</span>
        <span className="xp-menu-btn" role="menuitem">Favorites</span>
        <span className="xp-menu-btn" role="menuitem">Tools</span>
        <span className="xp-menu-btn" role="menuitem">Help</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', paddingRight: 6 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M4 4 L 11 4 L 11 11 L 4 11 Z" fill="#ff5733" />
            <path d="M13 4 L 20 4 L 20 11 L 13 11 Z" fill="#7ad818" />
            <path d="M4 13 L 11 13 L 11 20 L 4 20 Z" fill="#38a5ff" />
            <path d="M13 13 L 20 13 L 20 20 L 13 20 Z" fill="#ffdd33" />
          </svg>
        </div>
      </div>

      {/* Explorer Toolbar */}
      <ExplorerToolbar
        canGoBack={false}
        canGoForward={false}
        canGoUp={false}
        isSearchOpen={isSearchOpen}
        onToggleSearch={() => {
          setIsSearchOpen((prev) => {
            const next = !prev;
            if (!next) setSearchQuery('');
            return next;
          });
        }}
        isFoldersOpen={isFoldersOpen}
        onToggleFolders={() => setIsFoldersOpen((prev) => !prev)}
        viewMode={viewMode === 'category' ? 'tiles' : 'icons'}
        onChangeViewMode={(mode) => switchView(mode === 'tiles' ? 'category' : 'classic')}
        supportedViewModes={['tiles', 'icons']}
      />

      {/* Address Bar */}
      <div className="xp-explorer-addressbar">
        <span className="xp-address-label">Address</span>
        <div className="xp-address-box">
          <XpAppIcon id="control-panel" size={16} />
          <span className="xp-address-text">Control Panel</span>
          <span className="xp-address-arrow">▼</span>
        </div>
        <button type="button" className="xp-address-go-btn" onClick={() => soundManager.playSystemSound('click')}>
          <span style={{ color: '#00aa00', fontWeight: 'bold' }}>➔</span>
          <span>Go</span>
        </button>
      </div>

      {/* Main Body */}
      <div className="xp-cp-body">
        {/* Left Task Pane (Blue) */}
        <div className="xp-cp-left-pane">
          {isSearchOpen ? (
            /* Search Companion */
            <div className="xp-search-companion" style={{ margin: '8px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <XpAppIcon id="search" size={20} />
                <strong style={{ fontSize: 11, color: '#003399' }}>Search Tasks</strong>
              </div>
              <input
                type="text"
                className="xp-search-input"
                placeholder="Search applets or settings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: '#666' }}>
                  {viewMode === 'category' ? filteredCategories.length : filteredApplets.length} result(s)
                </span>
                {searchQuery && (
                  <button
                    type="button"
                    style={{ fontSize: 10, cursor: 'pointer', padding: '1px 6px' }}
                    onClick={() => setSearchQuery('')}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          ) : null}

          {/* Group 1: Control Panel Actions */}
          <div className="xp-cp-panel-group">
            <div
              className="xp-cp-group-header"
              onClick={() => setIsControlPanelGroupOpen((prev) => !prev)}
            >
              <span className="xp-cp-group-title">Control Panel</span>
              <span className="xp-cp-group-chevron">{isControlPanelGroupOpen ? '▲' : '▼'}</span>
            </div>
            {isControlPanelGroupOpen && (
              <div className="xp-cp-group-content">
                <button
                  type="button"
                  className="xp-cp-link-btn"
                  onClick={() => {
                    soundManager.playSystemSound('click');
                    switchView(viewMode === 'category' ? 'classic' : 'category');
                  }}
                >
                  <XpAppIcon id={viewMode === 'category' ? 'control-panel' : 'cp-appearance'} size={16} />
                  <span>{viewMode === 'category' ? 'Switch to Classic View' : 'Switch to Category View'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Group 2: See Also */}
          <div className="xp-cp-panel-group">
            <div
              className="xp-cp-group-header"
              onClick={() => setIsSeeAlsoGroupOpen((prev) => !prev)}
            >
              <span className="xp-cp-group-title">See Also</span>
              <span className="xp-cp-group-chevron">{isSeeAlsoGroupOpen ? '▲' : '▼'}</span>
            </div>
            {isSeeAlsoGroupOpen && (
              <div className="xp-cp-group-content">
                <button type="button" className="xp-cp-link-btn" onClick={() => soundManager.playSystemSound('click')}>
                  <XpAppIcon id="globe" size={16} />
                  <span>Windows Update</span>
                </button>
                <button type="button" className="xp-cp-link-btn" onClick={() => soundManager.playSystemSound('click')}>
                  <XpAppIcon id="help-support" size={16} />
                  <span>Help and Support</span>
                </button>
                <button type="button" className="xp-cp-link-btn" onClick={() => soundManager.playSystemSound('click')}>
                  <XpAppIcon id="gear" size={16} />
                  <span>Other Control Panel Options</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Main Content Pane */}
        <div className="xp-cp-main-pane">
          {viewMode === 'category' ? (
            <>
              <h1 className="xp-cp-main-heading">Pick a category</h1>
              <div className="xp-cp-category-grid" role="list">
                {filteredCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className={`xp-cp-category-card${cat.id === 'sounds' ? ' target-category' : ''}`}
                    role="listitem"
                    tabIndex={0}
                    onClick={cat.action}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        cat.action?.();
                      }
                    }}
                  >
                    <div className="xp-cp-card-icon">
                      <XpAppIcon id={cat.iconId} size={36} />
                    </div>
                    <div className="xp-cp-card-text">
                      <div className="xp-cp-card-title">{cat.name}</div>
                      <div className="xp-cp-card-desc">{cat.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            /* Classic View */
            <>
              <div className="xp-cp-classic-header">
                <strong>Control Panel</strong> (Classic View)
              </div>
              <div className="xp-cp-classic-grid" role="list">
                {filteredApplets.map((applet) => (
                  <div
                    key={applet.id}
                    className="xp-cp-classic-item"
                    role="listitem"
                    tabIndex={0}
                    onClick={applet.action}
                    onDoubleClick={applet.action}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        applet.action?.();
                      }
                    }}
                  >
                    <XpAppIcon id={applet.iconId} size={32} />
                    <span className="xp-cp-classic-name">{applet.name}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
