import { describe, expect, it } from 'vitest';
import {
  ACCOUNT_CONFIG,
  LOGIN_HEADING,
  OS_DISPLAY_NAME,
  resolveInitialPhase,
  transitionFromBoot,
  transitionFromLogin,
  transitionFromThemeLoading,
} from './appState';

describe('appState state machine', () => {
  it('resolves initial phase to BOOT when session flag is false/absent', () => {
    expect(resolveInitialPhase(false)).toBe('BOOT');
  });

  it('resolves initial phase to THEME_LOADING when session flag indicates boot is already completed', () => {
    expect(resolveInitialPhase(true)).toBe('THEME_LOADING');
  });

  it('transitions from BOOT to THEME_LOADING upon completion or skip', () => {
    expect(transitionFromBoot()).toBe('THEME_LOADING');
  });

  it('transitions from THEME_LOADING to LOGIN upon theme load resolution', () => {
    expect(transitionFromThemeLoading()).toBe('LOGIN');
  });

  it('transitions from LOGIN to DESKTOP with personal persona for Josiah account', () => {
    const next = transitionFromLogin('personal');
    expect(next.phase).toBe('DESKTOP');
    expect(next.persona).toBe('personal');
  });

  it('transitions from LOGIN to DESKTOP with company persona for HugeRobotics account', () => {
    const next = transitionFromLogin('company');
    expect(next.phase).toBe('DESKTOP');
    expect(next.persona).toBe('company');
  });

  it('maintains expected configuration values and prevents OS name as Login heading', () => {
    expect(LOGIN_HEADING).toBe('Choose an account');
    expect(OS_DISPLAY_NAME).not.toBe(LOGIN_HEADING);
    expect(ACCOUNT_CONFIG.personal.label).toBe('Josiah');
    expect(ACCOUNT_CONFIG.personal.avatar).toBe('JS');
    expect(ACCOUNT_CONFIG.company.label).toBe('HugeRobotics Industries');
    expect(ACCOUNT_CONFIG.company.avatar).toBe('HR');
  });
});
