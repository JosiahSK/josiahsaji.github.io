import { describe, expect, it } from 'vitest';
import { normalizeBasePath, withBasePath } from './basePath';

describe('basePath utilities', () => {
  describe('normalizeBasePath', () => {
    it('normalizes root slash', () => {
      expect(normalizeBasePath('/')).toBe('/');
      expect(normalizeBasePath('')).toBe('/');
    });

    it('ensures trailing slash on sub-paths', () => {
      expect(normalizeBasePath('/josiahsaji.github.io')).toBe('/josiahsaji.github.io/');
      expect(normalizeBasePath('/josiahsaji.github.io/')).toBe('/josiahsaji.github.io/');
    });

    it('adds leading slash if missing', () => {
      expect(normalizeBasePath('repo')).toBe('/repo/');
      expect(normalizeBasePath('repo/')).toBe('/repo/');
    });
  });

  describe('withBasePath', () => {
    it('resolves relative path under root base correctly', () => {
      expect(withBasePath('legacy/index.html', '/')).toBe('/legacy/index.html');
      expect(withBasePath('/legacy/index.html', '/')).toBe('/legacy/index.html');
    });

    it('resolves relative path under repository base path without trailing slash', () => {
      expect(withBasePath('legacy/index.html', '/josiahsaji.github.io')).toBe(
        '/josiahsaji.github.io/legacy/index.html',
      );
      expect(withBasePath('/legacy/index.html', '/josiahsaji.github.io')).toBe(
        '/josiahsaji.github.io/legacy/index.html',
      );
    });

    it('resolves relative path under repository base path with trailing slash', () => {
      expect(withBasePath('legacy/index.html', '/josiahsaji.github.io/')).toBe(
        '/josiahsaji.github.io/legacy/index.html',
      );
      expect(withBasePath('/legacy/index.html', '/josiahsaji.github.io/')).toBe(
        '/josiahsaji.github.io/legacy/index.html',
      );
    });

    it('guarantees exactly one separator between base and path', () => {
      const result = withBasePath('///legacy/index.html', '/custom-base///');
      expect(result).toBe('/custom-base/legacy/index.html');
      expect(result.includes('//legacy')).toBe(false);
    });

    it('preserves absolute http and https URLs untouched', () => {
      const httpsUrl = 'https://raw.githubusercontent.com/JosiahSK/josiahsaji.github.io/main/assets/video.mp4';
      expect(withBasePath(httpsUrl, '/josiahsaji.github.io/')).toBe(httpsUrl);
      const httpUrl = 'http://example.com/image.png';
      expect(withBasePath(httpUrl, '/subpath/')).toBe(httpUrl);
    });
  });
});
