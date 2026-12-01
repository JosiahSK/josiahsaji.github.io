import type { ComponentType } from 'react';

export type WindowId = string;

export interface Viewport {
  width: number;
  height: number;
}

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WindowInstance extends WindowBounds {
  id: WindowId;
  appId: string;
  title: string;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  /** Bounds to return to when a maximized window is restored. */
  restoreBounds: WindowBounds | null;
  /** Whether the window was automatically maximized due to mobile breakpoint. */
  autoMaximizedByMobile?: boolean;
}

export interface WindowContextValue {
  windowId: WindowId;
  isFocused: boolean;
  isMinimized: boolean;
}

export type WindowAppComponent = ComponentType;

export interface AppDefinition {
  id: string;
  title: string;
  component: WindowAppComponent;
  /** When true, opening this app focuses its existing window instead of creating another. */
  singleton?: boolean;
  /** Optional icon or emoji glyph for window titlebar and shell integration */
  glyph?: string;
}

export interface OpenWindowOptions {
  singleton?: boolean;
  bounds?: Partial<WindowBounds>;
}
