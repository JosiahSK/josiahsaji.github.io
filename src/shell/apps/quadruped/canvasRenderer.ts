/**
 * Canvas 2D rendering pipeline for the Quadruped Navigation Challenge.
 * Renders the terrain grid, A* path, beacon, keyboard cursor, articulated quadruped,
 * and the geometric balance/support polygon overlay.
 *
 * All mathematics are pure and separated from React state.
 */

import {
  CELL_SIZE,
  cellCenter,
  terrainAt,
  type Cell,
  type Grid,
  type RobotState,
} from "../gameLogic";
import {
  GAIT_CONFIGS,
  LEG_ORDER,
  computeBalanceState,
  computeIllustrativeJoints,
  cycloidFootSample,
  solveTwoLinkIK,
  type BalanceState,
  type FootSample,
  type Gait,
  type LegId,
  type TwelveDOFTelemetry,
  type TwoLinkSolution,
  type Vec2,
} from "./kinematics";

export interface RenderContextState {
  readonly robot: RobotState;
  readonly star: Cell;
  readonly goal: Cell | null;
  readonly cursor: Cell;
  readonly gait: Gait;
  readonly showBalanceOverlay: boolean;
  readonly canvasFocused: boolean;
}

// Robot anatomical dimensions in canvas pixels
export const ROBOT_BODY_LENGTH = 36;
export const ROBOT_BODY_WIDTH = 22;
export const LEG_UPPER = 10;
export const LEG_LOWER = 12;
export const HIP_X = 12;
export const HIP_Y = 8;
export const FOOT_SIDE = 15;
export const STRIDE = 18;
export const LIFT_HEIGHT = 6;

export interface ComputedPose {
  readonly legSamples: Record<LegId, { sample: FootSample; solution: TwoLinkSolution }>;
  readonly feetWorld: Record<LegId, Vec2>;
  readonly kneesWorld: Record<LegId, Vec2>;
  readonly hipsWorld: Record<LegId, Vec2>;
  readonly telemetry: TwelveDOFTelemetry;
  readonly balance: BalanceState;
}

/**
 * Computes world-space joint positions, leg phases, 12-DOF joint angles,
 * and support polygon balance state for a given robot pose.
 */
export function computeQuadrupedPose(
  robot: RobotState,
  gait: Gait,
): ComputedPose {
  const gaitConfig = GAIT_CONFIGS[gait];
  const legSamples = {} as Record<LegId, { sample: FootSample; solution: TwoLinkSolution }>;
  const feetWorld = {} as Record<LegId, Vec2>;
  const kneesWorld = {} as Record<LegId, Vec2>;
  const hipsWorld = {} as Record<LegId, Vec2>;
  const legPhases = {} as Record<LegId, { inSwing: boolean }>;

  const cosH = Math.cos(robot.heading);
  const sinH = Math.sin(robot.heading);

  // Helper to transform a point from robot-local frame to canvas world frame
  const toWorld = (lx: number, ly: number): Vec2 => ({
    x: robot.x + lx * cosH - ly * sinH,
    y: robot.y + lx * sinH + ly * cosH,
  });

  // Calculate gait phase from distance travelled
  // Stride represents one full cycle per leg
  const gaitCyclePhase = (robot.travelled / (STRIDE * 2)) % 1;

  for (const leg of LEG_ORDER) {
    const front = leg === "FL" || leg === "FR";
    const left = leg === "FL" || leg === "BL";
    const side: 1 | -1 = left ? -1 : 1;
    const bend: 1 | -1 = ((left ? 1 : -1) * (front ? 1 : -1)) as 1 | -1;

    const hipLocal: Vec2 = {
      x: front ? HIP_X : -HIP_X,
      y: left ? -HIP_Y : HIP_Y,
    };

    const offset = gaitConfig.offsets[leg];
    // If robot is stopped (path empty), legs settle into stance
    const isMoving = robot.path.length > 0;
    const sample = isMoving
      ? cycloidFootSample(gaitCyclePhase + offset, gaitConfig.duty, STRIDE, LIFT_HEIGHT)
      : { forward: 0, lift: 0, inSwing: false };

    const targetLocal: Vec2 = {
      x: hipLocal.x + sample.forward,
      y: hipLocal.y + side * FOOT_SIDE,
    };

    const solution = solveTwoLinkIK(hipLocal, targetLocal, LEG_UPPER, LEG_LOWER, bend);

    legSamples[leg] = { sample, solution };
    legPhases[leg] = { inSwing: sample.inSwing };
    hipsWorld[leg] = toWorld(hipLocal.x, hipLocal.y);
    kneesWorld[leg] = toWorld(solution.knee.x, solution.knee.y);
    feetWorld[leg] = toWorld(solution.foot.x, solution.foot.y);
  }

  const telemetry = computeIllustrativeJoints(legSamples);
  const com: Vec2 = { x: robot.x, y: robot.y };
  const balance = computeBalanceState(feetWorld, legPhases, com);

  return {
    legSamples,
    feetWorld,
    kneesWorld,
    hipsWorld,
    telemetry,
    balance,
  };
}

