import { allFeetPlanted, clamp, wrapAngle, type Vec2 } from "./kinematics";

export interface WalkerState {
  readonly x: number;
  readonly y: number;
  /** Body heading in radians; 0 faces +x. */
  readonly heading: number;
  /** Head angle relative to the body. */
  readonly headAngle: number;
  readonly gaitPhase: number;
  readonly speed: number;
}

export interface WalkerParams {
  readonly comfortRadius: number;
  readonly maxSpeed: number;
  readonly acceleration: number;
  readonly turnRate: number;
  readonly maxHeadAngle: number;
  readonly strideLength: number;
  readonly duty: number;
  /** Phase speed (px/s equivalent) used to finish a step before stopping. */
  readonly settleSpeed: number;
}

export const DEFAULT_WALKER_PARAMS: WalkerParams = {
  comfortRadius: 140,
  maxSpeed: 110,
  acceleration: 220,
  turnRate: 3,
  maxHeadAngle: 0.9,
  strideLength: 22,
  duty: 0.6,
  settleSpeed: 30,
};

const MAX_DT = 0.05;
const STOP_SPEED = 0.5;
const TURN_IN_PLACE_ANGLE = 1.2;
const HEAD_EASE_RATE = 12;

export function stepWalker(
  state: WalkerState,
  target: Vec2,
  dtSeconds: number,
  params: WalkerParams = DEFAULT_WALKER_PARAMS,
): WalkerState {
  const dt = clamp(dtSeconds, 0, MAX_DT);
  const dx = target.x - state.x;
  const dy = target.y - state.y;
  const distance = Math.hypot(dx, dy);
  const desiredHeading = distance > 1e-6 ? Math.atan2(dy, dx) : state.heading;
  const headingError = wrapAngle(desiredHeading - state.heading);
  const wantsToMove = distance > params.comfortRadius;

  const maxTurn = params.turnRate * dt;
  const heading = wantsToMove
    ? wrapAngle(state.heading + clamp(headingError, -maxTurn, maxTurn))
    : state.heading;

  const remainingError = wrapAngle(desiredHeading - heading);
  const headTarget = clamp(remainingError, -params.maxHeadAngle, params.maxHeadAngle);
  const headAngle =
    state.headAngle + (headTarget - state.headAngle) * Math.min(1, HEAD_EASE_RATE * dt);

  let targetSpeed = 0;
  if (wantsToMove && Math.abs(remainingError) < TURN_IN_PLACE_ANGLE) {
    targetSpeed = Math.min(params.maxSpeed, (distance - params.comfortRadius) * 2 + 20);
  }
  const maxDelta = params.acceleration * dt;
  const speed = state.speed + clamp(targetSpeed - state.speed, -maxDelta, maxDelta);

  const x = state.x + Math.cos(heading) * speed * dt;
  const y = state.y + Math.sin(heading) * speed * dt;

  const planted = allFeetPlanted(state.gaitPhase, params.duty);
  const phaseRate =
    speed > STOP_SPEED ? speed : planted ? 0 : params.settleSpeed;
  const gaitPhase =
    (state.gaitPhase + (dt * params.duty * phaseRate) / params.strideLength) % 1;

  return { x, y, heading, headAngle, gaitPhase, speed };
}

/** True when nothing is changing, so the animation loop can stop. */
export function walkerIsIdle(
  state: WalkerState,
  target: Vec2,
  params: WalkerParams = DEFAULT_WALKER_PARAMS,
): boolean {
  const distance = Math.hypot(target.x - state.x, target.y - state.y);
  if (distance > params.comfortRadius) return false;
  if (state.speed > STOP_SPEED) return false;
  if (!allFeetPlanted(state.gaitPhase, params.duty)) return false;
  const desired = distance > 1e-6 ? Math.atan2(target.y - state.y, target.x - state.x) : state.heading;
  const headTarget = clamp(
    wrapAngle(desired - state.heading),
    -params.maxHeadAngle,
    params.maxHeadAngle,
  );
  return Math.abs(headTarget - state.headAngle) < 0.01;
}

export interface Viewport {
  readonly width: number;
  readonly height: number;
}

/**
 * Keeps the walker completely on screen and above the taskbar.
 * For a 120x120px mascot centered at (x, y), margin should be at least 60px.
 */
export function clampToViewport(
  state: WalkerState,
  viewport: Viewport,
  bottomInset: number,
  margin: number,
): WalkerState {
  const minX = margin;
  const maxX = Math.max(margin, viewport.width - margin);
  const minY = margin;
  const maxY = Math.max(margin, viewport.height - bottomInset - margin);
  return {
    ...state,
    x: clamp(state.x, minX, maxX),
    y: clamp(state.y, minY, maxY),
  };
}
