import { describe, expect, it } from "vitest";

import {
  CRAWL_OFFSETS,
  GAIT_CONFIGS,
  LEG_ORDER,
  TROT_OFFSETS,
  allFeetPlanted,
  compute2DConvexHull,
  computeBalanceState,
  computeIllustrativeJoints,
  cycloidFootSample,
  isLegInSwing,
  isPointInPolygon,
  solveTwoLinkIK,
  wrapAngle,
  type FootSample,
  type LegId,
  type TwoLinkSolution,
  type Vec2,
} from "./kinematics";
import {
  DEFAULT_WALKER_PARAMS,
  clampToViewport,
  stepWalker,
  walkerIsIdle,
  type WalkerParams,
  type WalkerState,
} from "./walker";

const PARAMS: WalkerParams = DEFAULT_WALKER_PARAMS;

const START: WalkerState = {
  x: 500,
  y: 400,
  heading: 0,
  headAngle: 0,
  gaitPhase: 0.45,
  speed: 0,
};

describe("wrapAngle", () => {
  it("wraps into [-PI, PI)", () => {
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(-Math.PI, 9);
    expect(wrapAngle(-3 * Math.PI)).toBeCloseTo(-Math.PI, 9);
    expect(wrapAngle(0.5)).toBeCloseTo(0.5, 9);
    expect(wrapAngle(2 * Math.PI + 0.25)).toBeCloseTo(0.25, 9);
  });
});

describe("solveTwoLinkIK", () => {
  const hip = { x: 0, y: 0 };

  it("returns a knee whose link lengths match and whose foot hits a reachable target", () => {
    const target = { x: 10, y: 15 };
    const { knee, foot, reachable, hipAngle, kneeAngle } = solveTwoLinkIK(hip, target, 12, 14, 1);
    expect(reachable).toBe(true);
    expect(foot.x).toBeCloseTo(10, 6);
    expect(foot.y).toBeCloseTo(15, 6);
    expect(Math.hypot(knee.x - hip.x, knee.y - hip.y)).toBeCloseTo(12, 6);
    expect(Math.hypot(foot.x - knee.x, foot.y - knee.y)).toBeCloseTo(14, 6);
    expect(Number.isFinite(hipAngle)).toBe(true);
    expect(Number.isFinite(kneeAngle)).toBe(true);
  });

  it("the two bend signs give mirror-image knees", () => {
    const target = { x: 0, y: 20 };
    const a = solveTwoLinkIK(hip, target, 12, 14, 1).knee;
    const b = solveTwoLinkIK(hip, target, 12, 14, -1).knee;
    expect(a.x).toBeCloseTo(-b.x, 6);
    expect(a.y).toBeCloseTo(b.y, 6);
  });

  it("clamps an out-of-reach target to the leg's full extension", () => {
    const result = solveTwoLinkIK(hip, { x: 100, y: 0 }, 12, 14, 1);
    expect(result.reachable).toBe(false);
    expect(Math.hypot(result.foot.x, result.foot.y)).toBeCloseTo(26, 3);
    expect(Number.isFinite(result.knee.x)).toBe(true);
  });

  it("handles a target on top of the hip without NaN", () => {
    const result = solveTwoLinkIK(hip, hip, 12, 14, 1);
    expect(Number.isFinite(result.knee.x)).toBe(true);
    expect(Number.isFinite(result.knee.y)).toBe(true);
    expect(result.reachable).toBe(false);
  });

  it("rejects non-positive link lengths", () => {
    expect(() => solveTwoLinkIK(hip, { x: 1, y: 1 }, 0, 14, 1)).toThrow(RangeError);
  });
});

