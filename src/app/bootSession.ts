/**
 * Safe sessionStorage helper for tracking session-scoped boot completion.
 * Key is versioned: josiah-portfolio:boot-completed:v1.
 * All accesses are wrapped in try/catch to protect against security restrictions
 * (e.g. private browsing, disabled third-party storage, quota exceeded).
 */

export const BOOT_COMPLETED_KEY = 'josiah-portfolio:boot-completed:v1';
export const BOOT_COMPLETED_VALUE = 'true';

function getSessionStorage(customStorage?: Storage): Storage | null {
  if (customStorage) return customStorage;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    // Access denied by browser policy
  }
  return null;
}

/**
 * Returns true if boot was already completed in this session.
 * Safe against missing storage or thrown exceptions.
 */
export function isBootCompleted(customStorage?: Storage): boolean {
  try {
    const storage = getSessionStorage(customStorage);
    if (!storage) return false;
    const value = storage.getItem(BOOT_COMPLETED_KEY);
    return value === BOOT_COMPLETED_VALUE;
  } catch {
    return false;
  }
}

/**
 * Marks boot as completed in this session.
 * Safe against storage errors or quota limits; never throws.
 */
export function markBootCompleted(customStorage?: Storage): boolean {
  try {
    const storage = getSessionStorage(customStorage);
    if (!storage) return false;
    storage.setItem(BOOT_COMPLETED_KEY, BOOT_COMPLETED_VALUE);
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears boot session state (useful for tests and resets).
 */
export function clearBootSession(customStorage?: Storage): boolean {
  try {
    const storage = getSessionStorage(customStorage);
    if (!storage) return false;
    storage.removeItem(BOOT_COMPLETED_KEY);
    return true;
  } catch {
    return false;
  }
}
