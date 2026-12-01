/**
 * Pure 2D kinematics, cycloidal trajectories, and gait mathematics for the quadruped simulation.
 * No DOM, no React, purely deterministic and independently testable.
 *
 * NOTE: This is an educational 2D simulation inspired by quadruped robotics concepts.
 * It is not a live ROS 2 / Nav2 controller, physical hardware execution, or 3D dynamic physics engine.
 */

export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export const EPSILON = 1e-6;
export const TWO_PI = Math.PI * 2;

export function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

/** Wraps an angle to [-PI, PI). */
export function wrapAngle(angle: number): number {
  let wrapped = (angle + Math.PI) % TWO_PI;
  if (wrapped < 0) wrapped += TWO_PI;
  return wrapped - Math.PI;
}

export interface TwoLinkSolution {
  readonly knee: Vec2;
  /** The foot position actually reached (the target clamped to the leg's reach). */
  readonly foot: Vec2;
  readonly reachable: boolean;
  /** Hip pitch angle in radians relative to the base vector from hip to target. */
  readonly hipAngle: number;
  /** Internal knee flexion angle in radians. */
  readonly kneeAngle: number;
}

/**
 * Planar two-link inverse kinematics by the law of cosines.
 * `bend` picks which of the two mirror-image knee solutions is returned (+1 or -1).
 */
export function solveTwoLinkIK(
  hip: Vec2,
  target: Vec2,
  upper: number,
  lower: number,
  bend: 1 | -1,
): TwoLinkSolution {
  if (!(upper > 0) || !(lower > 0)) {
    throw new RangeError("Link lengths must be positive");
  }
  const dx = target.x - hip.x;
  const dy = target.y - hip.y;
  const rawDistance = Math.hypot(dx, dy);
  const minReach = Math.abs(upper - lower) + EPSILON;
  const maxReach = upper + lower - EPSILON;
  const distance = clamp(rawDistance, minReach, maxReach);
  const reachable = rawDistance >= minReach && rawDistance <= maxReach;

  const baseAngle = rawDistance < EPSILON ? 0 : Math.atan2(dy, dx);
  const cosHip = clamp(
    (upper * upper + distance * distance - lower * lower) / (2 * upper * distance),
    -1,
    1,
  );
  const hipAngle = baseAngle + bend * Math.acos(cosHip);

  const cosKnee = clamp(
    (upper * upper + lower * lower - distance * distance) / (2 * upper * lower),
    -1,
    1,
  );
  const kneeFlexion = Math.PI - Math.acos(cosKnee);

  return {
    knee: {
      x: hip.x + upper * Math.cos(hipAngle),
      y: hip.y + upper * Math.sin(hipAngle),
    },
    foot: {
      x: hip.x + distance * Math.cos(baseAngle),
      y: hip.y + distance * Math.sin(baseAngle),
    },
    reachable,
    hipAngle,
    kneeAngle: bend * kneeFlexion,
  };
}

export interface FootSample {
  /** Fore/aft offset from the stance centre: -stride/2 (rear) to +stride/2 (front). */
  readonly forward: number;
  /** Height above the ground (0 during stance). */
  readonly lift: number;
  /** True when the foot is swinging through the air. */
  readonly inSwing: boolean;
}

/**
 * Cycloid swing + linear stance trajectory.
 * `phase` is 0..1 (wrapped), `duty` is the fraction of the cycle the foot is on the ground.
 *
 * MATHEMATICAL CONTINUITY AND DERIVATIVE TERMINOLOGY:
 * - Position continuity (C0): The trajectory is strictly position-continuous across the entire
 *   cycle, including at touchdown (p = 1 - duty) and liftoff (p = 0 / 1).
 * - Lift continuity (C1 with respect to phase p): The vertical lift z(p) has zero derivative
 *   (dz/dp = 0) at both liftoff and touchdown, making lift C1 continuous with respect to phase p.
 * - Normalized phase derivative step (dx/dp):
 *   During swing (t in [0, 1)), dx/dt = S * (1 - cos(2*pi*t)), so the horizontal phase derivative
 *   dx/dp smoothly reaches 0 at both liftoff (t = 0) and touchdown (t = 1).
 *   During stance, the foot moves linearly with constant phase derivative: dx/dp = -S / duty (px/cycle).
 *   Therefore, a finite step discontinuity of magnitude Delta(dx/dp) = -S / duty occurs at touchdown,
 *   and +S / duty at liftoff with respect to normalized gait phase p.
 *   Physical velocity v_x(t) = (dx/dp) * (dp/dt) depends on the gait cycle frequency f = dp/dt.
 *   At constant stride frequency f, the physical velocity step is Delta v_x = (-S / duty) * f (px/s).
 */
