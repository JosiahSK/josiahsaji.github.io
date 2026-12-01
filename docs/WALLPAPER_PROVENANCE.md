# Windows XP Wallpaper Asset Provenance & Licensing Documentation

This document records the provenance, licensing, copyright ownership, and distribution architecture for desktop wallpaper assets used in this portfolio.

---

## 1. Asset Inventory

The following wallpaper assets reside in the project:

| Asset Path | Format | Size | Resolution | Usage Role |
| :--- | :---: | :---: | :---: | :--- |
| `public/wallpapers/bliss-xp-desktop.webp` | WebP | 1.44 MB | 3840×2400 | Local desktop reference background (landscape) |
| `public/wallpapers/bliss-xp-master.webp` | WebP | 1.85 MB | 4500×2813 | High-fidelity master reference copy |
| `public/wallpapers/bliss-xp-portrait.webp` | WebP | 736 KB | 2160×3840 | Local mobile / portrait display orientation |
| `public/wallpapers/windows-xp-bliss-original.jpg` | JPEG | 2.56 MB | 4510×3627 | Raw reference photographic scan |
| `public/wallpapers/bliss-open-licensed.svg` | SVG | 4.2 KB | Vector | Resolution-independent open-licensed recreation (Public Distribution fallback) |

---

## 2. Historical Provenance & Copyright Ownership

1. **Original Photograph ("Bucolic Green Hills"):**
   - **Photographer:** Charles O'Rear.
   - **Date & Location:** January 1996, Los Carneros American Viticultural Area, Sonoma County, California.
   - **Camera & Film:** Medium-format Mamiya RZ67 on Fujifilm Velvia film.
2. **Acquisition by Microsoft:**
   - In 2000, Microsoft Corporation acquired all worldwide rights and physical negatives to the photograph from Charles O'Rear.
   - Microsoft titled the photograph **"Bliss"** and designated it as the default desktop wallpaper for Windows XP (released October 25, 2001).
3. **Legal Status & Usage Rights:**
   - **Copyright Owner:** Microsoft Corporation / Charles O'Rear.
   - **License:** Proprietary. The original photograph is **not** released under Creative Commons (CC0, CC-BY), GNU GPL, MIT, or public domain.
   - **Redistribution Rights:** Public redistribution on public repositories or commercial production sites is restricted without explicit authorization from Microsoft.

---

## 3. Public Build vs. Local Development Architecture

To respect intellectual property rights while preserving high-fidelity local development:

1. **Local Development (Evaluation Environment):**
   - The local source repository preserves all reference assets in `public/wallpapers/` without deletion or renaming.
   - When running in development mode (`import.meta.env.DEV`), `src/shell/Shell.tsx` references `bliss-xp-desktop.webp` and `bliss-xp-portrait.webp` to allow faithful testing against original Windows XP Luna desktop references.
2. **Production Build Exclusion Architecture (Implemented & Verified):**
   - In `vite.config.ts`, the `production-asset-protection` plugin executes during the `closeBundle()` lifecycle hook.
   - It deterministically purges all four photographic raster reference files (`windows-xp-bliss-original.jpg`, `bliss-xp-master.webp`, `bliss-xp-desktop.webp`, `bliss-xp-portrait.webp`) from both standard (`dist/wallpapers/`) and base-path (`dist-basepath/wallpapers/`) production output directories.
   - In production builds (`!import.meta.env.DEV`), `src/shell/Shell.tsx` compiles to reference `withBasePath('wallpapers/bliss-open-licensed.svg')`.
   - **Post-Build Verification:** Recursive directory scans confirm that exactly zero photographic raster assets exist in `dist/` or `dist-basepath/`. The only asset in `wallpapers/` within production bundles is `bliss-open-licensed.svg`.
   - The CSS wallpaper hierarchy incorporates base-aware resolution:
     ```css
     background-color: #245edb;
     background-image: var(--shell-wallpaper);
     ```
     Where `--shell-wallpaper` resolves to `withBasePath('wallpapers/bliss-open-licensed.svg')` in production, with `#245edb` (Windows XP royal blue) as the stylesheet fallback color.

---

## 4. Open-Licensed SVG Recreation Provenance & License

- **Title:** Bliss Landscape Vector Illustration (`bliss-open-licensed.svg`)
- **Author / Designer:** Josiah Saji
- **Date Created:** November 2026
- **Format:** Geometric SVG vector illustration ($5.6\,\text{KB}$)
- **Self-Declared Licensing Metadata:** Creative Commons Attribution 4.0 International (CC-BY-4.0) embedded in Dublin Core / RDF metadata.
- **Methodology:** Procedural vector design constructed using geometric SVG paths, multi-stop linear gradients, and Gaussian blur filters representing rolling green topography beneath a sunny cumulus sky. No proprietary raster bitmap data or photographic scans are embedded.
- **Important Legal Qualification:** The presence of CC-BY-4.0 metadata is **self-declared by the author** and does **not** constitute independent legal verification, third-party copyright clearance, or judicial determination of copyright/trade-dress non-infringement relative to Microsoft Corporation's "Bliss" intellectual property. It serves as an unencumbered vector placeholder for production builds where photographic raster files are strictly excluded.
- **Distribution Scope:** Used exclusively as the production build fallback asset, ensuring proprietary photographic scans are never published to public hosting environments.
