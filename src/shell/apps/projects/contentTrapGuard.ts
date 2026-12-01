/**
 * contentTrapGuard.ts
 * Rigorous content-trap assertions over rendered text and attributes.
 *
 * Enforces project-specific constraints:
 * - 2WD: strictly zero "Nav2", zero "autonomous" (including autonomous mobile robot / navigation),
 *        zero Smac Planner, zero DWB Local Controller
 * - Quadruped: strictly zero microsecond figures (µs [U+00B5], μs [U+03BC], us, microseconds),
 *              zero 100,000 target/test-count claims, zero "validated" (including simulation-validated,
 *              validated in Gazebo, validated in hardware), zero L298N/DRV8833
 * - ESP32: strictly zero "benchtop"/"hardware tested"/"tested on real hardware", zero motor-driver models
 *          (DRV8833, L298N, L293D, L9110S, TB6612, A4988, DRV8825), zero battery configuration claims
 *          (1S-6S, 7.4V, 11.1V, Li-Ion, LiFePO4, 18650, LiPo)
 */

export function assertNoContentTraps(slug: string, html: string): void {
  if (slug === 'ros2-mobile-robot') {
    if (/\bnav2\b/i.test(html)) {
      throw new Error("Content trap tripped: 2WD view contains forbidden term 'Nav2'");
    }
    if (/\bautonomous\b/i.test(html)) {
      throw new Error("Content trap tripped: 2WD view contains forbidden term 'autonomous'");
    }
    if (/\b(?:smac\s*planner|dwb\s*local\s*controller|dwb\s*trajectory\s*critic)\b/i.test(html)) {
      throw new Error("Content trap tripped: 2WD view contains forbidden planner/controller reference");
    }
  }

  if (slug === 'quadruped-robot') {
    // Recognize both Greek mu characters: µs (U+00B5) and μs (U+03BC), plus microseconds, us, and LaTeX expressions ($10\,\mu\text{s}$)
    if (
      /\b\d+\s*(?:[\u00B5\u03BCµμ]\s*s|microseconds?|us)\b/i.test(html) ||
      /(?:\$?\s*\d+\s*(?:\\,|,)?\s*(?:\\?mu|[\u00B5\u03BCµμ])\s*(?:\\?text\{s\}|s)?\$?|\\?mu\\?text\{s\})/i.test(
        html,
      )
    ) {
      throw new Error('Content trap tripped: Quadruped view contains forbidden microsecond figure');
    }
    if (/\b100,?000\s*(?:targets?|poses?|positions?|cartesian)?\b/i.test(html)) {
      throw new Error('Content trap tripped: Quadruped view contains forbidden 100,000-target claim');
    }
    if (/\bvalidated\b/i.test(html)) {
      throw new Error("Content trap tripped: Quadruped view contains forbidden term 'validated'");
    }
    if (/\b(?:l298n|drv8833)\b/i.test(html)) {
      throw new Error('Content trap tripped: Quadruped view contains forbidden motor driver reference');
    }
  }

  if (slug === 'esp32-microros-robot') {
    if (/\bbenchtop\b/i.test(html)) {
      throw new Error("Content trap tripped: ESP32 view contains forbidden term 'benchtop'");
    }
    if (/\b(?:hardware\s+tested|tested\s+on\s+(?:real\s+)?hardware)\b/i.test(html)) {
      throw new Error("Content trap tripped: ESP32 view contains forbidden term 'hardware tested'");
    }
    if (/\b(?:drv8833|l298n|l293d|l9110s?|tb6612(?:fng)?|a4988|drv8825)\b/i.test(html)) {
      throw new Error('Content trap tripped: ESP32 view contains forbidden motor driver model');
    }
    if (/\b(?:[1-6]s(?:\d*p)?(?!\s*(?:sec|second))|(?:3\.7|7\.4|11\.1|14\.8|22\.2)\s*v|18650|21700|li-?ion|lifepo4?|lipo(?:\s+battery)?)\b/i.test(html)) {
      throw new Error('Content trap tripped: ESP32 view contains forbidden battery configuration');
    }
  }
}
