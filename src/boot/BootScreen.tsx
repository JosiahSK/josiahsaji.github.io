import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { OS_DISPLAY_NAME } from '../app/appState';
import './boot.css';

export interface BootScreenProps {
  onComplete: () => void;
  /** Optional override for tests */
  durationMs?: number;
}

const BOOT_LOG_LINES = [
  `${OS_DISPLAY_NAME} v1.0.4 - Interactive Portfolio Workspace`,
  'Environment: Classic Retro Terminal (Decorative Mode)',
  'Window Manager: Initializing Virtual Desktop Shell',
  'Display Configuration: Terminal Typography Buffer ... Ready',
  'Profile Registry: Loading User Accounts [ personal, company ] ... OK',
  'Session Broker: Preparing Interactive Login Screen ... OK',
  'Ready to initialize desktop session.',
];

export function BootScreen({ onComplete, durationMs }: BootScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasCompletedRef = useRef(false);

  // Check prefers-reduced-motion
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch {
        return false;
      }
    }
    return false;
  });

  const [visibleLineCount, setVisibleLineCount] = useState<number>(() =>
    prefersReducedMotion ? BOOT_LOG_LINES.length : 1,
  );

  const completeBoot = () => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark('boot-complete');
      try {
        performance.measure('boot-duration', 'boot-mount', 'boot-complete');
      } catch {}
    }
    onComplete();
  };

  // Initial focus on mount & performance mark
  useEffect(() => {
    containerRef.current?.focus();
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark('boot-mount');
    }
  }, []);

  // Listen for media query changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    try {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      const handleChange = (e: MediaQueryListEvent) => {
        setPrefersReducedMotion(e.matches);
        if (e.matches) {
          setVisibleLineCount(BOOT_LOG_LINES.length);
        }
      };
      mediaQuery.addEventListener?.('change', handleChange);
      return () => mediaQuery.removeEventListener?.('change', handleChange);
    } catch {
      // mediaQuery listeners not supported
    }
  }, []);

  // Main timer
  useEffect(() => {
    // Reduced motion must complete in <= 250 ms
    const effectiveDuration = prefersReducedMotion
      ? Math.min(durationMs ?? 120, 200)
      : (durationMs ?? 1800);

    // Stagger line reveals for normal motion
    if (!prefersReducedMotion) {
      const intervalMs = effectiveDuration / (BOOT_LOG_LINES.length + 1);
      const lineInterval = window.setInterval(() => {
        setVisibleLineCount((prev) => {
          if (prev < BOOT_LOG_LINES.length) {
            return prev + 1;
          }
          window.clearInterval(lineInterval);
          return prev;
        });
      }, intervalMs);

      const timer = window.setTimeout(() => {
        completeBoot();
      }, effectiveDuration);

      return () => {
        window.clearInterval(lineInterval);
        window.clearTimeout(timer);
      };
    } else {
      const timer = window.setTimeout(() => {
        completeBoot();
      }, effectiveDuration);

      return () => window.clearTimeout(timer);
    }
  }, [prefersReducedMotion, durationMs]);

  // Global skip listener for Space and Escape
  useEffect(() => {
    const handleGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Escape') {
        if (e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
        }
        completeBoot();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleContainerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Escape') {
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
      }
      completeBoot();
    }
  };

  return (
    <main
      ref={containerRef}
      className="boot-screen"
      role="main"
      aria-label="System Boot Sequence"
      tabIndex={0}
      onClick={completeBoot}
      onKeyDown={handleContainerKeyDown}
    >
      <div className="boot-terminal" aria-live="polite">
        <div className="boot-header">&gt;&gt; SYSTEM STARTUP INITIALIZATION</div>
        {BOOT_LOG_LINES.slice(0, visibleLineCount).map((line, idx) => (
          <p key={idx} className="boot-line">
            {line}
          </p>
        ))}
        {!prefersReducedMotion && <span className="boot-cursor" aria-hidden="true" />}
      </div>

      <div className="boot-skip-instruction">
        [ Press SPACE, ESC, or CLICK anywhere to skip ]
      </div>
    </main>
  );
}
