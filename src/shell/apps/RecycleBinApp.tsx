/**
 * Windows XP Professional Luna — Recycle Bin Explorer Application
 * Provides an authentic Recycle Bin with toolbar, tasks pane, discarded robotics artifacts,
 * and working "Empty the Recycle Bin" with confirmation and authentic sound.
 */

import { useState } from 'react';
import { useWindowStore } from '../../os/windowStore';
import { XpAppIcon } from '../icons/XpAppIcon';
import { soundManager } from '../../sound/soundManager';
import { ExplorerToolbar } from './ExplorerToolbar';
import type { ExplorerViewMode } from './ExplorerToolbar';
import './MyComputerApp.css';
import './RecycleBinApp.css';

interface RecycleItem {
  id: string;
  name: string;
  originalLocation: string;
  dateDeleted: string;
  size: string;
  sizeBytes: number;
  type: string;
  iconId: string;
}

const INITIAL_RECYCLE_ITEMS: RecycleItem[] = [
  {
    id: '1',
    name: 'build_gazebo_sim.log',
    originalLocation: 'C:\\catkin_ws\\build',
    dateDeleted: '10/24/2024 14:22',
    size: '148 KB',
    sizeBytes: 151552,
    type: 'Text Document',
    iconId: 'my-documents',
  },
  {
    id: '2',
    name: 'core_dump_quadruped.bin',
    originalLocation: 'D:\\locomotion\\debug',
    dateDeleted: '11/02/2024 09:15',
    size: '2,048 KB',
    sizeBytes: 2097152,
    type: 'Binary File',
    iconId: 'embedded',
  },
  {
    id: '3',
    name: 'deprecated_tilling_motor_cad.step',
    originalLocation: 'D:\\cad\\chassis',
    dateDeleted: '11/08/2024 16:40',
    size: '5,120 KB',
    sizeBytes: 5242880,
    type: 'STEP 3D Model',
    iconId: 'tractor',
  },
  {
    id: '4',
    name: 'old_ros2_humble_setup.sh',
    originalLocation: 'C:\\ros2_ws',
    dateDeleted: '11/14/2024 11:05',
    size: '12 KB',
    sizeBytes: 12288,
    type: 'Shell Script',
    iconId: 'terminal',
  },
  {
    id: '5',
    name: 'microros_agent_test.pcap',
    originalLocation: 'D:\\embedded\\telemetry',
    dateDeleted: '11/19/2024 18:30',
    size: '384 KB',
    sizeBytes: 393216,
    type: 'Network Capture',
    iconId: 'chip',
  },
];

