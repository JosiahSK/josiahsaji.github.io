import { useEffect, useRef, useState } from 'react';
import type { Persona } from '../app/appState';
import { GuestFlowerAvatar, JosiahChessAvatar } from '../os/profiles/ProfileAvatars';

export interface WelcomeOverlayProps {
  persona: Persona;
  onComplete: () => void;
  /** Optional duration before initiating fade-out reveal (default: 1200ms) */
  durationMs?: number;
}

export function WelcomeOverlay({
  persona,
  onComplete,
  durationMs = 1200,
}: WelcomeOverlayProps) {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const timerRef = useRef<number | null>(null);
  const completionTimerRef = useRef<number | null>(null);

  const isGuest = persona === 'company' || persona === 'guest';
  const displayName = isGuest ? 'Guest' : 'Josiah';

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    timerRef.current = window.setTimeout(() => {
      setIsFadingOut(true);
      const fadeDuration = prefersReducedMotion ? 0 : 350;
      completionTimerRef.current = window.setTimeout(() => {
        onComplete();
      }, fadeDuration);
    }, durationMs);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (completionTimerRef.current) window.clearTimeout(completionTimerRef.current);
    };
  }, [durationMs, onComplete]);

  return (
    <div
      className={`xp-welcome-overlay${isFadingOut ? ' fade-out' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Welcome ${displayName}`}
      tabIndex={-1}
    >
      {/* Top Dark-Blue Header Band */}
      <header className="xp-welcome-top" aria-hidden="true" />

      {/* Middle Transition Body */}
      <div className="xp-transition-body">
        <div className="xp-welcome-branding">
          <div className="xp-welcome-ms-wordmark">Microsoft</div>
          <div className="xp-welcome-logo-row">
            <svg
              className="xp-welcome-flag"
              viewBox="0 0 24 24"
              width="44"
              height="44"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="trans-flag-red" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ff5733" />
                  <stop offset="60%" stopColor="#e52b00" />
                  <stop offset="100%" stopColor="#ba1900" />
                </linearGradient>
                <linearGradient id="trans-flag-green" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7ad818" />
                  <stop offset="60%" stopColor="#48a400" />
                  <stop offset="100%" stopColor="#2e7000" />
                </linearGradient>
                <linearGradient id="trans-flag-blue" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38a5ff" />
                  <stop offset="60%" stopColor="#0074d9" />
                  <stop offset="100%" stopColor="#004d9c" />
                </linearGradient>
                <linearGradient id="trans-flag-yellow" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffdd33" />
                  <stop offset="60%" stopColor="#f5a300" />
                  <stop offset="100%" stopColor="#cc7a00" />
                </linearGradient>
                <filter id="trans-flag-shadow" x="-20%" y="-20%" width="150%" height="150%">
                  <feDropShadow dx="1" dy="1.5" stdDeviation="1" floodColor="#000000" floodOpacity="0.55" />
                </filter>
              </defs>
              <g filter="url(#trans-flag-shadow)">
                <path
                  d="M9.302 1.415c-1.184.02-2.592.32-4.341 1.044l-2.283 7.949c1.846-.761 3.311-1.114 4.537-1.1a7.596 7.596 0 014.37 1.593l2.296-7.92c-1.26-.855-2.607-1.599-4.58-1.566z"
                  fill="url(#trans-flag-red)"
                />
                <path
                  d="M15.052 3.826l-2.256 7.949c2.016 1.367 4.44 2.494 8.907.493L24 4.333h-.042c-4.651 1.931-6.906.846-8.907-.507z"
                  fill="url(#trans-flag-green)"
                />
                <path
                  d="M6.617 10.77c-1.184.018-2.591.315-4.335 1.034L0 19.779c4.65-1.93 6.863-.803 8.878.55l2.326-7.99c-1.26-.855-2.613-1.6-4.586-1.57z"
                  fill="url(#trans-flag-blue)"
                />
                <path
                  d="M12.412 13.122l-2.294 7.898c2.015 1.367 4.256 2.453 8.906.522l2.297-7.92c-4.641 1.927-6.882.85-8.909-.5Z"
                  fill="url(#trans-flag-yellow)"
                />
              </g>
            </svg>
            <span className="xp-welcome-brand-text">Windows</span>
            <span className="xp-welcome-brand-xp">XP</span>
          </div>
        </div>

        {/* User Card */}
        <div className="xp-transition-card">
          <div className="xp-avatar-box active-avatar" aria-hidden="true">
            {isGuest ? <GuestFlowerAvatar size={54} /> : <JosiahChessAvatar size={54} />}
          </div>
          <div className="xp-transition-user">
            <span className="xp-transition-name">{displayName}</span>
            <span className="xp-transition-status">
              Loading your personal settings
              <span className="xp-transition-dots" aria-hidden="true">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Dark-Blue Footer Band */}
      <footer className="xp-welcome-bottom" aria-hidden="true" />
    </div>
  );
}