describe("cycloidFootSample: Mathematical Continuity and Velocity Step Audit", () => {
  const stride = 22;
  const duty = 0.6;
  const swing = 1 - duty;

  it("proves position continuity (C0) across both swing/stance seams and cycle wrap", () => {
    // Touchdown boundary at p = swing
    const beforeTouchdown = cycloidFootSample(swing - 1e-9, duty, stride, 6);
    const afterTouchdown = cycloidFootSample(swing + 1e-9, duty, stride, 6);
    expect(beforeTouchdown.forward).toBeCloseTo(afterTouchdown.forward, 5);
    expect(beforeTouchdown.lift).toBeCloseTo(afterTouchdown.lift, 5);

    // Liftoff boundary at p = 0 / 1
    const endOfStance = cycloidFootSample(1 - 1e-9, duty, stride, 6);
    const startOfSwing = cycloidFootSample(0, duty, stride, 6);
    expect(endOfStance.forward).toBeCloseTo(startOfSwing.forward, 5);
    expect(endOfStance.lift).toBeCloseTo(startOfSwing.lift, 5);
  });

  it("proves vertical lift trajectory is C1 continuous (zero velocity at both liftoff and touchdown)", () => {
    const eps = 1e-6;
    // Derivative dz/dp at liftoff (p -> 0+)
    const dzLiftoff =
      (cycloidFootSample(eps, duty, stride, 6).lift - cycloidFootSample(0, duty, stride, 6).lift) /
      eps;
    expect(Math.abs(dzLiftoff)).toBeLessThan(0.01);

    // Derivative dz/dp at touchdown (p -> swing-)
    const dzTouchdown =
      (cycloidFootSample(swing, duty, stride, 6).lift -
        cycloidFootSample(swing - eps, duty, stride, 6).lift) /
      eps;
    expect(Math.abs(dzTouchdown)).toBeLessThan(0.01);
  });

  it("measures and documents the horizontal velocity step at touchdown and liftoff", () => {
    const eps = 1e-6;

    // Swing horizontal velocity at touchdown: approaches 0
    const vxSwingEnd =
      (cycloidFootSample(swing, duty, stride, 6).forward -
        cycloidFootSample(swing - eps, duty, stride, 6).forward) /
      eps;
    expect(vxSwingEnd).toBeCloseTo(0, 3);

    // Stance horizontal velocity immediately after touchdown: constant -stride / duty
    const vxStanceStart =
      (cycloidFootSample(swing + eps, duty, stride, 6).forward -
        cycloidFootSample(swing, duty, stride, 6).forward) /
      eps;
    const expectedStanceVelocity = -stride / duty; // -22 / 0.6 = -36.666...
    expect(vxStanceStart).toBeCloseTo(expectedStanceVelocity, 3);

    // Demonstrates exact finite step discontinuity Delta v = -stride / duty
    const stepTouchdown = vxStanceStart - vxSwingEnd;
    expect(stepTouchdown).toBeCloseTo(-stride / duty, 3);
  });

  it("lifts only during swing, peaking at mid-swing with exactly zero lift during stance", () => {
    expect(cycloidFootSample(0, duty, stride, 6).lift).toBeCloseTo(0, 9);
    expect(cycloidFootSample(swing / 2, duty, stride, 6).lift).toBeCloseTo(6, 6);
    expect(cycloidFootSample(0.7, duty, stride, 6).lift).toBe(0);
    expect(cycloidFootSample(0.7, duty, stride, 6).inSwing).toBe(false);
    expect(cycloidFootSample(0.2, duty, stride, 6).inSwing).toBe(true);
  });

  it("stays strictly within [-stride/2, +stride/2] throughout 1000 cycle points", () => {
    for (let i = 0; i <= 1000; i++) {
      const { forward } = cycloidFootSample(i / 1000, duty, stride, 6);
      expect(forward).toBeGreaterThanOrEqual(-stride / 2 - 1e-9);
      expect(forward).toBeLessThanOrEqual(stride / 2 + 1e-9);
    }
  });

  it("wraps phases outside 0..1 correctly", () => {
    const a = cycloidFootSample(1.25, duty, stride, 6);
    const b = cycloidFootSample(0.25, duty, stride, 6);
    expect(a.forward).toBeCloseTo(b.forward, 9);
    const c = cycloidFootSample(-0.75, duty, stride, 6);
    expect(c.forward).toBeCloseTo(b.forward, 9);
  });
});

