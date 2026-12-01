/**
 * Base path normalization and asset/link resolution helper.
 * Normalizes Vite's configured base path and ensures exactly one separator
 * between the base path and the target relative path.
 */

export function normalizeBasePath(base: string = import.meta.env.BASE_URL || '/'): string {
  const trimmed = base.trim();
  if (!trimmed || trimmed === '/') {
    return '/';
  }
  const clean = trimmed.replace(/^\/+/, '').replace(/\/+$/, '');
  return clean ? `/${clean}/` : '/';
}

export function withBasePath(targetPath: string, customBase?: string): string {
  const trimmed = targetPath.trim();
  if (/^(?:https?:\/\/|data:)/i.test(trimmed)) {
    return trimmed;
  }
  const base = normalizeBasePath(customBase ?? import.meta.env.BASE_URL);
  const cleanTarget = trimmed.replace(/^\/+/, '');
  return `${base}${cleanTarget}`;
}