export function cycloidFootSample(
  phase: number,
  duty: number,
  stride: number,
  liftHeight: number,
): FootSample {
  const safeDuty = clamp(duty, 0.5, 0.9);
  const p = ((phase % 1) + 1) % 1;
  const swingFraction = 1 - safeDuty;

  if (p < swingFraction) {
    const t = p / swingFraction;
    const progress = t - Math.sin(TWO_PI * t) / TWO_PI;
    return {
      forward: -stride / 2 + stride * progress,
      lift: (liftHeight * (1 - Math.cos(TWO_PI * t))) / 2,
      inSwing: true,
    };
  }

  const u = (p - swingFraction) / safeDuty;
  return {
    forward: stride / 2 - stride * u,
    lift: 0,
    inSwing: false,
  };
}

export type LegId = "FL" | "FR" | "BL" | "BR";
export type Gait = "crawl" | "trot";

export const LEG_ORDER: readonly LegId[] = ["FL", "FR", "BL", "BR"];

/** Trot: diagonal pairs move together, half a cycle apart. */
export const TROT_OFFSETS: Readonly<Record<LegId, number>> = {
  FL: 0,
  BR: 0,
  FR: 0.5,
  BL: 0.5,
};

/** Crawl (wave gait): legs swing sequentially; with duty=0.75 exactly one leg swings at any time. */
export const CRAWL_OFFSETS: Readonly<Record<LegId, number>> = {
  FL: 0,
  BR: 0.25,
  FR: 0.5,
  BL: 0.75,
};

export interface GaitConfig {
  readonly duty: number;
  readonly offsets: Readonly<Record<LegId, number>>;
  readonly name: Gait;
}

export const GAIT_CONFIGS: Readonly<Record<Gait, GaitConfig>> = {
  trot: { duty: 0.6, offsets: TROT_OFFSETS, name: "trot" },
  crawl: { duty: 0.75, offsets: CRAWL_OFFSETS, name: "crawl" },
};

/** True when every leg is in stance, so the robot can settle into a stable planted-foot pose. */
export function allFeetPlanted(
  phase: number,
  duty: number,
  offsets: Readonly<Record<LegId, number>> = TROT_OFFSETS,
): boolean {
  const swingFraction = 1 - clamp(duty, 0.5, 0.9);
  return LEG_ORDER.every((leg) => {
    const p = (((phase + offsets[leg]) % 1) + 1) % 1;
    return p >= swingFraction;
  });
}

/** Check whether a specific leg is currently in swing phase. */
export function isLegInSwing(
  phase: number,
  duty: number,
  offset: number,
): boolean {
  const swingFraction = 1 - clamp(duty, 0.5, 0.9);
  const p = (((phase + offset) % 1) + 1) % 1;
  return p < swingFraction;
}

// ============================================================================
// 12-DOF JOINT TELEMETRY MODEL (Illustrative 2D Simulation)
// ============================================================================

export interface LegJoints {
  /** J1: Abduction/adduction angle (degrees). Illustrative 2D lateral projection. */
  readonly j1: number;
  /** J2: Hip pitch angle (degrees). Calculated from planar 2-link IK. */
  readonly j2: number;
  /** J3: Knee pitch angle (degrees). Calculated from planar 2-link IK. */
  readonly j3: number;
}

export interface TwelveDOFTelemetry {
  readonly FL: LegJoints;
  readonly FR: LegJoints;
  readonly BL: LegJoints;
  readonly BR: LegJoints;
}

/**
 * Calculates illustrative 12-DOF joint angles for the 4 legs.
 * In this educational 2D simulation:
 * - J2 and J3 are computed via planar two-link IK (law of cosines).
 * - J1 represents a simplified lateral abduction projection angle.
 *
 * NOTE: These are illustrative simulation angles, not physical robot encoder values or 3D kinematics.
 */
export function computeIllustrativeJoints(
  legSamples: Record<LegId, { sample: FootSample; solution: TwoLinkSolution }>,
): TwelveDOFTelemetry {
  const result: Record<LegId, LegJoints> = {
    FL: { j1: 0, j2: 0, j3: 0 },
    FR: { j1: 0, j2: 0, j3: 0 },
    BL: { j1: 0, j2: 0, j3: 0 },
    BR: { j1: 0, j2: 0, j3: 0 },
  };

  for (const leg of LEG_ORDER) {
    const { sample, solution } = legSamples[leg];
    const hipPitchDeg = (solution.hipAngle * 180) / Math.PI;
    const kneePitchDeg = (solution.kneeAngle * 180) / Math.PI;
    const isLeft = leg === "FL" || leg === "BL";
    const lateralFactor = isLeft ? -1 : 1;
    const j1Deg = lateralFactor * (sample.lift * 0.8 + (sample.forward / 22) * 2);

    result[leg] = {
      j1: Math.round(j1Deg * 10) / 10,
      j2: Math.round(hipPitchDeg * 10) / 10,
      j3: Math.round(kneePitchDeg * 10) / 10,
    };
  }

  return result as TwelveDOFTelemetry;
}

