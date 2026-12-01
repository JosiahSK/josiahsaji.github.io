import { useEffect } from 'react';
import { DesktopView } from './DesktopView';
import { useWindowStore } from './windowStore';
import type { AppDefinition, Viewport } from './types';

interface DesktopProps {
  apps: Record<string, AppDefinition>;
  className?: string;
}

/** Connected wrapper; owns viewport observation and reads the Zustand store. */
export function Desktop({ apps, className }: DesktopProps) {
  const windows = useWindowStore((state) => state.windows);
  const focusedWindowId = useWindowStore((state) => state.focusedWindowId);
  const viewport = useWindowStore((state) => state.viewport);
  const setViewport = useWindowStore((state) => state.setViewport);

  useEffect(() => {
    const updateViewport = () => {
      const nextViewport: Viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      setViewport(nextViewport);
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, [setViewport]);

  const isMobile = viewport.width < 768;
  return (
    <div className={className}>
      <DesktopView
        windows={windows}
        focusedWindowId={focusedWindowId}
        apps={apps}
        isMobile={isMobile}
      />
    </div>
  );
}