export interface LoggingOffOverlayProps {
  persona: Persona;
}

export function LoggingOffOverlay({ persona }: LoggingOffOverlayProps) {
  const [subStatus, setSubStatus] = useState('Windows is logging off...');
  const timerRef = useRef<number | null>(null);

  const isGuest = persona === 'company' || persona === 'guest';
  const displayName = isGuest ? 'Guest' : 'Josiah';

  useEffect(() => {
    timerRef.current = window.setTimeout(() => {
      setSubStatus('Saving your settings');
    }, 450);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div
      className="xp-logging-off-overlay"
      role="status"
      aria-live="polite"
      aria-label={`Logging off ${displayName}`}
      tabIndex={-1}
    >
      {/* Top Dark-Blue Header Band */}
      <header className="xp-welcome-top" aria-hidden="true" />

      {/* Middle Transition Body */}
      <div className="xp-transition-body">
        <div className="xp-welcome-branding">
          <div className="xp-welcome-ms-wordmark">Microsoft</div>
          <div className="xp-welcome-logo-row">
            <svg
              className="xp-welcome-flag"
              viewBox="0 0 24 24"
              width="44"
              height="44"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="logoff-flag-red" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ff5733" />
                  <stop offset="60%" stopColor="#e52b00" />
                  <stop offset="100%" stopColor="#ba1900" />
                </linearGradient>
                <linearGradient id="logoff-flag-green" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7ad818" />
                  <stop offset="60%" stopColor="#48a400" />
                  <stop offset="100%" stopColor="#2e7000" />
                </linearGradient>
                <linearGradient id="logoff-flag-blue" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38a5ff" />
                  <stop offset="60%" stopColor="#0074d9" />
                  <stop offset="100%" stopColor="#004d9c" />
                </linearGradient>
                <linearGradient id="logoff-flag-yellow" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffdd33" />
                  <stop offset="60%" stopColor="#f5a300" />
                  <stop offset="100%" stopColor="#cc7a00" />
                </linearGradient>
                <filter id="logoff-flag-shadow" x="-20%" y="-20%" width="150%" height="150%">
                  <feDropShadow dx="1" dy="1.5" stdDeviation="1" floodColor="#000000" floodOpacity="0.55" />
                </filter>
              </defs>
              <g filter="url(#logoff-flag-shadow)">
                <path
                  d="M9.302 1.415c-1.184.02-2.592.32-4.341 1.044l-2.283 7.949c1.846-.761 3.311-1.114 4.537-1.1a7.596 7.596 0 014.37 1.593l2.296-7.92c-1.26-.855-2.607-1.599-4.58-1.566z"
                  fill="url(#logoff-flag-red)"
                />
                <path
                  d="M15.052 3.826l-2.256 7.949c2.016 1.367 4.44 2.494 8.907.493L24 4.333h-.042c-4.651 1.931-6.906.846-8.907-.507z"
                  fill="url(#logoff-flag-green)"
                />
                <path
                  d="M6.617 10.77c-1.184.018-2.591.315-4.335 1.034L0 19.779c4.65-1.93 6.863-.803 8.878.55l2.326-7.99c-1.26-.855-2.613-1.6-4.586-1.57z"
                  fill="url(#logoff-flag-blue)"
                />
                <path
                  d="M12.412 13.122l-2.294 7.898c2.015 1.367 4.256 2.453 8.906.522l2.297-7.92c-4.641 1.927-6.882.85-8.909-.5Z"
                  fill="url(#logoff-flag-yellow)"
                />
              </g>
            </svg>
            <span className="xp-welcome-brand-text">Windows</span>
            <span className="xp-welcome-brand-xp">XP</span>
          </div>
        </div>

        {/* User Card */}
        <div className="xp-transition-card">
          <div className="xp-avatar-box active-avatar" aria-hidden="true">
            {isGuest ? <GuestFlowerAvatar size={54} /> : <JosiahChessAvatar size={54} />}
          </div>
          <div className="xp-transition-user">
            <span className="xp-transition-name">{displayName}</span>
            <span className="xp-transition-status">
              {subStatus}
              <span className="xp-transition-dots" aria-hidden="true">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Dark-Blue Footer Band */}
      <footer className="xp-welcome-bottom" aria-hidden="true" />
    </div>
  );
}
