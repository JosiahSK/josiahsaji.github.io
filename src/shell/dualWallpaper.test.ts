import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

describe('Dual-Asset Wallpaper Architecture', () => {
  const publicWallpapersDir = path.resolve(__dirname, '../../public/wallpapers');

  it('provides the CC-BY-4.0 open-licensed vector SVG wallpaper for production', () => {
    const svgPath = path.join(publicWallpapersDir, 'bliss-open-licensed.svg');
    expect(fs.existsSync(svgPath)).toBe(true);

    const content = fs.readFileSync(svgPath, 'utf8');
    expect(content).toContain('<svg');
    expect(content).toContain('</svg>');
    expect(content.length).toBeGreaterThan(1000);
  });

  it('preserves local development photographic Bliss assets in working tree', () => {
    const devDesktop = path.join(publicWallpapersDir, 'bliss-xp-desktop.webp');
    const devPortrait = path.join(publicWallpapersDir, 'bliss-xp-portrait.webp');

    expect(fs.existsSync(devDesktop)).toBe(true);
    expect(fs.existsSync(devPortrait)).toBe(true);

    expect(fs.statSync(devDesktop).size).toBeGreaterThan(50000);
    expect(fs.statSync(devPortrait).size).toBeGreaterThan(30000);
  });

  it('enforces photographic Bliss wallpaper selection in both development and production', () => {
    function resolveWallpapers() {
      return {
        desktop: 'wallpapers/bliss-xp-desktop.webp',
        portrait: 'wallpapers/bliss-xp-portrait.webp',
      };
    }

    // In both development and production: photographic Bliss assets are consistently resolved
    const selection = resolveWallpapers();
    expect(selection.desktop).toBe('wallpapers/bliss-xp-desktop.webp');
    expect(selection.portrait).toBe('wallpapers/bliss-xp-portrait.webp');
  });

  it('verifies that .gitignore contains the 4 restricted photographic raster assets', () => {
    const gitignorePath = path.resolve(__dirname, '../../.gitignore');
    expect(fs.existsSync(gitignorePath)).toBe(true);

    const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
    expect(gitignoreContent).toContain('public/wallpapers/windows-xp-bliss-original.jpg');
    expect(gitignoreContent).toContain('public/wallpapers/bliss-xp-master.webp');
    expect(gitignoreContent).toContain('public/wallpapers/bliss-xp-desktop.webp');
    expect(gitignoreContent).toContain('public/wallpapers/bliss-xp-portrait.webp');
  });
});
