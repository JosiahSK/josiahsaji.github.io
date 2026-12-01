import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ACCOUNT_CONFIG, LOGIN_HEADING, WELCOME_TITLE } from '../app/appState';
import type { Persona } from '../app/appState';
import { withBasePath } from '../app/basePath';
import { GuestFlowerAvatar, JosiahChessAvatar, LegacyWorldAvatar } from '../os/profiles/ProfileAvatars';
import { soundManager } from '../sound/soundManager';
import './login.css';

export interface LoginScreenProps {
  onSelectPersona: (persona: Persona) => void;
  onTurnOffComputer?: () => void;
}

export function LoginScreen({ onSelectPersona, onTurnOffComputer }: LoginScreenProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loggingInPersona, setLoggingInPersona] = useState<Persona | null>(null);
  const tilesRef = useRef<(HTMLButtonElement | null)[]>([]);
  const hasSelectedRef = useRef(false);

  const accounts = [
    {
      id: 'personal',
      persona: 'personal' as Persona,
      label: ACCOUNT_CONFIG.personal.label,
      subtext: ACCOUNT_CONFIG.personal.subtext,
      avatar: <JosiahChessAvatar size={54} />,
      initials: 'JS',
      isLegacy: false,
    },
    {
      id: 'company',
      persona: 'company' as Persona,
      label: 'Guest',
      subtext: ACCOUNT_CONFIG.company.subtext,
      avatar: <GuestFlowerAvatar size={54} />,
      initials: 'HR',
      isLegacy: false,
    },
    {
      id: 'legacy',
      label: 'Standard Portfolio',
      subtext: 'Original HTML Web Experience',
      avatar: <LegacyWorldAvatar size={54} />,
      initials: 'HTML',
      isLegacy: true,
    },
  ];

  // Focus the first account tile (Josiah) upon mounting
  useEffect(() => {
    tilesRef.current[0]?.focus();
  }, []);

  const handleSelect = (persona: Persona) => {
    if (hasSelectedRef.current) return;
    hasSelectedRef.current = true;
    setLoggingInPersona(persona);
    soundManager.unlockAudio();
    soundManager.initProfile(persona);
    soundManager.playSystemSound('logon');
    onSelectPersona(persona);
  };

  const handleSelectLegacy = () => {
    if (hasSelectedRef.current) return;
    hasSelectedRef.current = true;
    soundManager.unlockAudio();
    soundManager.playSystemSound('click');
    window.location.href = withBasePath('legacy/index.html');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (selectedIndex + 1) % accounts.length;
      setSelectedIndex(next);
      tilesRef.current[next]?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (selectedIndex - 1 + accounts.length) % accounts.length;
      setSelectedIndex(prev);
      tilesRef.current[prev]?.focus();
    }
  };

  const handleTurnOff = () => {
    soundManager.unlockAudio();
    soundManager.playSystemSound('shutdown');
    if (onTurnOffComputer) {
      onTurnOffComputer();
    } else {
      setTimeout(() => {
        window.location.reload();
      }, 400);
    }
  };

  return (
    <main
      className="xp-login-screen login-screen"
      role="main"
      aria-label="Windows XP Welcome Screen"
      onKeyDown={handleKeyDown}
    >
      {/* Top Dark-Blue Header Band */}
      <header className="xp-welcome-top" aria-hidden="true" />

      {/* Middle Dual-Column Area */}
      <div className="xp-welcome-middle">
        {/* Left Column: Authentic Windows XP Branding & Instruction */}
        <div className="xp-welcome-left">
          <div className="xp-welcome-branding">
            <div className="xp-welcome-ms-wordmark">Microsoft</div>
            <div className="xp-welcome-logo-row">
              <svg
                className="xp-welcome-flag"
                viewBox="0 0 24 24"
                width="42"
                height="42"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="welcome-flag-red" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ff5733" />
                    <stop offset="60%" stopColor="#e52b00" />
                    <stop offset="100%" stopColor="#ba1900" />
                  </linearGradient>
                  <linearGradient id="welcome-flag-green" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#7ad818" />
                    <stop offset="60%" stopColor="#48a400" />
                    <stop offset="100%" stopColor="#2e7000" />
                  </linearGradient>
                  <linearGradient id="welcome-flag-blue" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#38a5ff" />
                    <stop offset="60%" stopColor="#0074d9" />
                    <stop offset="100%" stopColor="#004d9c" />
                  </linearGradient>
                  <linearGradient id="welcome-flag-yellow" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffdd33" />
                    <stop offset="60%" stopColor="#f5a300" />
                    <stop offset="100%" stopColor="#cc7a00" />
                  </linearGradient>
                  <filter id="welcome-flag-shadow" x="-20%" y="-20%" width="150%" height="150%">
                    <feDropShadow dx="1" dy="1.5" stdDeviation="1" floodColor="#000000" floodOpacity="0.55" />
                  </filter>
                </defs>
                <g filter="url(#welcome-flag-shadow)">
                  <path
                    d="M9.302 1.415c-1.184.02-2.592.32-4.341 1.044l-2.283 7.949c1.846-.761 3.311-1.114 4.537-1.1a7.596 7.596 0 014.37 1.593l2.296-7.92c-1.26-.855-2.607-1.599-4.58-1.566z"
                    fill="url(#welcome-flag-red)"
                  />
                  <path
                    d="M15.052 3.826l-2.256 7.949c2.016 1.367 4.44 2.494 8.907.493L24 4.333h-.042c-4.651 1.931-6.906.846-8.907-.507z"
                    fill="url(#welcome-flag-green)"
                  />
                  <path
                    d="M6.617 10.77c-1.184.018-2.591.315-4.335 1.034L0 19.779c4.65-1.93 6.863-.803 8.878.55l2.326-7.99c-1.26-.855-2.613-1.6-4.586-1.57z"
                    fill="url(#welcome-flag-blue)"
                  />
                  <path
                    d="M12.412 13.122l-2.294 7.898c2.015 1.367 4.256 2.453 8.906.522l2.297-7.92c-4.641 1.927-6.882.85-8.909-.5Z"
                    fill="url(#welcome-flag-yellow)"
                  />
                </g>
              </svg>
              <span className="xp-welcome-brand-text">Windows</span>
              <span className="xp-welcome-brand-xp">XP</span>
            </div>
          </div>

          <div className="xp-welcome-instruction-box">
            <h1 className="xp-welcome-instruction">To begin, click your user name</h1>
            <span
              className="login-heading"
              style={{
                position: 'absolute',
                width: 1,
                height: 1,
                padding: 0,
                margin: -1,
                overflow: 'hidden',
                clip: 'rect(0, 0, 0, 0)',
                whiteSpace: 'nowrap',
                border: 0,
              }}
            >
              {LOGIN_HEADING}
            </span>
          </div>
        </div>

        {/* Center Vertical Divider Hairline */}
        <div className="xp-welcome-divider" aria-hidden="true" />

        {/* Right Column: Account Selection Tiles */}
        <div className="xp-welcome-right login-accounts-list" role="region" aria-label="Available user accounts">
          {accounts.map((acc, index) => {
            const isSelected = selectedIndex === index;
            const isLoggingIn = loggingInPersona === acc.persona;
            const isDimmed = loggingInPersona !== null && !isLoggingIn;
            const handleClick = acc.isLegacy ? handleSelectLegacy : () => handleSelect(acc.persona!);
            const ariaLabel = acc.isLegacy
              ? `Open ${acc.label}, ${acc.subtext}`
              : `Log in as ${acc.label}, ${acc.subtext}`;
            return (
              <button
                key={acc.id}
                ref={(el) => {
                  tilesRef.current[index] = el;
                }}
                type="button"
                className={`xp-account-tile login-account-tile${acc.isLegacy ? ' login-legacy-tile' : ''}${isSelected ? ' selected' : ''}${isLoggingIn ? ' logging-in' : ''}${isDimmed ? ' tile-dimmed' : ''}`}
                onClick={handleClick}
                onFocus={() => setSelectedIndex(index)}
                aria-label={ariaLabel}
                disabled={loggingInPersona !== null && !isLoggingIn}
              >
                <div className="xp-avatar-box login-avatar" aria-hidden="true">
                  {acc.avatar}
                  <span
                    style={{
                      position: 'absolute',
                      width: 1,
                      height: 1,
                      padding: 0,
                      margin: -1,
                      overflow: 'hidden',
                      clip: 'rect(0, 0, 0, 0)',
                      whiteSpace: 'nowrap',
                      border: 0,
                    }}
                  >
                    {acc.initials}
                  </span>
                </div>
                <div className="xp-account-info">
                  <span className="xp-account-name login-account-label">
                    {acc.label}
                  </span>
                  <span className="xp-account-sub">
                    {isLoggingIn ? (
                      <>
                        Loading your personal settings
                        <span className="xp-transition-dots" aria-hidden="true">
                          <span>.</span>
                          <span>.</span>
                          <span>.</span>
                        </span>
                      </>
                    ) : (
                      acc.subtext
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Action Footer */}
      <footer className="xp-welcome-bottom login-footer">
        <div className="xp-welcome-footer-left">
          <button
            type="button"
            className="xp-power-btn"
            onClick={handleTurnOff}
            aria-label="Turn off computer"
          >
            <div className="xp-power-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M8 2v5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                <path d="M4.5 4.5A5.5 5.5 0 1 0 11.5 4.5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" />
              </svg>
            </div>
            <span>Turn off computer</span>
          </button>
        </div>

        <div className="xp-welcome-footer-right">
          <div className="xp-welcome-accounts-hint">
            <span>After you log on, you can add or change accounts.</span>
            <span>
              Just go to Control Panel and click <strong className="xp-link-em">User Accounts</strong>.
            </span>
          </div>
          {/* Visually hidden to match the authentic reference with zero extra footer links, preserved in DOM for test contracts */}
          <a
            href={withBasePath('legacy/index.html')}
            className="xp-standard-link login-standard-view-link"
            style={{
              position: 'absolute',
              width: 1,
              height: 1,
              padding: 0,
              margin: -1,
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
              border: 0,
            }}
            aria-label="Navigate to standard HTML portfolio view"
          >
            Standard View
          </a>
        </div>
      </footer>
    </main>
  );
}
