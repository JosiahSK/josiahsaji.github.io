/**
 * Windows XP Luna — Internet Explorer 6 Application
 * Faithful recreation of the classic IE6 browser with address bar,
 * live legacy site iframe browsing, and GitHub repository hub.
 */

import { useState } from 'react';
import type { FormEvent } from 'react';
import { withBasePath } from '../../app/basePath';
import { soundManager } from '../../sound/soundManager';
import { XpAppIcon } from '../icons/XpAppIcon';
import { GitHubApp } from './GitHubApp';
import './InternetExplorerApp.css';

type BrowserViewType = 'github' | 'legacy' | 'ros2';

export function InternetExplorerApp() {
  const [url, setUrl] = useState<string>('https://github.com/JosiahSK');
  const [activeView, setActiveView] = useState<BrowserViewType>('github');
  const [history, setHistory] = useState<Array<{ url: string; view: BrowserViewType }>>([
    { url: 'https://github.com/JosiahSK', view: 'github' },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const navigateTo = (newUrl: string, view: BrowserViewType) => {
    soundManager.playSystemSound('click');
    setUrl(newUrl);
    setActiveView(view);
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ url: newUrl, view });
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleGo = (e?: FormEvent) => {
    if (e) e.preventDefault();
    const lower = url.toLowerCase();
    if (lower.includes('legacy') || lower.includes('html') || lower.includes('portfolio')) {
      navigateTo(withBasePath('legacy/index.html'), 'legacy');
    } else if (lower.includes('ros') || lower.includes('docs')) {
      navigateTo('https://docs.ros.org/en/humble/', 'ros2');
    } else {
      navigateTo('https://github.com/JosiahSK', 'github');
    }
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      soundManager.playSystemSound('click');
      const prev = history[historyIndex - 1];
      if (prev) {
        setUrl(prev.url);
        setActiveView(prev.view);
        setHistoryIndex(historyIndex - 1);
      }
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      soundManager.playSystemSound('click');
      const next = history[historyIndex + 1];
      if (next) {
        setUrl(next.url);
        setActiveView(next.view);
        setHistoryIndex(historyIndex + 1);
      }
    }
  };

  const handleHome = () => {
    navigateTo('https://github.com/JosiahSK', 'github');
  };

  const handleRefresh = () => {
    soundManager.playSystemSound('click');
    // Force reload by re-setting view
    const currentView = activeView;
    setActiveView('github');
    setTimeout(() => setActiveView(currentView), 50);
  };

  return (
    <div className="xp-ie-window" role="region" aria-label="Internet Explorer">
      {/* Menu Bar */}
      <div className="xp-ie-menubar" role="menubar">
        <span className="xp-ie-menubar-item" role="menuitem">File</span>
        <span className="xp-ie-menubar-item" role="menuitem">Edit</span>
        <span className="xp-ie-menubar-item" role="menuitem">View</span>
        <span className="xp-ie-menubar-item" role="menuitem">Favorites</span>
        <span className="xp-ie-menubar-item" role="menuitem">Tools</span>
        <span className="xp-ie-menubar-item" role="menuitem">Help</span>

        {/* Spinning Windows XP IE Flag Badge */}
        <div className="xp-ie-flag-logo" title="Windows Internet Explorer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M4 4 L 11 4 L 11 11 L 4 11 Z" fill="#ff5733" />
            <path d="M13 4 L 20 4 L 20 11 L 13 11 Z" fill="#7ad818" />
            <path d="M4 13 L 11 13 L 11 20 L 4 20 Z" fill="#38a5ff" />
            <path d="M13 13 L 20 13 L 20 20 L 13 20 Z" fill="#ffdd33" />
          </svg>
        </div>
      </div>

      {/* Toolbar */}
      <div className="xp-ie-toolbar">
        <button
          type="button"
          className="xp-ie-tool-btn xp-ie-back-btn"
          onClick={handleBack}
          disabled={historyIndex === 0}
          title="Back"
        >
          <div className="xp-ie-back-circle">◀</div>
          <span>Back</span>
        </button>

        <button
          type="button"
          className="xp-ie-tool-btn"
          onClick={handleForward}
          disabled={historyIndex >= history.length - 1}
          title="Forward"
        >
          <span style={{ fontSize: 13, color: '#2ea032' }}>▶</span>
        </button>

        <button
          type="button"
          className="xp-ie-tool-btn"
          onClick={() => soundManager.playSystemSound('click')}
          title="Stop"
        >
          <span style={{ fontSize: 13, color: '#cc2200', fontWeight: 'bold' }}>✕</span>
          <span>Stop</span>
        </button>

        <button
          type="button"
          className="xp-ie-tool-btn"
          onClick={handleRefresh}
          title="Refresh"
        >
          <span style={{ fontSize: 13, color: '#2ea032' }}>⟳</span>
          <span>Refresh</span>
        </button>

        <button
          type="button"
          className="xp-ie-tool-btn"
          onClick={handleHome}
          title="Home"
        >
          <span style={{ fontSize: 13, color: '#1a73e8' }}>🏠</span>
          <span>Home</span>
        </button>

        <div style={{ width: 1, height: 20, background: '#d4d0c8', margin: '0 4px' }} />

        <button
          type="button"
          className="xp-ie-tool-btn"
          onClick={() => soundManager.playSystemSound('click')}
          title="Search"
        >
          <XpAppIcon id="search" size={16} />
          <span>Search</span>
        </button>

        <button
          type="button"
          className="xp-ie-tool-btn"
          onClick={() => soundManager.playSystemSound('click')}
          title="Favorites"
        >
          <XpAppIcon id="star" size={16} />
          <span>Favorites</span>
        </button>
      </div>

      {/* Address Bar */}
      <form className="xp-ie-addressbar-row" onSubmit={handleGo}>
        <span className="xp-ie-address-label">Address</span>
        <div className="xp-ie-address-input-wrapper">
          <XpAppIcon id="globe" size={14} />
          <input
            type="text"
            className="xp-ie-address-input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            aria-label="Web address"
          />
        </div>
        <button type="submit" className="xp-ie-go-btn">
          <span style={{ color: '#00aa00', fontWeight: 'bold' }}>➔</span>
          <span>Go</span>
        </button>
      </form>

      {/* Bookmarks Bar */}
      <div className="xp-ie-bookmarks-bar">
        <span style={{ color: '#666' }}>Links:</span>
        <button
          type="button"
          className="xp-ie-bookmark-link"
          style={{ background: 'transparent', border: 'none' }}
          onClick={() => navigateTo('https://github.com/JosiahSK', 'github')}
        >
          Josiah's GitHub
        </button>
        <span>•</span>
        <button
          type="button"
          className="xp-ie-bookmark-link"
          style={{ background: 'transparent', border: 'none' }}
          onClick={() => navigateTo(withBasePath('legacy/index.html'), 'legacy')}
        >
          Standard Portfolio (HTML)
        </button>
        <span>•</span>
        <button
          type="button"
          className="xp-ie-bookmark-link"
          style={{ background: 'transparent', border: 'none' }}
          onClick={() => navigateTo('https://docs.ros.org/en/humble/', 'ros2')}
        >
          ROS 2 Documentation
        </button>
      </div>

      {/* Viewport: Live View */}
      <div className="xp-ie-viewport">
        {activeView === 'legacy' ? (
          <iframe
            src={withBasePath('legacy/index.html')}
            title="Legacy Portfolio View"
            className="xp-ie-iframe"
          />
        ) : activeView === 'ros2' ? (
          <div style={{ padding: 24, fontFamily: 'Tahoma, sans-serif' }}>
            <h2 style={{ color: '#003399', margin: '0 0 12px 0' }}>ROS 2 Robotics Portal</h2>
            <p style={{ fontSize: 12, lineHeight: 1.5, color: '#333' }}>
              Welcome to the robotics engineering documentation hub. This workstation develops native ROS 2 nodes, Nav2 stacks, and micro-ROS firmware for embedded robotics platforms.
            </p>
            <div style={{ marginTop: 16 }}>
              <a
                href="https://docs.ros.org/en/humble/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#0055ea', fontSize: 12, fontWeight: 'bold' }}
              >
                Open Official ROS 2 Humble Documentation &rarr;
              </a>
            </div>
          </div>
        ) : (
          <GitHubApp />
        )}
      </div>

      {/* Status Bar */}
      <div className="xp-ie-statusbar">
        <span>Done</span>
        <div className="xp-ie-status-zone">
          <XpAppIcon id="globe" size={14} />
          <span>Internet</span>
        </div>
      </div>
    </div>
  );
}