describe("Gait Phasing: Trot vs Crawl Boundary & Synchronization", () => {
  it("trot offsets create strict diagonal pairs with exactly 0.5 phase difference across 500 phases", () => {
    expect(TROT_OFFSETS.FL).toBe(TROT_OFFSETS.BR);
    expect(TROT_OFFSETS.FR).toBe(TROT_OFFSETS.BL);
    expect(Math.abs(TROT_OFFSETS.FL - TROT_OFFSETS.FR)).toBe(0.5);

    for (let i = 0; i < 500; i++) {
      const phase = i / 500;
      const flSwing = isLegInSwing(phase, 0.6, TROT_OFFSETS.FL);
      const brSwing = isLegInSwing(phase, 0.6, TROT_OFFSETS.BR);
      const frSwing = isLegInSwing(phase, 0.6, TROT_OFFSETS.FR);
      const blSwing = isLegInSwing(phase, 0.6, TROT_OFFSETS.BL);
      // Diagonal synchrony
      expect(flSwing).toBe(brSwing);
      expect(frSwing).toBe(blSwing);
      // Opposite diagonals never swing together in 0.6 duty trot
      expect(flSwing && frSwing).toBe(false);
    }
  });

  it("crawl configuration with duty=0.75 has EXACTLY one leg in swing at any phase across 1,000 samples", () => {
    const { duty, offsets } = GAIT_CONFIGS.crawl;
    expect(duty).toBe(0.75);

    // Test at 1000 points including exact boundaries
    for (let i = 0; i < 1000; i++) {
      const phase = i / 1000;
      const swingingLegs = LEG_ORDER.filter((leg) =>
        isLegInSwing(phase, duty, offsets[leg]),
      );
      // In 0.75 duty wave gait with 0.25 offsets, exactly 1 leg swings
      expect(swingingLegs.length).toBe(1);
    }
  });

  it("crawl phase boundary verification at 0.0, 0.25, 0.5, 0.75, 1.0", () => {
    const { duty, offsets } = GAIT_CONFIGS.crawl;
    // At p = 0.0: FL is at start of swing
    expect(isLegInSwing(0.0, duty, offsets.FL)).toBe(true);
    expect(isLegInSwing(0.0, duty, offsets.BL)).toBe(false);
    expect(isLegInSwing(0.0, duty, offsets.FR)).toBe(false);
    expect(isLegInSwing(0.0, duty, offsets.BR)).toBe(false);

    // At p = 0.25: BL swings
    expect(isLegInSwing(0.25, duty, offsets.BL)).toBe(true);
    expect(isLegInSwing(0.25, duty, offsets.FL)).toBe(false);

    // At p = 0.50: FR swings
    expect(isLegInSwing(0.5, duty, offsets.FR)).toBe(true);

    // At p = 0.75: BR swings
    expect(isLegInSwing(0.75, duty, offsets.BR)).toBe(true);
  });

  it("allFeetPlanted correctly identifies all-stance windows", () => {
    expect(allFeetPlanted(0.45, 0.6, TROT_OFFSETS)).toBe(true);
    expect(allFeetPlanted(0.95, 0.6, TROT_OFFSETS)).toBe(true);
    expect(allFeetPlanted(0.2, 0.6, TROT_OFFSETS)).toBe(false);
    expect(allFeetPlanted(0.7, 0.6, TROT_OFFSETS)).toBe(false);
  });
});