export function RecycleBinApp() {
  const [items, setItems] = useState<RecycleItem[]>(INITIAL_RECYCLE_ITEMS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isTasksOpen, setIsTasksOpen] = useState(true);
  const [isPlacesOpen, setIsPlacesOpen] = useState(true);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [showConfirmEmpty, setShowConfirmEmpty] = useState(false);

  // Explorer toolbar states (presentation controls; do not pollute navigation history)
  const [viewMode, setViewMode] = useState<ExplorerViewMode>('details');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFoldersOpen, setIsFoldersOpen] = useState(false);

  const openWindow = useWindowStore((state) => state.openWindow);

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

  const handleEmpty = () => {
    soundManager.unlockAudio();
    soundManager.playSystemSound('recycle');
    setItems([]);
    setSelectedId(null);
    setShowConfirmEmpty(false);
  };

  const handleRestoreAll = () => {
    soundManager.playSystemSound('click');
    setItems(INITIAL_RECYCLE_ITEMS);
  };

  const handleRestoreSelected = () => {
    if (!selectedId) return;
    soundManager.playSystemSound('click');
    setItems((prev) => prev.filter((i) => i.id !== selectedId));
    setSelectedId(null);
  };

  const displayedItems = searchQuery.trim()
    ? items.filter(
        (i) =>
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.type.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : items;

  const totalBytes = displayedItems.reduce((sum, item) => sum + item.sizeBytes, 0);
  const totalKB = (totalBytes / 1024).toFixed(0);

  return (
    <div className="xp-explorer-window" role="region" aria-label="Recycle Bin">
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
        canGoBack={false}
        canGoForward={false}
        canGoUp={false}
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
          <XpAppIcon id="recycle-bin" size={16} />
          <span className="xp-address-text">Recycle Bin</span>
          <span className="xp-address-arrow">▼</span>
        </div>
        <button type="button" className="xp-address-go-btn" onClick={() => soundManager.playSystemSound('click')}>
          <span style={{ color: '#00aa00', fontWeight: 'bold' }}>➔</span>
          <span>Go</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="xp-explorer-body" style={{ position: 'relative' }}>
        {/* Left Pane: Search Companion, Folders Tree, or Tasks Pane */}
        <div className="xp-explorer-left-pane">
          {isSearchOpen ? (
            /* Search Companion */
            <div className="xp-search-companion">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <XpAppIcon id="search" size={20} />
                <strong style={{ fontSize: 11, color: '#003399' }}>Search Companion</strong>
              </div>
              <p style={{ margin: '4px 0', fontSize: 11, color: '#333' }}>
                Search for files or items in Recycle Bin:
              </p>
              <input
                type="text"
                className="xp-search-input"
                placeholder="File name or extension..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: '#666' }}>
                  {displayedItems.length} result(s)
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
                      className="xp-tree-node"
                      onClick={() => openWindow('resume', 'My Documents')}
                    >
                      <XpAppIcon id="my-documents" size={14} />
                      <span>My Documents</span>
                    </button>
                    <button
                      type="button"
                      className="xp-tree-node"
                      onClick={() => openWindow('my-computer', 'My Computer')}
                    >
                      <XpAppIcon id="my-computer" size={14} />
                      <span>My Computer</span>
                    </button>
                    <div className="xp-tree-node active">
                      <XpAppIcon id="recycle-bin" size={14} />
                      <strong>Recycle Bin</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Standard Tasks Pane */
            <>
              {/* Recycle Bin Tasks */}
              <div className="xp-task-group">
                <div className="xp-task-header" onClick={() => setIsTasksOpen((prev) => !prev)}>
                  <span className="xp-task-title">Recycle Bin Tasks</span>
                  <span className="xp-task-chevron">{isTasksOpen ? '▲' : '▼'}</span>
                </div>
                {isTasksOpen && (
                  <div className="xp-task-content">
                    <button
                      type="button"
                      className="xp-task-link"
                      disabled={items.length === 0}
                      onClick={() => setShowConfirmEmpty(true)}
                      style={{ opacity: items.length === 0 ? 0.5 : 1 }}
                    >
                      <XpAppIcon id="recycle-bin" size={16} />
                      <span>Empty the Recycle Bin</span>
                    </button>
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={handleRestoreAll}
                    >
                      <XpAppIcon id="recent-documents" size={16} />
                      <span>Restore all items</span>
                    </button>
                    {selectedId && (
                      <button
                        type="button"
                        className="xp-task-link"
                        onClick={handleRestoreSelected}
                      >
                        <XpAppIcon id="check" size={16} />
                        <span>Restore this item</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Other Places */}
              <div className="xp-task-group">
                <div className="xp-task-header" onClick={() => setIsPlacesOpen((prev) => !prev)}>
                  <span className="xp-task-title">Other Places</span>
                  <span className="xp-task-chevron">{isPlacesOpen ? '▲' : '▼'}</span>
                </div>
                {isPlacesOpen && (
                  <div className="xp-task-content">
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={() => {
                        soundManager.playSystemSound('click');
                        openWindow('my-computer', 'My Computer');
                      }}
                    >
                      <XpAppIcon id="my-computer" size={16} />
                      <span>My Computer</span>
                    </button>
                    <button
                      type="button"
                      className="xp-task-link"
                      onClick={() => {
                        soundManager.playSystemSound('click');
                        openWindow('resume', 'My Documents');
                      }}
                    >
                      <XpAppIcon id="my-documents" size={16} />
                      <span>My Documents</span>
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
                  <div className="xp-task-content" style={{ fontSize: 11 }}>
                    <strong style={{ color: '#003399' }}>Recycle Bin</strong>
                    <span style={{ color: '#555' }}>System Folder</span>
                    <span style={{ marginTop: 4 }}>Objects: {items.length}</span>
                    <span>Size: {totalKB} KB</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Pane: Presentation based on viewMode */}
        {displayedItems.length === 0 ? (
          <div className="xp-recycle-empty-msg" style={{ flex: 1, background: '#ffffff' }}>
            {items.length === 0 ? 'This folder is empty.' : 'No files match your search criteria.'}
          </div>
        ) : viewMode === 'details' ? (
          /* Details Table View */
          <div className="xp-recycle-table-container">
            <table className="xp-recycle-table">
              <thead>
                <tr>
                  <th style={{ width: '35%' }}>Name</th>
                  <th style={{ width: '25%' }}>Original Location</th>
                  <th style={{ width: '18%' }}>Date Deleted</th>
                  <th style={{ width: '10%' }}>Size</th>
                  <th style={{ width: '12%' }}>Item type</th>
                </tr>
              </thead>
              <tbody>
                {displayedItems.map((item) => {
                  const isSelected = selectedId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className={`xp-recycle-row${isSelected ? ' selected' : ''}`}
                      onClick={() => setSelectedId(item.id)}
                      onDoubleClick={handleRestoreSelected}
                    >
                      <td>
                        <div className="xp-recycle-name-cell">
                          <XpAppIcon id={item.iconId} size={16} />
                          <span>{item.name}</span>
                        </div>
                      </td>
                      <td>{item.originalLocation}</td>
                      <td>{item.dateDeleted}</td>
                      <td>{item.size}</td>
                      <td>{item.type}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : viewMode === 'icons' ? (
          /* Large Icons View */
          <div className="xp-recycle-icons-container" onClick={() => setSelectedId(null)}>
            {displayedItems.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <div
                  key={item.id}
                  className={`xp-recycle-icon-item${isSelected ? ' selected' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(item.id);
                  }}
                  onDoubleClick={handleRestoreSelected}
                  title={`${item.name} (${item.size})`}
                >
                  <XpAppIcon id={item.iconId} size={32} />
                  <span style={{ fontSize: 11, marginTop: 4, wordBreak: 'break-word', color: isSelected ? '#ffffff' : '#000000' }}>
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        ) : viewMode === 'tiles' ? (
          /* Tiles View */
          <div className="xp-recycle-tiles-container" onClick={() => setSelectedId(null)}>
            {displayedItems.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <div
                  key={item.id}
                  className={`xp-recycle-tile-item${isSelected ? ' selected' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(item.id);
                  }}
                  onDoubleClick={handleRestoreSelected}
                >
                  <XpAppIcon id={item.iconId} size={32} />
                  <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <span style={{ fontSize: 11, fontWeight: 'bold', color: isSelected ? '#ffffff' : '#000000', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {item.name}
                    </span>
                    <span style={{ fontSize: 10, color: isSelected ? '#e0e0e0' : '#666666' }}>
                      {item.type}
                    </span>
                    <span style={{ fontSize: 10, color: isSelected ? '#e0e0e0' : '#666666' }}>
                      {item.size}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* List View */
          <div className="xp-recycle-list-container" onClick={() => setSelectedId(null)}>
            {displayedItems.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <div
                  key={item.id}
                  className={`xp-recycle-list-item${isSelected ? ' selected' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(item.id);
                  }}
                  onDoubleClick={handleRestoreSelected}
                >
                  <XpAppIcon id={item.iconId} size={16} />
                  <span style={{ color: isSelected ? '#ffffff' : '#000000' }}>{item.name}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Confirm Empty Dialog */}
        {showConfirmEmpty && (
          <div className="xp-dialog-overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-empty-title">
            <div className="xp-dialog-box">
              <div className="xp-dialog-header">
                <span id="confirm-empty-title">Confirm Multiple File Delete</span>
                <button
                  type="button"
                  style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 'bold' }}
                  onClick={() => setShowConfirmEmpty(false)}
                >
                  ✕
                </button>
              </div>
              <div className="xp-dialog-body">
                <XpAppIcon id="recycle-bin" size={32} />
                <span>Are you sure you want to permanently delete these {items.length} items?</span>
              </div>
              <div className="xp-dialog-actions">
                <button type="button" className="xp-dialog-btn" onClick={handleEmpty} autoFocus>
                  Yes
                </button>
                <button type="button" className="xp-dialog-btn" onClick={() => setShowConfirmEmpty(false)}>
                  No
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="xp-recycle-statusbar">
        <span>{items.length === 0 ? '0 object(s)' : `${displayedItems.length} object(s)`}</span>
        <span>{totalKB} KB</span>
      </div>
    </div>
  );
}
