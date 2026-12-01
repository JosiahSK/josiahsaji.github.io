import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useWindowStore } from './windowStore';
import { useDragResize } from './useDragResize';
import type { AppDefinition, WindowContextValue, WindowInstance } from './types';
import { XpAppIcon } from '../shell/icons/XpAppIcon';

export const WindowContext = createContext<WindowContextValue | null>(null);

export function useWindowContext(): WindowContextValue {
  const context = useContext(WindowContext);
  if (!context) {
    throw new Error('useWindowContext must be used inside a WindowContext provider.');
  }
  return context;
}

interface WindowProps {
  window: WindowInstance;
  app?: AppDefinition;
  isFocused: boolean;
  isMobile: boolean;
  children?: ReactNode;
}

export function Window({ window: windowState, app, isFocused, isMobile, children }: WindowProps) {
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow);
  const maximizeWindow = useWindowStore((state) => state.maximizeWindow);
  const closeWindow = useWindowStore((state) => state.closeWindow);
  const focusWindow = useWindowStore((state) => state.focusWindow);
  const { containerRef, handlers } = useDragResize({
    windowId: windowState.id,
    bounds: {
      x: windowState.x,
      y: windowState.y,
      width: windowState.width,
      height: windowState.height,
    },
    isMaximized: windowState.isMaximized,
    isMobile,
    disabled: windowState.isMinimized,
  });

  const contextValue: WindowContextValue = {
    windowId: windowState.id,
    isFocused,
    isMinimized: windowState.isMinimized,
  };
  const App = app?.component;
  const style = {
    left: `${windowState.x}px`,
    top: `${windowState.y}px`,
    width: `${windowState.width}px`,
    height: `${windowState.height}px`,
    zIndex: windowState.zIndex,
  };

  return (
    <div
      ref={containerRef}
      className={`window-shell window${isFocused ? ' focused' : ''}`}
      role="dialog"
      aria-label={windowState.title}
      aria-modal="false"
      aria-hidden={windowState.isMinimized}
      hidden={windowState.isMinimized}
      style={style}
      tabIndex={-1}
      onPointerDown={handlers.onPointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
      onPointerCancel={handlers.onPointerCancel}
      onDoubleClick={handlers.onDoubleClick}
      onFocus={() => focusWindow(windowState.id)}
      data-window-id={windowState.id}
    >
      <div
        className={`title-bar${isFocused ? '' : ' inactive'}`}
        data-window-titlebar
      >
        <div className="title-bar-text">
          <span className="window-title-glyph" aria-hidden="true">
            <XpAppIcon id={windowState.appId} size={16} />
          </span>
          <span>{windowState.title}</span>
        </div>
        <div className="title-bar-controls">
          <button
            type="button"
            aria-label="Minimize"
            title={`Minimize ${windowState.title}`}
            onClick={() => minimizeWindow(windowState.id)}
          />
          {!isMobile && (
            <button
              type="button"
              aria-label={windowState.isMaximized ? 'Restore' : 'Maximize'}
              title={windowState.isMaximized ? `Restore ${windowState.title}` : `Maximize ${windowState.title}`}
              onClick={() => maximizeWindow(windowState.id)}
            />
          )}
          <button
            type="button"
            aria-label="Close"
            title={`Close ${windowState.title}`}
            onClick={() => closeWindow(windowState.id)}
          />
        </div>
      </div>

      <div className="window-body window-content">
        <WindowContext.Provider value={contextValue}>
          {children ?? (App ? <App /> : <p>App unavailable: {windowState.appId}</p>)}
        </WindowContext.Provider>
      </div>

      {!isMobile && !windowState.isMaximized && (
        <>
          {(['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const).map((direction) => (
            <div
              key={direction}
              className={`window-resize-handle resize-${direction}`}
              data-resize={direction}
              aria-hidden="true"
            />
          ))}
        </>
      )}
    </div>
  );
}