// ============================================================================
// 2D BALANCE & CONVEX HULL SUPPORT GEOMETRY
// ============================================================================

/**
 * Computes the strict 2D convex hull of a set of 2D points using Andrew's Monotone Chain algorithm.
 * Returns vertices in counterclockwise order.
 * Strictly eliminates interior points, handles duplicate points and collinear points.
 */
export function compute2DConvexHull(points: readonly Vec2[]): Vec2[] {
  if (points.length <= 2) {
    return [...points];
  }

  // Deduplicate points within epsilon
  const unique: Vec2[] = [];
  for (const pt of points) {
    if (!unique.some((u) => Math.hypot(u.x - pt.x, u.y - pt.y) < EPSILON)) {
      unique.push(pt);
    }
  }

  if (unique.length <= 2) {
    return unique;
  }

  // Sort lexicographically by x, then y
  const sorted = [...unique].sort((a, b) => (Math.abs(a.x - b.x) > EPSILON ? a.x - b.x : a.y - b.y));

  // 2D cross product of OA and OB vectors: (A.x - O.x) * (B.y - O.y) - (A.y - O.y) * (B.x - O.x)
  const cross = (o: Vec2, a: Vec2, b: Vec2): number =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

  // Build lower hull
  const lower: Vec2[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }

  // Build upper hull
  const upper: Vec2[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  // Remove the duplicate endpoint of each half
  lower.pop();
  upper.pop();

  return lower.concat(upper);
}

/** Check if point `p` is inside or on the boundary of a 2D polygon (vertices in order). */
export function isPointInPolygon(p: Vec2, polygon: readonly Vec2[]): boolean {
  if (polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const pi = polygon[i];
    const pj = polygon[j];
    if (!pi || !pj) continue;
    const intersect =
      pi.y > p.y !== pj.y > p.y &&
      p.x < ((pj.x - pi.x) * (p.y - pi.y)) / (pj.y - pi.y) + pi.x;
    if (intersect) inside = !inside;
  }
  return inside;
}

/** Distance from point p to line segment (a, b). */
export function distanceToSegment(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < EPSILON) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq, 0, 1);
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}

export type StabilityMode =
  | "static-stable"
  | "support-line-proximity"
  | "unsupported";

export interface BalanceState {
  readonly plantedLegs: readonly LegId[];
  readonly supportPolygon: readonly Vec2[];
  readonly com: Vec2;
  readonly isComSupported: boolean;
  /**
   * Distinguishes geometric polygon containment from 2-foot line proximity heuristic.
   * NOTE: "support-line-proximity" is an educational proximity indicator, NOT actual physical
   * dynamic stability or force-based balance analysis.
   */
  readonly stabilityMode: StabilityMode;
  readonly statusLabel: string;
}

/**
 * Computes the 2D geometric support polygon from planted foot positions.
 * - 4 or 3 planted feet: True 2D convex hull is computed; stability is verified if CoM is inside the hull.
 * - 2 planted feet (trot): Form a support line; evaluates a simplified geometric distance heuristic.
 * - <2 planted feet: Unsupported / airborne.
 */
export function computeBalanceState(
  feetInWorld: Record<LegId, Vec2>,
  legPhases: Record<LegId, { inSwing: boolean }>,
  com: Vec2,
): BalanceState {
  const plantedLegs = LEG_ORDER.filter((id) => !legPhases[id].inSwing);
  const plantedPoints = plantedLegs.map((id) => feetInWorld[id]);

  let supportPolygon: Vec2[] = [];
  let isComSupported = false;
  let stabilityMode: StabilityMode = "unsupported";
  let statusLabel = "Unsupported (<2 feet planted)";

  const hull = compute2DConvexHull(plantedPoints);

  if (hull.length >= 3) {
    supportPolygon = hull;
    isComSupported = isPointInPolygon(com, supportPolygon);
    stabilityMode = isComSupported ? "static-stable" : "unsupported";
    statusLabel = isComSupported
      ? `Static Polygon (${plantedLegs.length}-leg: CoM inside)`
      : `Polygon Deficit (${plantedLegs.length}-leg: CoM outside)`;
  } else if (hull.length === 2) {
    supportPolygon = hull;
    const p0 = hull[0];
    const p1 = hull[1];
    if (p0 && p1) {
      const dist = distanceToSegment(com, p0, p1);
      // Simplified support-line proximity indicator (educational visualization only)
      isComSupported = dist < 25;
      stabilityMode = "support-line-proximity";
      statusLabel = isComSupported
        ? "Simplified support-line proximity indicator — educational visualization only"
        : "Support-line deviation (CoM offset > 25px)";
    }
  }

  return {
    plantedLegs,
    supportPolygon,
    com,
    isComSupported,
    stabilityMode,
    statusLabel,
  };
}
