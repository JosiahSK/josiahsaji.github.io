/**
 * Guard utility for enforcing the withheld repository disclosure policy.
 *
 * POLICY: while the quadruped repository link is withheld, neither its full URL
 * nor its bare repository name may appear anywhere in the rendered Projects UI:
 * visible text, href, title, aria-*, alt, data-* attributes, tooltips.
 *
 * Forbidden strings are constructed dynamically from fragments so that
 * this source file never contains the literal name or URL.
 */

function safeDecode(str: string): string {
  let cur = str;
  for (let i = 0; i < 3; i++) {
    try {
      const decoded = decodeURIComponent(cur);
      if (decoded === cur) break;
      cur = decoded;
    } catch {
      break;
    }
  }
  return cur;
}

export function assertNoWithheldRepo(html: string): void {
  const lowerRaw = html.toLowerCase();
  const lowerDecoded = safeDecode(lowerRaw);

  // Plain forms constructed from fragments
  const partGh = ['git', 'hub.com/'].join('');
  const partUser = ['josiahsk', '/'].join('');
  const partQuadStem = ['ros2', '-', 'quad'].join('');

  const plainGh = `${partGh}${partUser}${partQuadStem}`;
  const plainUser = `${partUser}${partQuadStem}`;

  if (lowerRaw.includes(plainGh) || lowerDecoded.includes(plainGh)) {
    throw new Error(`Forbidden withheld repository reference detected: ${plainGh}`);
  }

  if (lowerRaw.includes(plainUser) || lowerDecoded.includes(plainUser)) {
    throw new Error(`Forbidden withheld repository reference detected: ${plainUser}`);
  }

  // Normalized form constructed from fragments
  const forbiddenNormalized = ['ros2', 'quad', 'ruped', 'loco', 'motion'].join('');

  // Check punctuation-stripped normalized strings (replaces non-alphanumeric, non-whitespace with empty)
  // This collapses hyphenated, underscored, or slash-separated slug variants
  // and encoded variants into normalized form while preserving word boundaries in prose.
  const normRaw = lowerRaw.replace(/[^a-z0-9\s]/g, '');
  const normDecoded = lowerDecoded.replace(/[^a-z0-9\s]/g, '');

  const tokensRaw = normRaw.split(/\s+/);
  const tokensDecoded = normDecoded.split(/\s+/);

  if (
    tokensRaw.some((t) => t.includes(forbiddenNormalized)) ||
    tokensDecoded.some((t) => t.includes(forbiddenNormalized))
  ) {
    throw new Error(
      `Forbidden withheld repository reference detected in normalized content: ${forbiddenNormalized}`,
    );
  }
}
