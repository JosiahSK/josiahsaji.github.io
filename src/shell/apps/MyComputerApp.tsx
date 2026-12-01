/**
 * Windows XP Professional Luna — My Computer Explorer Window
 * Recreates the classic Windows XP Explorer window matching authentic Luna Blue design.
 * Features genuine hierarchical location navigation, address bar tracking, and history management.
 */

import { useState } from 'react';
import { useWindowStore } from '../../os/windowStore';
import { XpAppIcon } from '../icons/XpAppIcon';
import { soundManager } from '../../sound/soundManager';
import { ExplorerToolbar } from './ExplorerToolbar';
import type { ExplorerViewMode } from './ExplorerToolbar';
import './MyComputerApp.css';

export type ComputerLocationId = 'my-computer' | 'drive-c' | 'shared' | 'user-docs' | 'drive-a' | 'drive-d';

export interface DriveOrFolderItem {
  id: string;
  name: string;
  type: string;
  totalSize: string;
  freeSpace: string;
  iconId: string;
  action: () => void;
}

export interface ExplorerLocationDef {
  id: ComputerLocationId;
  name: string;
  address: string;
  iconId: string;
  parentId: ComputerLocationId | null;
  typeName: string;
}

const LOCATION_DEFS: Record<ComputerLocationId, ExplorerLocationDef> = {
  'my-computer': {
    id: 'my-computer',
    name: 'My Computer',
    address: 'My Computer',
    iconId: 'my-computer',
    parentId: null,
    typeName: 'System Folder',
  },
  'drive-c': {
    id: 'drive-c',
    name: 'Local Disk (C:)',
    address: 'C:\\',
    iconId: 'hard-drive',
    parentId: 'my-computer',
    typeName: 'Local Disk',
  },
  shared: {
    id: 'shared',
    name: 'Shared Documents',
    address: 'C:\\Documents and Settings\\All Users\\Documents',
    iconId: 'shared-folder',
    parentId: 'my-computer',
    typeName: 'File Folder',
  },
  'user-docs': {
    id: 'user-docs',
    name: "Josiah's Documents",
    address: 'C:\\Documents and Settings\\Josiah\\My Documents',
    iconId: 'user-folder',
    parentId: 'my-computer',
    typeName: 'File Folder',
  },
  'drive-a': {
    id: 'drive-a',
    name: '3½ Floppy (A:)',
    address: 'A:\\',
    iconId: 'floppy-drive',
    parentId: 'my-computer',
    typeName: '3½-Inch Floppy Disk',
  },
  'drive-d': {
    id: 'drive-d',
    name: 'CD Drive (D:)',
    address: 'D:\\',
    iconId: 'cd-drive',
    parentId: 'my-computer',
    typeName: 'CD-ROM Drive',
  },
};

