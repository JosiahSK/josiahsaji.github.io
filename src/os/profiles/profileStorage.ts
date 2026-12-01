/**
 * Namespaced profile-specific local persistence.
 *
 * Keys are partitioned by profile (e.g. desktop:josiah:* vs desktop:guest:*),
 * ensuring Guest never inherits or accesses Josiah's private notes or photos.
 */

import type { Persona } from '../../app/appState';

export function normalizePersona(persona: string | null | undefined): 'josiah' | 'guest' {
  if (persona === 'guest' || persona === 'company') {
    return 'guest';
  }
  return 'josiah';
}

export function getProfileStorageKey(persona: string | null | undefined, key: string): string {
  const norm = normalizePersona(persona);
  return `desktop:${norm}:${key}`;
}

export function getProfileItem<T>(persona: string | null | undefined, key: string, fallback: T): T {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const storageKey = getProfileStorageKey(persona, key);
    const raw = window.localStorage.getItem(storageKey);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`Failed to read profile storage for ${key}:`, err);
    return fallback;
  }
}

export function setProfileItem<T>(persona: string | null | undefined, key: string, value: T): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    const storageKey = getProfileStorageKey(persona, key);
    window.localStorage.setItem(storageKey, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to write profile storage for ${key}:`, err);
  }
}

export function removeProfileItem(persona: string | null | undefined, key: string): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    const storageKey = getProfileStorageKey(persona, key);
    window.localStorage.removeItem(storageKey);
  } catch (err) {
    console.warn(`Failed to remove profile storage for ${key}:`, err);
  }
}