/**
 * Draws the entire simulation scene onto the HTML5 Canvas 2D context.
 */
export function renderSimulationScene(
  ctx: CanvasRenderingContext2D,
  grid: Grid,
  state: RenderContextState,
  pose: ComputedPose,
): void {
  const canvasWidth = grid.cols * CELL_SIZE;
  const canvasHeight = grid.rows * CELL_SIZE;

  // Clear viewport
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // 1. Render Maze Terrain
  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.cols; col++) {
      const cell: Cell = { col, row };
      const terrain = terrainAt(grid, cell);
      const x = col * CELL_SIZE;
      const y = row * CELL_SIZE;

      if (terrain === "wall") {
        ctx.fillStyle = "#1d3b78";
        ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
        ctx.strokeStyle = "#2f5bb5";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);

        // Subtle 3D XP bevel for walls
        ctx.fillStyle = "#4a76d0";
        ctx.fillRect(x, y, CELL_SIZE, 2);
        ctx.fillRect(x, y, 2, CELL_SIZE);
        ctx.fillStyle = "#0c1d42";
        ctx.fillRect(x, y + CELL_SIZE - 2, CELL_SIZE, 2);
        ctx.fillRect(x + CELL_SIZE - 2, y, 2, CELL_SIZE);
      } else if (terrain === "mud") {
        ctx.fillStyle = "#8a6a3a";
        ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
        ctx.fillStyle = "#6e5329";
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(x + 4 + i * 9, y + 6 + (i % 2) * 12, 6, 4);
        }
      } else {
        ctx.fillStyle = (col + row) % 2 === 0 ? "#eef3fb" : "#e3ebf8";
        ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
      }
    }
  }

  // 2. Render Planned Path
  const { robot } = state;
  if (robot.path.length > 0) {
    ctx.strokeStyle = "rgba(36, 85, 195, 0.65)";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(robot.x, robot.y);
    for (const cell of robot.path) {
      const c = cellCenter(cell);
      ctx.lineTo(c.x, c.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Small waypoint dots
    ctx.fillStyle = "#173a82";
    for (const cell of robot.path) {
      const c = cellCenter(cell);
      ctx.beginPath();
      ctx.arc(c.x, c.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Render Support Polygon Overlay (if enabled)
  if (state.showBalanceOverlay && pose.balance.supportPolygon.length >= 2) {
    ctx.save();
    const poly = pose.balance.supportPolygon;
    if (poly.length >= 3) {
      // Shaded polygon area
      ctx.fillStyle =
        pose.balance.stabilityMode === "static-stable"
          ? "rgba(46, 204, 113, 0.28)"
          : "rgba(231, 76, 60, 0.28)";
      ctx.strokeStyle =
        pose.balance.stabilityMode === "static-stable" ? "#27ae60" : "#c0392b";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);

      ctx.beginPath();
      ctx.moveTo(poly[0]?.x ?? 0, poly[0]?.y ?? 0);
      for (let i = 1; i < poly.length; i++) {
        const pt = poly[i];
        if (pt) ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (poly.length === 2) {
      // Dynamic trot support line
      const p0 = poly[0];
      const p1 = poly[1];
      if (p0 && p1) {
        ctx.strokeStyle = "rgba(243, 156, 18, 0.8)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 4. Render Navigation Goal Target
  if (state.goal) {
    const g = cellCenter(state.goal);
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(g.x, g.y, 9, 0, Math.PI * 2);
    ctx.moveTo(g.x - 13, g.y);
    ctx.lineTo(g.x + 13, g.y);
    ctx.moveTo(g.x, g.y - 13);
    ctx.lineTo(g.x + 13, g.y);
    ctx.stroke();
  }

  // 5. Render Star/Beacon Target
  const s = cellCenter(state.star);
  ctx.fillStyle = "#f2b01e";
  ctx.strokeStyle = "#8a5d00";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? 11 : 5;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = s.x + Math.cos(angle) * radius;
    const py = s.y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 6. Render Quadruped Shadow
  ctx.save();
  ctx.translate(robot.x, robot.y);
  ctx.rotate(robot.heading);
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 0, ROBOT_BODY_LENGTH / 1.7, ROBOT_BODY_WIDTH / 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 7. Render Articulated Legs and Feet in World Coordinates
  for (const leg of LEG_ORDER) {
    const hip = pose.hipsWorld[leg];
    const knee = pose.kneesWorld[leg];
    const foot = pose.feetWorld[leg];
    const { sample } = pose.legSamples[leg];

    // Foot shadow (displaced when foot lifts in swing)
    const shadowDist = 2 + sample.lift * 0.8;
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.beginPath();
    ctx.arc(foot.x, foot.y + shadowDist, 3, 0, Math.PI * 2);
    ctx.fill();

    // Femur segment (hip -> knee)
    ctx.strokeStyle = "#173a82";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hip.x, hip.y);
    ctx.lineTo(knee.x, knee.y);
    ctx.stroke();

    // Tibia segment (knee -> foot)
    ctx.strokeStyle = "#2553a8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(knee.x, knee.y);
    ctx.lineTo(foot.x, foot.y);
    ctx.stroke();

    // Knee joint pivot
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(knee.x, knee.y, 2, 0, Math.PI * 2);
    ctx.fill();

    // Foot pad (larger when lifted)
    const footRadius = 3 + sample.lift * 0.25;
    ctx.fillStyle = sample.inSwing ? "#e74c3c" : "#0f2a63";
    ctx.beginPath();
    ctx.arc(foot.x, foot.y, footRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 8. Render Quadruped Body Chassis
  ctx.save();
  ctx.translate(robot.x, robot.y);
  ctx.rotate(robot.heading);

  // Main chassis rectangle with rounded corners
  ctx.fillStyle = "#3a78dc";
  ctx.strokeStyle = "#173a82";
  ctx.lineWidth = 2;
  const halfLen = ROBOT_BODY_LENGTH / 2;
  const halfWid = ROBOT_BODY_WIDTH / 2;

  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(-halfLen, -halfWid, ROBOT_BODY_LENGTH, ROBOT_BODY_WIDTH, 6)
    : ctx.rect(-halfLen, -halfWid, ROBOT_BODY_LENGTH, ROBOT_BODY_WIDTH);
  ctx.fill();
  ctx.stroke();

  // Top chassis accent plate
  ctx.fillStyle = "#5c94eb";
  ctx.fillRect(-halfLen + 5, -halfWid + 3, ROBOT_BODY_LENGTH - 10, ROBOT_BODY_WIDTH - 6);

  // Directional Head & Sensors (front faces +x)
  ctx.fillStyle = "#1e4c9e";
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(halfLen - 4, -6, 8, 12, 3)
    : ctx.rect(halfLen - 4, -6, 8, 12);
  ctx.fill();
  ctx.stroke();

  // Dual sensor "eyes"
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(halfLen + 1, -4, 2, 2);
  ctx.fillRect(halfLen + 1, 2, 2, 2);

  // CoM (Center of Mass) Marker at body center
  ctx.fillStyle = "#e67e22";
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();

  // 9. Render Keyboard Navigation Cursor
  if (state.canvasFocused) {
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(
      state.cursor.col * CELL_SIZE + 2,
      state.cursor.row * CELL_SIZE + 2,
      CELL_SIZE - 4,
      CELL_SIZE - 4,
    );
    ctx.setLineDash([]);
  }
}
