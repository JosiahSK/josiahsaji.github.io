import { useCallback, useRef } from 'react';
import type { MouseEvent, PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { MOBILE_BREAKPOINT, MIN_HEIGHT, MIN_WIDTH, TASKBAR_HEIGHT } from './constants';
import { useWindowStore } from './windowStore';
import type { Viewport, WindowBounds, WindowId } from './types';

export type ResizeDirection =
  | 'n'
  | 's'
  | 'e'
  | 'w'
  | 'ne'
  | 'nw'
  | 'se'
  | 'sw';

type InteractionMode = 'drag' | ResizeDirection;

interface Interaction {
  pointerId: number;
  startX: number;
  startY: number;
  startBounds: WindowBounds;
  mode: InteractionMode;
  element: HTMLDivElement;
  frame: number | null;
  pendingBounds: WindowBounds;
}

export interface DragResizeOptions {
  windowId: WindowId;
  bounds: WindowBounds;
  isMaximized: boolean;
  isMobile: boolean;
  disabled?: boolean;
}

export interface DragResizeHandlers {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onDoubleClick: (event: MouseEvent<HTMLDivElement>) => void;
}

function usableHeight(viewport: Viewport): number {
  return Math.max(0, viewport.height - TASKBAR_HEIGHT);
}

/** Pure geometry helper; exported so edge/corner behavior can be unit-tested. */
export function calculateInteractionBounds(
  start: WindowBounds,
  dx: number,
  dy: number,
  mode: InteractionMode,
  viewport: Viewport,
): WindowBounds {
  const right = start.x + start.width;
  const bottom = start.y + start.height;
  const maxX = Math.max(0, viewport.width);
  const maxY = usableHeight(viewport);
  const minWidth = Math.min(MIN_WIDTH, maxX);
  const minHeight = Math.min(MIN_HEIGHT, maxY);

  if (mode === 'drag') {
    return {
      ...start,
      x: Math.min(Math.max(0, start.x + dx), Math.max(0, maxX - start.width)),
      y: Math.min(Math.max(0, start.y + dy), Math.max(0, maxY - start.height)),
    };
  }

  let x = start.x;
  let y = start.y;
  let width = start.width;
  let height = start.height;

  if (mode.includes('e')) {
    // Keep the west edge fixed; clamp width at the viewport edge.
    width = Math.min(Math.max(minWidth, start.width + dx), Math.max(minWidth, maxX - start.x));
  }
  if (mode.includes('s')) {
    // Keep the north edge fixed; clamp height above the taskbar.
    height = Math.min(Math.max(minHeight, start.height + dy), Math.max(minHeight, maxY - start.y));
  }
  if (mode.includes('w')) {
    // Keep the east edge fixed; move the west edge only as far as the viewport allows.
    x = Math.min(Math.max(0, start.x + dx), right - minWidth);
    width = right - x;
  }
  if (mode.includes('n')) {
    // Keep the south edge fixed; move the north edge only as far as the viewport allows.
    y = Math.min(Math.max(0, start.y + dy), bottom - minHeight);
    height = bottom - y;
  }

  return { x, y, width, height };
}

export function useDragResize({
  windowId,
  bounds,
  isMaximized,
  isMobile,
  disabled = false,
}: DragResizeOptions): { containerRef: RefObject<HTMLDivElement>; handlers: DragResizeHandlers } {
  const containerRef = useRef<HTMLDivElement>(null);
  const interactionRef = useRef<Interaction | null>(null);
  const commitWindowBounds = useWindowStore((state) => state.commitWindowBounds);
  const focusWindow = useWindowStore((state) => state.focusWindow);
  const viewport = useWindowStore((state) => state.viewport);

  const canInteract = !disabled && !isMobile && viewport.width >= MOBILE_BREAKPOINT && !isMaximized;

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!canInteract || event.button !== 0) return;
      const target = event.target as HTMLElement;
      const resizeHandle = target.closest<HTMLElement>('[data-resize]');
      const titleBar = target.closest<HTMLElement>('[data-window-titlebar]');
      if (!resizeHandle && !titleBar) return;
      if (target.closest('button')) return;

      event.preventDefault();
      focusWindow(windowId);
      const mode: InteractionMode = resizeHandle
        ? (resizeHandle.dataset.resize as ResizeDirection)
        : 'drag';
      const element = event.currentTarget;
      element.setPointerCapture(event.pointerId);
      interactionRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startBounds: { ...bounds },
        mode,
        element,
        frame: null,
        pendingBounds: { ...bounds },
      };
    },
    [bounds, canInteract, focusWindow, windowId],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const interaction = interactionRef.current;
      if (!interaction || interaction.pointerId !== event.pointerId) return;
      const dx = event.clientX - interaction.startX;
      const dy = event.clientY - interaction.startY;
      interaction.pendingBounds = calculateInteractionBounds(
        interaction.startBounds,
        dx,
        dy,
        interaction.mode,
        viewport,
      );
      if (interaction.frame !== null) return;
      interaction.frame = window.requestAnimationFrame(() => {
        const current = interactionRef.current;
        if (!current) return;
        const { x, y, width, height } = current.pendingBounds;
        current.element.style.left = `${x}px`;
        current.element.style.top = `${y}px`;
        current.element.style.width = `${width}px`;
        current.element.style.height = `${height}px`;
        current.frame = null;
      });
    },
    [viewport],
  );

  const finishInteraction = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const interaction = interactionRef.current;
      if (!interaction || interaction.pointerId !== event.pointerId) return;
      if (interaction.frame !== null) {
        window.cancelAnimationFrame(interaction.frame);
        interaction.frame = null;
      }
      const { x, y, width, height } = interaction.pendingBounds;
      interaction.element.style.left = `${x}px`;
      interaction.element.style.top = `${y}px`;
      interaction.element.style.width = `${width}px`;
      interaction.element.style.height = `${height}px`;
      commitWindowBounds(windowId, interaction.pendingBounds);
      if (interaction.element.hasPointerCapture(event.pointerId)) {
        interaction.element.releasePointerCapture(event.pointerId);
      }
      interactionRef.current = null;
    },
    [commitWindowBounds, windowId],
  );

  const onDoubleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (isMobile || viewport.width < MOBILE_BREAKPOINT) return;
      if ((event.target as HTMLElement).closest('button')) return;
      if ((event.target as HTMLElement).closest('[data-window-titlebar]')) {
        event.preventDefault();
        useWindowStore.getState().maximizeWindow(windowId);
      }
    },
    [isMobile, viewport.width, windowId],
  );

  const handlers: DragResizeHandlers = {
    onPointerDown,
    onPointerMove,
    onPointerUp: finishInteraction,
    onPointerCancel: finishInteraction,
    onDoubleClick,
  };

  return { containerRef, handlers };
}