describe("12-DOF Joint Angles Telemetry", () => {
  it("computes 12 finite joint angles across all 4 legs", () => {
    const mockLegSamples: Record<LegId, { sample: FootSample; solution: TwoLinkSolution }> = {
      FL: {
        sample: { forward: 5, lift: 2, inSwing: true },
        solution: {
          knee: { x: 5, y: -5 },
          foot: { x: 10, y: -10 },
          reachable: true,
          hipAngle: 0.3,
          kneeAngle: 0.6,
        },
      },
      FR: {
        sample: { forward: -5, lift: 0, inSwing: false },
        solution: {
          knee: { x: 5, y: 5 },
          foot: { x: 10, y: 10 },
          reachable: true,
          hipAngle: 0.2,
          kneeAngle: 0.5,
        },
      },
      BL: {
        sample: { forward: -5, lift: 0, inSwing: false },
        solution: {
          knee: { x: -5, y: -5 },
          foot: { x: -10, y: -10 },
          reachable: true,
          hipAngle: -0.2,
          kneeAngle: -0.5,
        },
      },
      BR: {
        sample: { forward: 5, lift: 2, inSwing: true },
        solution: {
          knee: { x: -5, y: 5 },
          foot: { x: -10, y: 10 },
          reachable: true,
          hipAngle: -0.3,
          kneeAngle: -0.6,
        },
      },
    };

    const telemetry = computeIllustrativeJoints(mockLegSamples);
    for (const leg of LEG_ORDER) {
      expect(Number.isFinite(telemetry[leg].j1)).toBe(true);
      expect(Number.isFinite(telemetry[leg].j2)).toBe(true);
      expect(Number.isFinite(telemetry[leg].j3)).toBe(true);
    }
  });
});

describe("Andrew's Monotone Chain 2D Convex Hull", () => {
  it("computes 4 vertices in CCW order for a rectangular set of points", () => {
    const points: Vec2[] = [
      { x: 10, y: 10 },
      { x: -10, y: 10 },
      { x: -10, y: -10 },
      { x: 10, y: -10 },
    ];
    const hull = compute2DConvexHull(points);
    expect(hull).toHaveLength(4);
    // Verify positive signed area (counterclockwise order)
    let signedArea = 0;
    for (let i = 0; i < hull.length; i++) {
      const cur = hull[i]!;
      const nxt = hull[(i + 1) % hull.length]!;
      signedArea += cur.x * nxt.y - nxt.x * cur.y;
    }
    expect(signedArea).toBeGreaterThan(0);
  });

  it("strictly eliminates interior points from a triangle with a point inside", () => {
    const points: Vec2[] = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 5, y: 10 },
      { x: 5, y: 3 }, // interior point!
    ];
    const hull = compute2DConvexHull(points);
    expect(hull).toHaveLength(3);
    expect(hull.some((p) => p.x === 5 && p.y === 3)).toBe(false);
  });

  it("eliminates duplicate points", () => {
    const points: Vec2[] = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 0 }, // duplicate
      { x: 5, y: 10 },
      { x: 0, y: 0 }, // duplicate
    ];
    const hull = compute2DConvexHull(points);
    expect(hull).toHaveLength(3);
  });

  it("reduces collinear points along an edge to extremal vertices", () => {
    const points: Vec2[] = [
      { x: 0, y: 0 },
      { x: 5, y: 0 }, // collinear along bottom edge
      { x: 10, y: 0 },
      { x: 5, y: 10 },
    ];
    const hull = compute2DConvexHull(points);
    expect(hull).toHaveLength(3);
    expect(hull.some((p) => p.x === 5 && p.y === 0)).toBe(false);
  });

  it("handles degenerate sets: 0, 1, and 2 points gracefully", () => {
    expect(compute2DConvexHull([])).toEqual([]);
    expect(compute2DConvexHull([{ x: 1, y: 2 }])).toEqual([{ x: 1, y: 2 }]);
    const two = [
      { x: 1, y: 2 },
      { x: 3, y: 4 },
    ];
    expect(compute2DConvexHull(two)).toEqual(two);
  });
});

