import { useEffect, useRef, useState } from 'react';
import {
  resolveInitialPhase,
  transitionFromBoot,
  transitionFromLogin,
  transitionFromThemeLoading,
} from './app/appState';
import type { AppPhase, Persona } from './app/appState';
import { isBootCompleted, markBootCompleted } from './app/bootSession';
import { defaultThemeImporter, loadTheme } from './app/themeLoader';
import type { ThemeImporter } from './app/themeLoader';
import { BootScreen } from './boot/BootScreen';
import { LoginScreen } from './login/LoginScreen';
import { LoggingOffOverlay, WelcomeOverlay } from './login/LoginTransitions';
import { Shell } from './shell/Shell';
import { soundManager } from './sound/soundManager';

export interface AppProps {
  /** Optional theme importer injection for unit & integration testing */
  themeImporter?: ThemeImporter;
  /** Optional boot duration override for testing */
  bootDurationMs?: number;
  /** Optional initial session override for testing */
  initialBootCompleted?: boolean;
}

export function App({
  themeImporter = defaultThemeImporter,
  bootDurationMs,
  initialBootCompleted,
}: AppProps) {
  const [phase, setPhase] = useState<AppPhase>(() => {
    const completed =
      typeof initialBootCompleted === 'boolean'
        ? initialBootCompleted
        : isBootCompleted();
    return resolveInitialPhase(completed);
  });

  const [persona, setPersona] = useState<Persona | null>(null);
  const [isWelcoming, setIsWelcoming] = useState(false);
  const [isLoggingOff, setIsLoggingOff] = useState(false);
  const isLoggingOffRef = useRef(false);

  // Handle THEME_LOADING transition: dynamically import XP.css after Boot unmounts
  useEffect(() => {
    if (phase === 'THEME_LOADING') {
      let isSubscribed = true;
      loadTheme(themeImporter).then(() => {
        if (isSubscribed) {
          setPhase(transitionFromThemeLoading());
        }
      });
      return () => {
        isSubscribed = false;
      };
    }
  }, [phase, themeImporter]);

  // Handle focus movement when entering DESKTOP
  useEffect(() => {
    if (phase === 'DESKTOP') {
      // Focus the shell root element
      const shellRoot = document.querySelector<HTMLElement>('.shell-root');
      shellRoot?.focus();
    }
  }, [phase]);

  const handleBootComplete = () => {
    markBootCompleted();
    setPhase(transitionFromBoot());
  };

  const handleSelectPersona = (selected: Persona) => {
    const transition = transitionFromLogin(selected);
    setPersona(transition.persona);
    setPhase(transition.phase);
    setIsWelcoming(true);
  };

  const handleWelcomeComplete = () => {
    setIsWelcoming(false);
  };

  const handleLogOff = async () => {
    if (isLoggingOffRef.current) return;
    isLoggingOffRef.current = true;
    setIsLoggingOff(true);

    try {
      await soundManager.playSystemSoundWithCompletion('logoff');
    } catch (err) {
      console.warn('[App] Logoff sound error:', err);
    } finally {
      setPersona(null);
      setPhase('LOGIN');
      setIsLoggingOff(false);
      isLoggingOffRef.current = false;
    }
  };

  if (phase === 'BOOT') {
    return <BootScreen onComplete={handleBootComplete} durationMs={bootDurationMs} />;
  }

  if (phase === 'THEME_LOADING') {
    // Intermediate transition state while XP.css is imported; Boot is completely unmounted
    return null;
  }

  if (phase === 'LOGIN') {
    return <LoginScreen onSelectPersona={handleSelectPersona} />;
  }

  if (phase === 'DESKTOP' && persona) {
    return (
      <>
        <div className={isWelcoming ? 'desktop-workspace-underlay' : 'desktop-reveal'}>
          <Shell persona={persona} onLogOff={handleLogOff} />
        </div>
        {isWelcoming && (
          <WelcomeOverlay
            persona={persona}
            onComplete={handleWelcomeComplete}
          />
        )}
        {isLoggingOff && (
          <LoggingOffOverlay
            persona={persona}
          />
        )}
      </>
    );
  }

  return null;
}
