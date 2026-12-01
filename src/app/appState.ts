/**
 * Application state machine types, configuration constants, and transition helpers.
 *
 * States:
 *   BOOT           - Retro terminal boot sequence
 *   THEME_LOADING  - Deferred XP.css load while Boot is unmounted
 *   LOGIN          - Dual-persona login screen
 *   DESKTOP        - Shell desktop rendered with selected persona
 */

export type AppPhase = 'BOOT' | 'THEME_LOADING' | 'LOGIN' | 'DESKTOP';

export type Persona = 'personal' | 'company' | 'josiah' | 'guest';

/** Central configuration constants */
export const OS_DISPLAY_NAME = 'Portfolio OS';
export const LOGIN_HEADING = 'Choose an account';
export const WELCOME_TITLE = 'To begin, click your user name';

export const ACCOUNT_CONFIG = {
  personal: {
    label: 'Josiah',
    persona: 'personal' as const,
    subtext: 'Robotics Systems Engineer',
    avatar: 'JS',
  },
  company: {
    label: 'HugeRobotics Industries',
    persona: 'company' as const,
    subtext: 'Guest Account / HugeRobotics Industries',
    avatar: 'HR',
  },
  josiah: {
    label: 'Josiah',
    persona: 'personal' as const,
    subtext: 'Robotics Systems Engineer',
    avatar: 'JS',
  },
  guest: {
    label: 'Guest',
    persona: 'guest' as Persona,
    subtext: 'Guest Account',
    avatar: 'HR',
  },
} as const;

export interface AppState {
  phase: AppPhase;
  persona: Persona | null;
}

/**
 * Resolves the initial application phase based on session storage boot check.
 */
export function resolveInitialPhase(bootAlreadyCompleted: boolean): AppPhase {
  return bootAlreadyCompleted ? 'THEME_LOADING' : 'BOOT';
}

/**
 * Transition from BOOT (natural completion or skip) -> THEME_LOADING.
 */
export function transitionFromBoot(): AppPhase {
  return 'THEME_LOADING';
}

/**
 * Transition from THEME_LOADING (successful load or fallback) -> LOGIN.
 */
export function transitionFromThemeLoading(): AppPhase {
  return 'LOGIN';
}

/**
 * Transition from LOGIN upon selecting an account tile -> DESKTOP.
 */
export function transitionFromLogin(persona: Persona): { phase: AppPhase; persona: Persona } {
  return {
    phase: 'DESKTOP',
    persona,
  };
}