describe("Balance and Support Polygon Geometry & Edge Cases", () => {
  it("correctly identifies point inside or outside polygon", () => {
    const square: Vec2[] = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ];
    expect(isPointInPolygon({ x: 5, y: 5 }, square)).toBe(true);
    expect(isPointInPolygon({ x: 15, y: 5 }, square)).toBe(false);
    expect(isPointInPolygon({ x: -1, y: 5 }, square)).toBe(false);
  });

  it("calculates 4-leg static stability when all feet are planted and CoM is central", () => {
    const feet: Record<LegId, Vec2> = {
      FL: { x: 10, y: 10 },
      FR: { x: 10, y: -10 },
      BL: { x: -10, y: 10 },
      BR: { x: -10, y: -10 },
    };
    const legPhases = {
      FL: { inSwing: false },
      FR: { inSwing: false },
      BL: { inSwing: false },
      BR: { inSwing: false },
    };
    const com: Vec2 = { x: 0, y: 0 };
    const balance = computeBalanceState(feet, legPhases, com);
    expect(balance.plantedLegs).toHaveLength(4);
    expect(balance.isComSupported).toBe(true);
    expect(balance.stabilityMode).toBe("static-stable");
    expect(balance.statusLabel).toContain("Static Polygon");
  });

  it("handles 3-leg crawl stance with CoM inside triangle", () => {
    const feet: Record<LegId, Vec2> = {
      FL: { x: 10, y: 10 },
      FR: { x: 10, y: -10 },
      BL: { x: -10, y: 10 },
      BR: { x: -10, y: -10 },
    };
    const legPhases = {
      FL: { inSwing: true },
      FR: { inSwing: false },
      BL: { inSwing: false },
      BR: { inSwing: false },
    };
    const com: Vec2 = { x: -2, y: -2 };
    const balance = computeBalanceState(feet, legPhases, com);
    expect(balance.plantedLegs).toHaveLength(3);
    expect(balance.supportPolygon).toHaveLength(3);
    expect(balance.isComSupported).toBe(true);
    expect(balance.stabilityMode).toBe("static-stable");
  });

  it("handles 2-leg diagonal support in trot with educational support-line proximity wording", () => {
    const feet: Record<LegId, Vec2> = {
      FL: { x: 10, y: 10 },
      FR: { x: 10, y: -10 },
      BL: { x: -10, y: 10 },
      BR: { x: -10, y: -10 },
    };
    const legPhases = {
      FL: { inSwing: false },
      FR: { inSwing: true },
      BL: { inSwing: true },
      BR: { inSwing: false },
    };
    const com: Vec2 = { x: 0, y: 0 };
    const balance = computeBalanceState(feet, legPhases, com);
    expect(balance.plantedLegs).toHaveLength(2);
    expect(balance.stabilityMode).toBe("support-line-proximity");
    expect(balance.statusLabel).toContain(
      "Simplified support-line proximity indicator — educational visualization only",
    );
    expect(balance.isComSupported).toBe(true);
  });

  it("handles degenerate contact configurations (0 or 1 feet planted)", () => {
    const feet: Record<LegId, Vec2> = {
      FL: { x: 10, y: 10 },
      FR: { x: 10, y: -10 },
      BL: { x: -10, y: 10 },
      BR: { x: -10, y: -10 },
    };
    // All in swing (flight/jump)
    const allSwing = {
      FL: { inSwing: true },
      FR: { inSwing: true },
      BL: { inSwing: true },
      BR: { inSwing: true },
    };
    const balance0 = computeBalanceState(feet, allSwing, { x: 0, y: 0 });
    expect(balance0.plantedLegs).toHaveLength(0);
    expect(balance0.stabilityMode).toBe("unsupported");
    expect(balance0.isComSupported).toBe(false);

    // Only 1 foot planted
    const onePlanted = {
      FL: { inSwing: false },
      FR: { inSwing: true },
      BL: { inSwing: true },
      BR: { inSwing: true },
    };
    const balance1 = computeBalanceState(feet, onePlanted, { x: 0, y: 0 });
    expect(balance1.plantedLegs).toHaveLength(1);
    expect(balance1.stabilityMode).toBe("unsupported");
    expect(balance1.isComSupported).toBe(false);
  });
});