export function MyComputerApp() {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [isSystemTasksOpen, setIsSystemTasksOpen] = useState(true);
  const [isOtherPlacesOpen, setIsOtherPlacesOpen] = useState(true);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);

  // Explorer toolbar states (presentation controls; do not pollute navigation history)
  const [viewMode, setViewMode] = useState<ExplorerViewMode>('tiles');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFoldersOpen, setIsFoldersOpen] = useState(false);

  // Genuine Location Navigation History
  const [history, setHistory] = useState<ComputerLocationId[]>(['my-computer']);
  const [historyIndex, setHistoryIndex] = useState(0);

  const openWindow = useWindowStore((state) => state.openWindow);

  const currentLocationId = history[historyIndex] || 'my-computer';
  const currentLocation = LOCATION_DEFS[currentLocationId] || LOCATION_DEFS['my-computer'];

  const handleOpenApp = (appId: string, title?: string) => {
    soundManager.playSystemSound('click');
    openWindow(appId, title);
  };

  const navigateTo = (newLocId: ComputerLocationId) => {
    if (newLocId === currentLocationId) return;
    soundManager.playSystemSound('click');
    setSelectedItem(null);
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(newLocId);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      soundManager.playSystemSound('click');
      setSelectedItem(null);
      setHistoryIndex((prev) => prev - 1);
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      soundManager.playSystemSound('click');
      setSelectedItem(null);
      setHistoryIndex((prev) => prev + 1);
    }
  };

  const handleUp = () => {
    if (currentLocation.parentId) {
      navigateTo(currentLocation.parentId);
    }
  };

  const handleToggleSearch = () => {
    setIsSearchOpen((prev) => {
      const next = !prev;
      if (!next) setSearchQuery('');
      return next;
    });
  };

  const handleToggleFolders = () => {
    setIsFoldersOpen((prev) => !prev);
  };

  const handleChangeViewMode = (mode: ExplorerViewMode) => {
    setViewMode(mode);
  };

  // Root Location Items (My Computer)
  const filesItems: DriveOrFolderItem[] = [
    {
      id: 'shared',
      name: 'Shared Documents',
      type: 'File Folder',
      totalSize: '—',
      freeSpace: '—',
      iconId: 'shared-folder',
      action: () => navigateTo('shared'),
    },
    {
      id: 'user-docs',
      name: "Josiah's Documents",
      type: 'File Folder',
      totalSize: '—',
      freeSpace: '—',
      iconId: 'user-folder',
      action: () => navigateTo('user-docs'),
    },
  ];

  const hardDrives: DriveOrFolderItem[] = [
    {
      id: 'drive-c',
      name: 'Local Disk (C:)',
      type: 'Local Disk',
      totalSize: '74.5 GB',
      freeSpace: '48.2 GB',
      iconId: 'hard-drive',
      action: () => navigateTo('drive-c'),
    },
  ];

  const removableDrives: DriveOrFolderItem[] = [
    {
      id: 'drive-a',
      name: '3½ Floppy (A:)',
      type: '3½-Inch Floppy Disk',
      totalSize: '1.44 MB',
      freeSpace: '1.44 MB',
      iconId: 'floppy-drive',
      action: () => navigateTo('drive-a'),
    },
    {
      id: 'drive-d',
      name: 'CD Drive (D:)',
      type: 'CD-ROM Drive',
      totalSize: '650 MB',
      freeSpace: '0 bytes',
      iconId: 'cd-drive',
      action: () => navigateTo('drive-d'),
    },
  ];

  const rootItems = [...filesItems, ...hardDrives, ...removableDrives];

  // Child Location Items
  const childLocationItems: Record<Exclude<ComputerLocationId, 'my-computer'>, DriveOrFolderItem[]> = {
    'drive-c': [
      {
        id: 'c-docs',
        name: 'Documents and Settings',
        type: 'File Folder',
        totalSize: '—',
        freeSpace: '—',
        iconId: 'shared-folder',
        action: () => navigateTo('user-docs'),
      },
      {
        id: 'c-prog',
        name: 'Program Files',
        type: 'File Folder',
        totalSize: '—',
        freeSpace: '—',
        iconId: 'shared-folder',
        action: () => soundManager.playSystemSound('ding'),
      },
      {
        id: 'c-win',
        name: 'WINDOWS',
        type: 'File Folder',
        totalSize: '—',
        freeSpace: '—',
        iconId: 'shared-folder',
        action: () => soundManager.playSystemSound('ding'),
      },
      {
        id: 'c-ros2',
        name: 'ros2_ws',
        type: 'ROS 2 Workspace',
        totalSize: '—',
        freeSpace: '—',
        iconId: 'terminal',
        action: () => handleOpenApp('terminal', 'Local Disk (C:) - ros2_ws'),
      },
      {
        id: 'c-catkin',
        name: 'catkin_ws',
        type: 'Robotics Build Workspace',
        totalSize: '—',
        freeSpace: '—',
        iconId: 'terminal',
        action: () => handleOpenApp('terminal', 'Local Disk (C:) - catkin_ws'),
      },
      {
        id: 'c-emb',
        name: 'embedded',
        type: 'Firmware Projects',
        totalSize: '—',
        freeSpace: '—',
        iconId: 'chip',
        action: () => handleOpenApp('terminal', 'Local Disk (C:) - embedded'),
      },
    ],
    shared: [
      {
        id: 'sh-amr',
        name: 'Autonomous Mobile Robot',
        type: 'Robotics Project',
        totalSize: '—',
        freeSpace: '—',
        iconId: 'tractor',
        action: () => handleOpenApp('projects', 'Autonomous Mobile Robot'),
      },
      {
        id: 'sh-quad',
        name: 'Quadruped Kinematics',
        type: 'Robotics Project',
        totalSize: '—',
        freeSpace: '—',
        iconId: 'embedded',
        action: () => handleOpenApp('projects', 'Quadruped Kinematics'),
      },
      {
        id: 'sh-teach',
        name: 'Teaching Robot ROS 2 Jazzy',
        type: 'Robotics Project',
        totalSize: '—',
        freeSpace: '—',
        iconId: 'terminal',
        action: () => handleOpenApp('projects', 'Teaching Robot ROS 2 Jazzy'),
      },
    ],
    'user-docs': [
      {
        id: 'ud-resume',
        name: 'Josiah_Saji_Resume.pdf',
        type: 'PDF Document',
        totalSize: '412 KB',
        freeSpace: '—',
        iconId: 'my-documents',
        action: () => handleOpenApp('resume', "Josiah's Documents"),
      },
      {
        id: 'ud-notes',
        name: 'research_notes.txt',
        type: 'Text Document',
        totalSize: '14 KB',
        freeSpace: '—',
        iconId: 'my-documents',
        action: () => soundManager.playSystemSound('ding'),
      },
      {
        id: 'ud-kin',
        name: 'kinematics_derivation.tex',
        type: 'LaTeX Document',
        totalSize: '28 KB',
        freeSpace: '—',
        iconId: 'my-documents',
        action: () => soundManager.playSystemSound('ding'),
      },
    ],
    'drive-a': [],
    'drive-d': [
      {
        id: 'd-setup',
        name: 'setup.exe',
        type: 'Application',
        totalSize: '1,420 KB',
        freeSpace: '0 bytes',
        iconId: 'gear',
        action: () => soundManager.playSystemSound('ding'),
      },
      {
        id: 'd-inf',
        name: 'autorun.inf',
        type: 'Setup Information',
        totalSize: '1 KB',
        freeSpace: '0 bytes',
        iconId: 'my-documents',
        action: () => soundManager.playSystemSound('ding'),
      },
      {
        id: 'd-read',
        name: 'readme.txt',
        type: 'Text Document',
        totalSize: '8 KB',
        freeSpace: '0 bytes',
        iconId: 'my-documents',
        action: () => soundManager.playSystemSound('ding'),
      },
    ],
  };

  const isRoot = currentLocationId === 'my-computer';
  const currentItems = isRoot
    ? rootItems
    : childLocationItems[currentLocationId as Exclude<ComputerLocationId, 'my-computer'>] || [];

  const query = searchQuery.toLowerCase().trim();
  const filteredCurrentItems = query
    ? currentItems.filter((i) => i.name.toLowerCase().includes(query) || i.type.toLowerCase().includes(query))
    : currentItems;

  const filteredFiles = query ? filesItems.filter((i) => i.name.toLowerCase().includes(query)) : filesItems;
  const filteredHard = query ? hardDrives.filter((i) => i.name.toLowerCase().includes(query)) : hardDrives;
  const filteredRemovable = query ? removableDrives.filter((i) => i.name.toLowerCase().includes(query)) : removableDrives;
  const totalVisibleCount = isRoot
    ? filteredFiles.length + filteredHard.length + filteredRemovable.length
    : filteredCurrentItems.length;

  return (
    <div className="xp-explorer-window" role="region" aria-label="My Computer">
      {/* Menu Bar */}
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

      {/* Shared Explorer Toolbar */}
      <ExplorerToolbar
        canGoBack={historyIndex > 0}
        canGoForward={historyIndex < history.length - 1}
        canGoUp={currentLocation.parentId !== null}
        onBack={handleBack}
        onForward={handleForward}
        onUp={handleUp}
        isSearchOpen={isSearchOpen}
        onToggleSearch={handleToggleSearch}
        isFoldersOpen={isFoldersOpen}
        onToggleFolders={handleToggleFolders}
        viewMode={viewMode}
        onChangeViewMode={handleChangeViewMode}
      />

      {/* Address Bar */}
      <div className="xp-explorer-addressbar">
        <span className="xp-address-label">Address</span>
        <div className="xp-address-box">
          <XpAppIcon id={currentLocation.iconId} size={16} />
          <span className="xp-address-text">{currentLocation.address}</span>
          <span className="xp-address-arrow">▼</span>
        </div>
        <button type="button" className="xp-address-go-btn" onClick={() => soundManager.playSystemSound('click')}>
          <span style={{ color: '#00aa00', fontWeight: 'bold' }}>➔</span>
          <span>Go</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="xp-explorer-body">
        {/* Left Task Pane */}
        <div className="xp-explorer-left-pane">
          {isSearchOpen ? (
            /* Search Companion */
            <div className="xp-search-companion">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <XpAppIcon id="search" size={20} />
                <strong style={{ fontSize: 11, color: '#003399' }}>Search Companion</strong>
              </div>
              <p style={{ margin: '4px 0', fontSize: 11, color: '#333' }}>
                Search for drives and files:
              </p>
              <input
                type="text"
                className="xp-search-input"
                placeholder="Drive name or folder..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: '#666' }}>
                  {totalVisibleCount} item(s) found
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
          ) : isFoldersOpen ? (
            /* Folders Directory Tree */
            <div className="xp-task-group">
              <div className="xp-task-header">
                <span className="xp-task-title">Folders</span>
              </div>
              <div className="xp-task-content" style={{ padding: '6px 4px' }}>
                <div className="xp-folder-tree">
                  <div className="xp-tree-node">
                    <XpAppIcon id="system-info" size={14} />
                    <span>Desktop</span>
                  </div>
                  <div className="xp-tree-children">
                    <button
                      type="button"
                      className={`xp-tree-node${currentLocationId === 'user-docs' ? ' active' : ''}`}
                      onClick={() => navigateTo('user-docs')}
                    >
                      <XpAppIcon id="my-documents" size={14} />
                      <span>My Documents</span>
                    </button>
                    <div
                      className={`xp-tree-node${isRoot ? ' active' : ''}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigateTo('my-computer')}
                    >
                      <XpAppIcon id="my-computer" size={14} />
                      <strong>My Computer</strong>
                    </div>
                    <div className="xp-tree-children">
                      {rootItems.map((item) => (
                        <div
                          key={item.id}
                          className={`xp-tree-node${currentLocationId === item.id ? ' active' : ''}`}
                          onClick={() => {
                            setSelectedItem(item.id);
                            item.action();
                          }}
                        >
                          <XpAppIcon id={item.iconId} size={14} />
                          <span>{item.name}</span>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="xp-tree-node"
                      onClick={() => handleOpenApp('recycle-bin', 'Recycle Bin')}
                    >
                      <XpAppIcon id="recycle-bin" size={14} />
                      <span>Recycle Bin</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Normal System Tasks Pane */
            <>
              {/* System Tasks */}
              <div className="xp-task-group">
                <div className="xp-task-header" onClick={() => setIsSystemTasksOpen((prev) => !prev)}>
                  <span className="xp-task-title">System Tasks</span>
                  <span className="xp-task-chevron">{isSystemTasksOpen ? '▲' : '▼'}</span>
                </div>
                {isSystemTasksOpen && (
                  <div className="xp-task-content">
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={() => handleOpenApp('system-info', 'System Properties')}
                    >
                      <XpAppIcon id="system-properties" size={16} />
                      <span>View system information</span>
                    </button>
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={() => handleOpenApp('control-panel', 'Control Panel')}
                    >
                      <XpAppIcon id="cp-programs" size={16} />
                      <span>Add or remove programs</span>
                    </button>
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={() => handleOpenApp('control-panel', 'Control Panel')}
                    >
                      <XpAppIcon id="control-panel" size={16} />
                      <span>Change a setting</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Other Places */}
              <div className="xp-task-group">
                <div className="xp-task-header" onClick={() => setIsOtherPlacesOpen((prev) => !prev)}>
                  <span className="xp-task-title">Other Places</span>
                  <span className="xp-task-chevron">{isOtherPlacesOpen ? '▲' : '▼'}</span>
                </div>
                {isOtherPlacesOpen && (
                  <div className="xp-task-content">
                    {!isRoot && (
                      <button
                        type="button"
                        className="xp-task-link"
                        onClick={() => navigateTo('my-computer')}
                      >
                        <XpAppIcon id="my-computer" size={16} />
                        <span>My Computer</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={() => soundManager.playSystemSound('click')}
                    >
                      <XpAppIcon id="network-places" size={16} />
                      <span>My Network Places</span>
                    </button>
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={() => navigateTo('user-docs')}
                    >
                      <XpAppIcon id="my-documents" size={16} />
                      <span>My Documents</span>
                    </button>
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={() => navigateTo('shared')}
                    >
                      <XpAppIcon id="shared-folder" size={16} />
                      <span>Shared Documents</span>
                    </button>
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={() => handleOpenApp('control-panel', 'Control Panel')}
                    >
                      <XpAppIcon id="control-panel" size={16} />
                      <span>Control Panel</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="xp-task-group">
                <div className="xp-task-header" onClick={() => setIsDetailsOpen((prev) => !prev)}>
                  <span className="xp-task-title">Details</span>
                  <span className="xp-task-chevron">{isDetailsOpen ? '▲' : '▼'}</span>
                </div>
                {isDetailsOpen && (
                  <div className="xp-task-content" style={{ padding: '8px 10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <XpAppIcon id={currentLocation.iconId} size={24} />
                      <div>
                        <strong style={{ fontSize: 11, display: 'block' }}>{currentLocation.name}</strong>
                        <span style={{ fontSize: 10, color: '#555' }}>{currentLocation.typeName}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Content Pane */}
        <div
          className={`xp-explorer-right-pane${viewMode === 'icons' ? ' xp-computer-icons-view' : viewMode === 'list' ? ' xp-computer-list-view' : ''}`}
          onClick={() => setSelectedItem(null)}
        >
          {isRoot ? (
            /* Root: My Computer View */
            viewMode === 'details' ? (
              /* Details Mode */
              <table className="xp-computer-details-table">
                <thead>
                  <tr>
                    <th style={{ width: '40%' }}>Name</th>
                    <th style={{ width: '25%' }}>Type</th>
                    <th style={{ width: '18%' }}>Total Size</th>
                    <th style={{ width: '17%' }}>Free Space</th>
                  </tr>
                </thead>
                <tbody>
                  {rootItems
                    .filter((item) => (query ? item.name.toLowerCase().includes(query) : true))
                    .map((item) => {
                      const isSelected = selectedItem === item.id;
                      return (
                        <tr
                          key={item.id}
                          className={`xp-computer-details-row${isSelected ? ' selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItem(item.id);
                          }}
                          onDoubleClick={item.action}
                        >
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <XpAppIcon id={item.iconId} size={16} />
                              <span className="xp-item-label">{item.name}</span>
                            </div>
                          </td>
                          <td>{item.type}</td>
                          <td>{item.totalSize}</td>
                          <td>{item.freeSpace}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            ) : (
              /* Tiles, Icons, or List Modes */
              <>
                {/* Section 1: Files Stored on This Computer */}
                {filteredFiles.length > 0 && (
                  <div className="xp-drive-group">
                    <div className="xp-group-heading">
                      <span>Files Stored on This Computer</span>
                      <div className="xp-heading-line" />
                    </div>
                    <div className="xp-group-items">
                      {filteredFiles.map((item) => {
                        const isSelected = selectedItem === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`xp-folder-item${isSelected ? ' selected' : ''}`}
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedItem(item.id);
                            }}
                            onDoubleClick={item.action}
                          >
                            <XpAppIcon id={item.iconId} size={32} />
                            <span className="xp-item-label">{item.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Section 2: Hard Disk Drives */}
                {filteredHard.length > 0 && (
                  <div className="xp-drive-group">
                    <div className="xp-group-heading">
                      <span>Hard Disk Drives</span>
                      <div className="xp-heading-line" />
                    </div>
                    <div className="xp-group-items">
                      {filteredHard.map((item) => {
                        const isSelected = selectedItem === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`xp-folder-item${isSelected ? ' selected' : ''}`}
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedItem(item.id);
                            }}
                            onDoubleClick={item.action}
                          >
                            <XpAppIcon id={item.iconId} size={32} />
                            <span className="xp-item-label">{item.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Section 3: Devices with Removable Storage */}
                {filteredRemovable.length > 0 && (
                  <div className="xp-drive-group">
                    <div className="xp-group-heading">
                      <span>Devices with Removable Storage</span>
                      <div className="xp-heading-line" />
                    </div>
                    <div className="xp-group-items">
                      {filteredRemovable.map((item) => {
                        const isSelected = selectedItem === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`xp-folder-item${isSelected ? ' selected' : ''}`}
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedItem(item.id);
                            }}
                            onDoubleClick={item.action}
                          >
                            <XpAppIcon id={item.iconId} size={32} />
                            <span className="xp-item-label">{item.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )
          ) : (
            /* Child Location View */
            filteredCurrentItems.length === 0 ? (
              <div style={{ padding: '24px', color: '#666', fontStyle: 'italic', fontSize: '11px' }}>
                This folder is empty.
              </div>
            ) : viewMode === 'details' ? (
              <table className="xp-computer-details-table">
                <thead>
                  <tr>
                    <th style={{ width: '45%' }}>Name</th>
                    <th style={{ width: '30%' }}>Type</th>
                    <th style={{ width: '25%' }}>Size</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCurrentItems.map((item) => {
                    const isSelected = selectedItem === item.id;
                    return (
                      <tr
                        key={item.id}
                        className={`xp-computer-details-row${isSelected ? ' selected' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(item.id);
                        }}
                        onDoubleClick={item.action}
                      >
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <XpAppIcon id={item.iconId} size={16} />
                            <span className="xp-item-label">{item.name}</span>
                          </div>
                        </td>
                        <td>{item.type}</td>
                        <td>{item.totalSize}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="xp-drive-group">
                <div className="xp-group-items">
                  {filteredCurrentItems.map((item) => {
                    const isSelected = selectedItem === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`xp-folder-item${isSelected ? ' selected' : ''}`}
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(item.id);
                        }}
                        onDoubleClick={item.action}
                      >
                        <XpAppIcon id={item.iconId} size={32} />
                        <span className="xp-item-label">{item.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Explorer Status Bar */}
      <div className="xp-explorer-statusbar" role="status">
        <span className="xp-status-cell">{totalVisibleCount} objects</span>
        <span className="xp-status-cell" style={{ borderLeft: '1px solid #c0c0c0', paddingLeft: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
          <XpAppIcon id={currentLocation.iconId} size={14} />
          <span>{currentLocation.name}</span>
        </span>
      </div>
    </div>
  );
}
