/**
 * Deferred XP.css theme loader.
 * Loads XP.css dynamically only after Boot has unmounted and the application
 * has entered the THEME_LOADING state.
 *
 * If loading fails, it catches and logs the error, returning false so the
 * application can gracefully proceed to LOGIN with fallback styling.
 */

export type ThemeImporter = () => Promise<unknown>;

export const defaultThemeImporter: ThemeImporter = () => import('xp.css');

export async function loadTheme(
  importer: ThemeImporter = defaultThemeImporter,
): Promise<boolean> {
  try {
    await importer();
    return true;
  } catch (error) {
    // Log the error and continue with fallback styles; do not block login
    console.error('Failed to load XP.css theme, proceeding with fallback styling:', error);
    return false;
  }
}
