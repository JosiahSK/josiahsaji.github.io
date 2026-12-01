import type { WindowInstance } from '../os/types';

/**
 * Determines whether clicking a taskbar item should restore, focus, or minimize the window.
 * Windows XP behaviour:
 * - If the window is minimized, restore it.
 * - If the window is already active and focused, minimize it.
 * - If the window is unfocused (or another window is active), focus it.
 */
export function resolveTaskbarItemAction(
  window: WindowInstance,
  isFocused: boolean = false,
): 'restore' | 'focus' | 'minimize' {
  if (window.isMinimized) {
    return 'restore';
  }
  if (isFocused) {
    return 'minimize';
  }
  return 'focus';
}

/**
 * Calculates next index for start menu keyboard navigation.
 */
export function getNextMenuIndex(
  currentIndex: number,
  total: number,
  key: 'ArrowDown' | 'ArrowUp' | 'Home' | 'End',
): number {
  if (total <= 0) return -1;
  switch (key) {
    case 'Home':
      return 0;
    case 'End':
      return total - 1;
    case 'ArrowDown':
      return currentIndex < 0 ? 0 : (currentIndex + 1) % total;
    case 'ArrowUp':
      return currentIndex < 0 ? total - 1 : (currentIndex - 1 + total) % total;
  }
}

/**
 * Calculates next index for desktop icon keyboard navigation.
 */
export function getNextIconIndex(
  currentIndex: number,
  total: number,
  key: 'ArrowDown' | 'ArrowUp' | 'ArrowRight' | 'ArrowLeft',
): number {
  if (total <= 0) return -1;
  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return currentIndex < 0 ? 0 : (currentIndex + 1) % total;
    case 'ArrowUp':
    case 'ArrowLeft':
      return currentIndex < 0 ? total - 1 : (currentIndex - 1 + total) % total;
  }
}

export interface OriginatingLauncher {
  source: 'desktop' | 'start-menu';
  appId: string;
}

export interface FocusRecoveryContext {
  closedWindowId: string;
  closedAppId: string;
  remainingWindows: WindowInstance[];
  originatingLauncher?: OriginatingLauncher;
  hasDesktopIcon: (appId: string) => boolean;
}

export type FocusRecoveryAction =
  | { type: 'window'; windowId: string }
  | { type: 'desktop-launcher'; appId: string }
  | { type: 'start-button' };

/**
 * Determines logical focus recovery when a window closes.
 * Priority:
 * 1. Move focus to remaining visible window.
 * 2. If no visible window remains, return to originating desktop launcher when available.
 * 3. Fall back to Start button if launcher no longer exists or on start-menu launch.
 * 4. Never intentionally leave focus on document.body.
 */
export function resolveFocusRecovery(ctx: FocusRecoveryContext): FocusRecoveryAction {
  // 1. When another visible window remains, move focus to an appropriate focusable target associated with that window.
  const visibleRemaining = ctx.remainingWindows
    .filter((w) => !w.isMinimized && w.id !== ctx.closedWindowId)
    .sort((a, b) => b.zIndex - a.zIndex);

  if (visibleRemaining.length > 0) {
    const topVisible = visibleRemaining[0]!;
    return { type: 'window', windowId: topVisible.id };
  }

  // 2. When no visible window remains, return focus to the originating desktop launcher when available.
  if (ctx.originatingLauncher?.source === 'desktop') {
    if (ctx.hasDesktopIcon(ctx.originatingLauncher.appId)) {
      return { type: 'desktop-launcher', appId: ctx.originatingLauncher.appId };
    }
  }

  // 3. If the originating launcher no longer exists, use the Start button as a sensible fallback.
  return { type: 'start-button' };
}

/**
 * Executes DOM focus movement corresponding to the resolved FocusRecoveryAction.
 */
export function executeFocusRecovery(
  action: FocusRecoveryAction,
  startButtonRef?: React.RefObject<HTMLButtonElement | null>,
): boolean {
  if (typeof document === 'undefined') return false;

  if (action.type === 'window') {
    // Focus the window container element directly (tabIndex={-1} makes it programmatically focusable).
    // Never focus a Close button or any interior element — the user closed a window and must not
    // be trapped on another window's destructive control.
    const windowEl = document.querySelector<HTMLElement>(`.window-shell[data-window-id="${action.windowId}"]`);
    if (windowEl) {
      windowEl.focus();
      return true;
    }
    // Taskbar fallback: when the window container is not in the DOM yet (e.g. minimized).
    const taskbarBtn = document.querySelector<HTMLElement>(`.taskbar-item[data-window-id="${action.windowId}"]`);
    if (taskbarBtn) {
      taskbarBtn.focus();
      return true;
    }
  }

  if (action.type === 'desktop-launcher') {
    const desktopBtn = document.querySelector<HTMLElement>(
      `.shell-desktop-icons button[data-app-id="${action.appId}"]`,
    );
    if (desktopBtn) {
      desktopBtn.focus();
      return true;
    }
  }

  // Fallback to start button
  if (startButtonRef?.current) {
    startButtonRef.current.focus();
    return true;
  }
  const startBtn = document.querySelector<HTMLElement>('.taskbar-start-btn');
  if (startBtn) {
    startBtn.focus();
    return true;
  }

  // Never intentionally leave focus on body
  const fallback = document.querySelector<HTMLElement>('.desktop-icon-btn');
  if (fallback) {
    fallback.focus();
    return true;
  }

  return false;
}