describe("stepWalker Lifecycle and Clamping", () => {
  it("stays still when the cursor is inside the comfort radius, but the head tracks it", () => {
    const target = { x: 500, y: 460 }; // 60px below, inside radius
    let state = START;
    for (let i = 0; i < 60; i++) state = stepWalker(state, target, 1 / 60, PARAMS);
    expect(state.x).toBeCloseTo(START.x, 6);
    expect(state.y).toBeCloseTo(START.y, 6);
    expect(state.heading).toBeCloseTo(0, 9);
    expect(state.headAngle).toBeGreaterThan(0.5); // looking down (+y)
    expect(state.headAngle).toBeLessThanOrEqual(PARAMS.maxHeadAngle + 1e-9);
  });

  it("walks toward a distant cursor and stops at the comfort radius", () => {
    const target = { x: 900, y: 400 };
    let state = START;
    for (let i = 0; i < 600; i++) state = stepWalker(state, target, 1 / 60, PARAMS);
    const remaining = Math.hypot(target.x - state.x, target.y - state.y);
    expect(remaining).toBeLessThanOrEqual(PARAMS.comfortRadius + 8);
    expect(remaining).toBeGreaterThan(PARAMS.comfortRadius - 30);
    expect(state.speed).toBeLessThan(5);
  });

  it("never exceeds the maximum speed", () => {
    const target = { x: 5000, y: 400 };
    let state = START;
    for (let i = 0; i < 300; i++) {
      state = stepWalker(state, target, 1 / 60, PARAMS);
      expect(state.speed).toBeLessThanOrEqual(PARAMS.maxSpeed + 1e-9);
    }
  });

  it("limits the step after a long pause", () => {
    const target = { x: 5000, y: 400 };
    const next = stepWalker(START, target, 10, PARAMS);
    expect(Math.hypot(next.x - START.x, next.y - START.y)).toBeLessThan(10);
  });

  it("settles with all feet planted and then reports idle", () => {
    const target = { x: 900, y: 400 };
    let state = START;
    let steps = 0;
    while (steps < 3000) {
      state = stepWalker(state, target, 1 / 60, PARAMS);
      steps++;
      if (walkerIsIdle(state, target, PARAMS)) break;
    }
    expect(walkerIsIdle(state, target, PARAMS)).toBe(true);
    expect(steps).toBeLessThan(3000);
    expect(allFeetPlanted(state.gaitPhase, PARAMS.duty)).toBe(true);
  });

  it("restarts animation after reaching idle when target moves outside comfort radius", () => {
    // Settle first
    let state = START;
    const target1 = { x: 600, y: 400 }; // inside comfort radius (dist = 100 < 140)
    for (let i = 0; i < 60; i++) state = stepWalker(state, target1, 1 / 60, PARAMS);
    expect(walkerIsIdle(state, target1, PARAMS)).toBe(true);

    // Target moves far away -> idle must become false
    const target2 = { x: 1200, y: 400 }; // dist = 700 > 140
    expect(walkerIsIdle(state, target2, PARAMS)).toBe(false);

    // One step advances speed and position
    const advanced = stepWalker(state, target2, 1 / 60, PARAMS);
    expect(advanced.speed).toBeGreaterThan(0);
    expect(walkerIsIdle(advanced, target2, PARAMS)).toBe(false);
  });
});

describe("clampToViewport", () => {
  it("keeps the walker on screen above the taskbar with a margin that prevents clipping", () => {
    // With BOX = 120, margin should be at least 60px (BOX / 2) so the whole box fits
    const clamped = clampToViewport(
      { ...START, x: -50, y: 5000 },
      { width: 800, height: 600 },
      56,
      60,
    );
    expect(clamped.x).toBe(60);
    expect(clamped.y).toBe(600 - 56 - 60);
  });

  it("copes with a viewport smaller than the margins", () => {
    const clamped = clampToViewport(START, { width: 10, height: 10 }, 56, 60);
    expect(Number.isFinite(clamped.x)).toBe(true);
    expect(Number.isFinite(clamped.y)).toBe(true);
  });
});
