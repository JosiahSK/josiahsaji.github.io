import { Window } from './Window';
import type { AppDefinition, WindowInstance } from './types';

export interface DesktopViewProps {
  windows: WindowInstance[];
  focusedWindowId: string | null;
  apps: Record<string, AppDefinition>;
  isMobile: boolean;
}

/** Presentational desktop: deterministic and straightforward to render in tests. */
export function DesktopView({ windows, focusedWindowId, apps, isMobile }: DesktopViewProps) {
  const orderedWindows = [...windows].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <main className="desktop" aria-label="Desktop">
      {orderedWindows.map((windowState) => (
        <Window
          key={windowState.id}
          window={windowState}
          app={apps[windowState.appId]}
          isFocused={focusedWindowId === windowState.id}
          isMobile={isMobile}
        />
      ))}
    </main>
  );
}
