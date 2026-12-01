import { describe, expect, it } from 'vitest';
import {
  BOOT_COMPLETED_KEY,
  BOOT_COMPLETED_VALUE,
  clearBootSession,
  isBootCompleted,
  markBootCompleted,
} from './bootSession';

function createMockStorage(initialData: Record<string, string> = {}): Storage {
  const store: Record<string, string> = { ...initialData };
  return {
    getItem: (key: string) => (key in store ? store[key]! : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      for (const k of Object.keys(store)) delete store[k];
    },
    key: (index: number) => Object.keys(store)[index] ?? null,
    length: Object.keys(store).length,
  };
}

describe('bootSession storage helper', () => {
  it('returns false when boot key is missing', () => {
    const storage = createMockStorage();
    expect(isBootCompleted(storage)).toBe(false);
  });

  it('returns true when boot key is set to expected completed value', () => {
    const storage = createMockStorage({ [BOOT_COMPLETED_KEY]: BOOT_COMPLETED_VALUE });
    expect(isBootCompleted(storage)).toBe(true);
  });

  it('returns false when storage contains an unexpected value', () => {
    const storage = createMockStorage({ [BOOT_COMPLETED_KEY]: 'yes' });
    expect(isBootCompleted(storage)).toBe(false);

    const storage2 = createMockStorage({ [BOOT_COMPLETED_KEY]: '1' });
    expect(isBootCompleted(storage2)).toBe(false);
  });

  it('returns false and does not throw when getItem throws a SecurityError', () => {
    const throwingStorage = {
      getItem: () => {
        throw new Error('SecurityError: Access is denied');
      },
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
      key: () => null,
      length: 0,
    } as Storage;

    expect(() => isBootCompleted(throwingStorage)).not.toThrow();
    expect(isBootCompleted(throwingStorage)).toBe(false);
  });

  it('returns false and does not throw when setItem throws a QuotaExceededError', () => {
    const throwingStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {},
      clear: () => {},
      key: () => null,
      length: 0,
    } as Storage;

    expect(() => markBootCompleted(throwingStorage)).not.toThrow();
    expect(markBootCompleted(throwingStorage)).toBe(false);
  });

  it('records completion accurately and permits repeated reads and writes', () => {
    const storage = createMockStorage();
    expect(isBootCompleted(storage)).toBe(false);

    expect(markBootCompleted(storage)).toBe(true);
    expect(isBootCompleted(storage)).toBe(true);

    // Repeated read
    expect(isBootCompleted(storage)).toBe(true);

    // Repeated write (idempotent)
    expect(markBootCompleted(storage)).toBe(true);
    expect(isBootCompleted(storage)).toBe(true);

    // Clear session
    expect(clearBootSession(storage)).toBe(true);
    expect(isBootCompleted(storage)).toBe(false);
  });
});
