import type {
  BallState,
  BumperState,
  FlipperSide,
  FlipperState,
  FloatingText,
  GamePhase,
  KickbackState,
  MissionId,
  MissionProgress,
  Particle,
  PinballGameOptions,
  PinballHudSnapshot,
  PinballSoundEvent,
  PinballStorageAdapter,
  RampSensorState,
  RampTravelState,
  RankInfo,
  RolloverLaneState,
  SlingshotState,
  TargetState,
  Vec2,
  WallSegment,
} from './types';

export const TABLE_WIDTH = 420;
export const TABLE_HEIGHT = 680;
export const PLAYFIELD_LEFT = 16;
export const SHOOTER_DIVIDER_X = 370;
export const PLAYFIELD_RIGHT = 404;
export const PLAYFIELD_CENTER_X = (PLAYFIELD_LEFT + SHOOTER_DIVIDER_X) / 2; // 193
export const BALL_RADIUS = 10;
export const FIXED_DT = 1 / 120;
export const GRAVITY = 520;
export const MAX_BALL_SPEED = 1480;
export const FLIPPER_SPEED_RAD = 20;
export const DRAIN_Y = 664;

const SHOOTER_SPAWN_X = 387;
const SHOOTER_REST_Y = 626;
const MAX_MULTIPLIER = 10;
const BALL_LOST_DELAY = 0.95;
const MAX_FRAME_DT = 0.05;
const HIGH_SCORE_STORAGE_KEY = 'xp_pinball_highscore_v1';

// Elevated Purple Spiral Ramp spline (table space): mouth (116, 296) -> U-turn arch -> left inlane exit (64, 468)
export const PURPLE_RAMP_SPINE: readonly Vec2[] = [
  { x: 116, y: 296 },
  { x: 108, y: 256 },
  { x: 84, y: 228 },
  { x: 54, y: 234 },
  { x: 40, y: 268 },
  { x: 44, y: 344 },
  { x: 54, y: 416 },
  { x: 64, y: 468 },
] as const;

export const SPACE_CADET_RANKS: readonly RankInfo[] = [
  { index: 0, title: 'Cadet', minScore: 0 },
  { index: 1, title: 'Ensign', minScore: 2500 },
  { index: 2, title: 'Lieutenant', minScore: 8000 },
  { index: 3, title: 'Captain', minScore: 18000 },
  { index: 4, title: 'Lt. Commander', minScore: 35000 },
  { index: 5, title: 'Commander', minScore: 65000 },
  { index: 6, title: 'Commodore', minScore: 110000 },
  { index: 7, title: 'Admiral', minScore: 175000 },
  { index: 8, title: 'Fleet Admiral', minScore: 260000 },
] as const;

interface MissionDefinition {
  id: MissionId;
  title: string;
  objective: string;
  targetCount: number;
  bonusPoints: number;
}

export const SPACE_CADET_MISSIONS: readonly MissionDefinition[] = [
  {
    id: 'launch-ramp',
    title: 'Launch Training',
    objective: 'Shoot Purple Ramp 2x',
    targetCount: 2,
    bonusPoints: 5000,
  },
  {
    id: 're-entry',
    title: 'Re-entry',
    objective: 'Light Top 3 Lanes',
    targetCount: 3,
    bonusPoints: 7500,
  },
  {
    id: 'satellite-targets',
    title: 'Satellite Attack',
    objective: 'Hit Right Targets 3x',
    targetCount: 3,
    bonusPoints: 10000,
  },
  {
    id: 'space-warp',
    title: 'Space Warp',
    objective: 'Hit 8 Bumpers or Targets',
    targetCount: 8,
    bonusPoints: 12500,
  },
  {
    id: 'hyperspace',
    title: 'Hyperspace',
    objective: 'Shoot Right Orbit 2x',
    targetCount: 2,
    bonusPoints: 15000,
  },
  {
    id: 'black-hole',
    title: 'Cosmic Strike',
    objective: 'Score 12 Hits On Playfield',
    targetCount: 12,
    bonusPoints: 25000,
  },
] as const;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function dot(ax: number, ay: number, bx: number, by: number): number {
  return ax * bx + ay * by;
}

function sampleSpline(points: readonly Vec2[], t: number): Vec2 {
  const clampedT = clamp(t, 0, 1);
  const segCount = points.length - 1;
  const scaled = clampedT * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const p0 = points[idx]!;
  const p1 = points[idx + 1]!;
  return {
    x: p0.x + (p1.x - p0.x) * localT,
    y: p0.y + (p1.y - p0.y) * localT,
  };
}

function getDefaultStorage(): PinballStorageAdapter | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function buildArcSegments(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startAngle: number,
  endAngle: number,
  steps: number,
  restitution = 0.55,
): WallSegment[] {
  const segments: WallSegment[] = [];
  for (let i = 0; i < steps; i++) {
    const t0 = startAngle + ((endAngle - startAngle) * i) / steps;
    const t1 = startAngle + ((endAngle - startAngle) * (i + 1)) / steps;
    segments.push({
      a: { x: cx + Math.cos(t0) * rx, y: cy + Math.sin(t0) * ry },
      b: { x: cx + Math.cos(t1) * rx, y: cy + Math.sin(t1) * ry },
      restitution,
    });
  }
  return segments;
}

function buildStaticWalls(): WallSegment[] {
  // Semi-elliptical upper dome bridging left playfield wall (16, 156) -> right shooter outer wall (404, 156)
  const archSegments = buildArcSegments(210, 156, 194, 140, Math.PI, Math.PI * 2, 28, 0.55);

  // Subtle upper-right inner orbit curve (leaves >= 32px wide outer orbit path into top channels)
  const rightOrbitGuide = buildArcSegments(260, 194, 70, 74, -0.62, 0.22, 10, 0.52); const ulGuide = { a: { x: 126, y: 74 }, b: { x: 126, y: 112 }, restitution: 0.58 }; const ulAngled = { a: { x: 126, y: 112 }, b: { x: 148, y: 132 }, restitution: 0.58 };

  return [
    ...archSegments,
    ...rightOrbitGuide,
    ulGuide,
    ulAngled,

    // Outer Left Playfield Wall -> Lower Drain Funnel (keeps >= 30px clearance under left flipper pivot)
    { a: { x: PLAYFIELD_LEFT, y: 156 }, b: { x: PLAYFIELD_LEFT, y: 540 }, restitution: 0.55 },
    { a: { x: PLAYFIELD_LEFT, y: 540 }, b: { x: 132, y: 656 }, restitution: 0.42 },
    { a: { x: 132, y: 656 }, b: { x: 132, y: 668 }, restitution: 0.35 },

    // Right Playfield Divider -> Lower Drain Funnel (keeps >= 30px clearance under right flipper pivot)
    { a: { x: SHOOTER_DIVIDER_X, y: 156 }, b: { x: SHOOTER_DIVIDER_X, y: 540 }, restitution: 0.55 },
    { a: { x: SHOOTER_DIVIDER_X, y: 540 }, b: { x: 254, y: 656 }, restitution: 0.42 },
    { a: { x: 254, y: 656 }, b: { x: 254, y: 668 }, restitution: 0.35 },

    // Shooter Right Outer Wall & Spring Base
    { a: { x: PLAYFIELD_RIGHT, y: 156 }, b: { x: PLAYFIELD_RIGHT, y: 650 }, restitution: 0.5 },
    { a: { x: SHOOTER_DIVIDER_X, y: 650 }, b: { x: PLAYFIELD_RIGHT, y: 650 }, restitution: 0.25 },

    // One-Way Re-Entry Gate at Top of Shooter Lane
    {
      a: { x: SHOOTER_DIVIDER_X, y: 76.8 },
      b: { x: SHOOTER_DIVIDER_X, y: 156 },
      restitution: 0.6,
      oneWayNormal: { x: -1, y: 0 },
    },

    // Top-Right Center Rollover Fin Channels (3 classic Space Cadet lanes with >= 32px clearance)
    { a: { x: 160, y: 80 }, b: { x: 160, y: 118 }, restitution: 0.6 },
    { a: { x: 196, y: 76 }, b: { x: 196, y: 114 }, restitution: 0.6 },
    { a: { x: 232, y: 76 }, b: { x: 232, y: 114 }, restitution: 0.6 },
    { a: { x: 268, y: 84 }, b: { x: 268, y: 120 }, restitution: 0.6 },

    // Left Outlane / Inlane Divider & Wire Feed Rail -> Left Flipper (28px outlane, 28px inlane)
    { a: { x: 48, y: 422 }, b: { x: 48, y: 514 }, restitution: 0.48 },
    { a: { x: 48, y: 514 }, b: { x: 112, y: 578 }, restitution: 0.36 },

    // Right Outlane / Inlane Divider & Wire Feed Rail -> Right Flipper (28px outlane, 28px inlane)
    { a: { x: 338, y: 422 }, b: { x: 338, y: 514 }, restitution: 0.48 },
    { a: { x: 338, y: 514 }, b: { x: 274, y: 578 }, restitution: 0.36 },
  ];
}

export class PinballGame {
  public readonly walls: WallSegment[];
  public flippers: Record<FlipperSide, FlipperState>;
  public bumpers: BumperState[];
  public slingshots: SlingshotState[];
  public targets: TargetState[];
  public rollovers: RolloverLaneState[];
  public ramps: RampSensorState[];
  public rampTravel: RampTravelState = { active: false, progress: 0, duration: 0.7 };
  public kickback: KickbackState;
  public ball: BallState;
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];

  public phase: GamePhase = 'ready';
  public score = 0;
  public highScore = 0;
  public ballsRemaining: number;
  public readonly totalBalls: number;
  public multiplier = 1;
  public plungerCharge = 0;
  public plungerHeld = false;
  public statusBanner = 'AWAITING DEPLOYMENT';
  public displayMessage = 'Awaiting\nDeployment';
  public isNewHighScore = false;

  public rankIndex = 0;
  public missionIndex = 0;
  public missionProgress = 0;
  public completedMissions: MissionId[] = [];
  public completedMissionsTotal = 0;
  public missionFlashTimer = 0;
  public centerRingStep = 0;

  private accumulator = 0;
  private ballLostTimer = 0;
  private phaseBeforePause: Exclude<GamePhase, 'paused'> | null = null;
  private readonly storage: PinballStorageAdapter | null;
  private readonly highScoreKey: string;
  private readonly onSound?: (event: PinballSoundEvent) => void;

  constructor(options: PinballGameOptions = {}) {
    this.totalBalls = options.totalBalls ?? 3;
    this.ballsRemaining = this.totalBalls;
    this.storage = options.storage !== undefined ? options.storage : getDefaultStorage();
    this.highScoreKey = options.highScoreKey ?? HIGH_SCORE_STORAGE_KEY;
    this.onSound = options.onSound;

    this.walls = buildStaticWalls();
    this.flippers = this.createFlippers();
    this.bumpers = this.createBumpers();
    this.slingshots = this.createSlingshots();
    this.targets = this.createTargets();
    this.rollovers = this.createRollovers();
    this.ramps = this.createRamps();
    this.kickback = this.createKickback(true);
    this.ball = this.createShooterBall();
    this.highScore = this.loadHighScore();
  }

  private createShooterBall(): BallState {
    return {
      x: SHOOTER_SPAWN_X,
      y: SHOOTER_REST_Y,
      vx: 0,
      vy: 0,
      radius: BALL_RADIUS,
      onRamp: false,
    };
  }

  private createFlippers(): Record<FlipperSide, FlipperState> {
    return {
      left: {
        side: 'left',
        pivot: { x: 112, y: 578 },
        length: 62,
        baseRadius: 9,
        tipRadius: 5.5,
        restAngle: 0.45,
        activeAngle: -0.52,
        angle: 0.45,
        prevAngle: 0.45,
        angularVelocity: 0,
        isPressed: false,
      },
      right: {
        side: 'right',
        pivot: { x: 274, y: 578 },
        length: 62,
        baseRadius: 9,
        tipRadius: 5.5,
        restAngle: Math.PI - 0.45,
        activeAngle: Math.PI + 0.52,
        angle: Math.PI - 0.45,
        prevAngle: Math.PI - 0.45,
        angularVelocity: 0,
        isPressed: false,
      },
    };
  }

  private createBumpers(): BumperState[] {
    // Classic Space Cadet upper-left corner bumper + 3-bumper Attack Triangle (>=30px clear gaps)
    return [
      {
        id: 'bumper-cove',
        x: 74,
        y: 104,
        radius: 17,
        points: 100,
        label: '100',
        color: '#dc2626',
        rimColor: '#f8fafc',
        glowColor: '#fca5a5',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'bumper-tl',
        x: 138,
        y: 186,
        radius: 18,
        points: 100,
        label: '100',
        color: '#dc2626',
        rimColor: '#f8fafc',
        glowColor: '#fca5a5',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'bumper-tr',
        x: 216,
        y: 186,
        radius: 18,
        points: 150,
        label: '150',
        color: '#dc2626',
        rimColor: '#f8fafc',
        glowColor: '#fde047',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'bumper-mid',
        x: 177,
        y: 240,
        radius: 18,
        points: 120,
        label: '120',
        color: '#dc2626',
        rimColor: '#f8fafc',
        glowColor: '#fca5a5',
        flashTimer: 0,
        cooldownTimer: 0,
      },
    ];
  }

  private createSlingshots(): SlingshotState[] {
    return [
      {
        id: 'sling-left',
        side: 'left',
        vertices: [
          { x: 80, y: 424 },
          { x: 80, y: 490 },
          { x: 114, y: 524 },
        ],
        kickSpeed: 460,
        points: 50,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'sling-right',
        side: 'right',
        vertices: [
          { x: 306, y: 424 },
          { x: 306, y: 490 },
          { x: 272, y: 524 },
        ],
        kickSpeed: 460,
        points: 50,
        flashTimer: 0,
        cooldownTimer: 0,
      },
    ];
  }

  private createTargets(): TargetState[] {
    return [
      // Upper-Left Booster Target Bank (above Purple Ramp arch)
      {
        id: 'target-l0',
        bank: 'left',
        a: { x: 22, y: 152 },
        b: { x: 22, y: 174 },
        normal: { x: 1, y: 0 },
        points: 150,
        color: '#ef4444',
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-l1',
        bank: 'left',
        a: { x: 22, y: 180 },
        b: { x: 22, y: 202 },
        normal: { x: 1, y: 0 },
        points: 150,
        color: '#facc15',
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-l2',
        bank: 'left',
        a: { x: 22, y: 208 },
        b: { x: 22, y: 230 },
        normal: { x: 1, y: 0 },
        points: 150,
        color: '#3b82f6',
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      // Right Mission Target Bank
      {
        id: 'target-r0',
        bank: 'right',
        a: { x: 364, y: 248 },
        b: { x: 364, y: 272 },
        normal: { x: -1, y: 0 },
        points: 200,
        color: '#3b82f6',
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-r1',
        bank: 'right',
        a: { x: 364, y: 280 },
        b: { x: 364, y: 304 },
        normal: { x: -1, y: 0 },
        points: 200,
        color: '#facc15',
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-r2',
        bank: 'right',
        a: { x: 364, y: 312 },
        b: { x: 364, y: 336 },
        normal: { x: -1, y: 0 },
        points: 200,
        color: '#ef4444',
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
    ];
  }

  private createRollovers(): RolloverLaneState[] {
    return [
      { id: 'lane-1', label: '1', x: 178, y: 98, radius: 12, lit: false, wasInside: false, flashTimer: 0 },
      { id: 'lane-2', label: '2', x: 214, y: 94, radius: 12, lit: false, wasInside: false, flashTimer: 0 },
      { id: 'lane-3', label: '3', x: 250, y: 100, radius: 12, lit: false, wasInside: false, flashTimer: 0 },
    ];
  }

  private createRamps(): RampSensorState[] {
    return [
      {
        id: 'launch-ramp',
        name: 'PURPLE RAMP',
        x: 116,
        y: 296,
        radius: 16,
        requireUpwardVy: true,
        points: 500,
        color: '#c084fc',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'hyperspace-ramp',
        name: 'ORBIT LOOP',
        x: 344,
        y: 198,
        radius: 15,
        requireUpwardVy: true,
        points: 600,
        color: '#60a5fa',
        flashTimer: 0,
        cooldownTimer: 0,
      },
    ];
  }

  private createKickback(active = true): KickbackState {
    return {
      x: 32,
      y: 506,
      radius: 14,
      active,
      flashTimer: 0,
      cooldownTimer: 0,
      remainingFreeSaveSeconds: active ? 18 : 0,
    };
  }

  private loadHighScore(): number {
    if (!this.storage) return 0;
    try {
      const raw = this.storage.getItem(this.highScoreKey);
      if (!raw) return 0;
      const parsed = Number.parseInt(raw, 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  private saveHighScore(value: number): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(this.highScoreKey, String(Math.floor(value)));
    } catch {
      // Ignore storage errors cleanly
    }
  }

  private getCurrentMissionDef(): MissionDefinition {
    const fallback = SPACE_CADET_MISSIONS[0]!;
    return SPACE_CADET_MISSIONS[this.missionIndex % SPACE_CADET_MISSIONS.length] ?? fallback;
  }

  private getCurrentRankInfo(): RankInfo {
    const fallback = SPACE_CADET_RANKS[0]!;
    return SPACE_CADET_RANKS[this.rankIndex] ?? fallback;
  }

  public getMissionState(): MissionProgress {
    const def = this.getCurrentMissionDef();
    return {
      index: this.missionIndex,
      id: def.id,
      title: def.title,
      objectiveLabel: def.objective,
      progress: this.missionProgress,
      target: def.targetCount,
      bonusPoints: def.bonusPoints,
      completedIds: [...this.completedMissions],
      missionsCompletedTotal: this.completedMissionsTotal,
    };
  }

  public startNewGame(): void {
    this.score = 0;
    this.isNewHighScore = false;
    this.ballsRemaining = this.totalBalls;
    this.multiplier = 1;
    this.rankIndex = 0;
    this.missionIndex = 0;
    this.missionProgress = 0;
    this.completedMissions = [];
    this.completedMissionsTotal = 0;
    this.missionFlashTimer = 0;
    this.centerRingStep = 0;
    this.plungerCharge = 0;
    this.plungerHeld = false;
    this.ballLostTimer = 0;
    this.phaseBeforePause = null;
    this.accumulator = 0;
    this.particles = [];
    this.floatingTexts = [];
    this.flippers = this.createFlippers();
    this.bumpers = this.createBumpers();
    this.slingshots = this.createSlingshots();
    this.targets = this.createTargets();
    this.rollovers = this.createRollovers();
    this.ramps = this.createRamps();
    this.rampTravel = { active: false, progress: 0, duration: 0.7 };
    this.kickback = this.createKickback(true);
    this.ball = this.createShooterBall();
    this.phase = 'launching';
    this.statusBanner = 'AWAITING DEPLOYMENT';
    this.displayMessage = 'Awaiting\nDeployment';
    this.onSound?.({ type: 'start' });
  }

  public setFlipperPressed(side: FlipperSide, pressed: boolean): void {
    if (this.phase === 'paused' || this.phase === 'game-over' || this.phase === 'ready') {
      this.flippers[side].isPressed = false;
      return;
    }
    const flipper = this.flippers[side];
    if (pressed && !flipper.isPressed) {
      this.onSound?.({ type: 'flipper', side });
      this.rotateRollovers(side === 'left' ? -1 : 1);
    }
    flipper.isPressed = pressed;
  }

  public releaseAllControls(): void {
    this.flippers.left.isPressed = false;
    this.flippers.right.isPressed = false;
    this.plungerHeld = false;
  }

  public setPlungerHeld(held: boolean): void {
    if (this.phase === 'ready' && held) {
      this.startNewGame();
    }
    if (this.phase !== 'launching') {
      this.plungerHeld = false;
      return;
    }
    if (held) {
      this.plungerHeld = true;
      if (this.plungerCharge < 0.15) {
        this.plungerCharge = 0.25;
      }
    } else if (this.plungerHeld) {
      this.plungerHeld = false;
      this.firePlungerNow(Math.max(0.68, this.plungerCharge));
    }
  }

  public firePlungerNow(charge = 0.85): boolean {
    if (this.phase === 'ready') {
      this.startNewGame();
    }
    if (this.phase !== 'launching') {
      return false;
    }
    const clampedCharge = clamp(charge, 0.55, 1.0);
    this.ball.x = SHOOTER_SPAWN_X;
    this.ball.y = SHOOTER_REST_Y;
    this.ball.vx = -6 - clampedCharge * 12;
    this.ball.vy = -(880 + clampedCharge * 410);
    this.ball.onRamp = false;
    this.plungerCharge = 0;
    this.plungerHeld = false;
    this.phase = 'playing';
    this.statusBanner = `BALL ${this.totalBalls - this.ballsRemaining + 1} IN PLAY`;
    this.displayMessage = 'Hit Mission\nTargets To\nSelect Mission';
    this.onSound?.({ type: 'launch', charge: clampedCharge });
    this.spawnParticles(SHOOTER_SPAWN_X, SHOOTER_REST_Y + 8, '#fde047', 10);
    return true;
  }

  public pause(): void {
    if (this.phase === 'paused' || this.phase === 'ready' || this.phase === 'game-over') {
      return;
    }
    this.phaseBeforePause = this.phase;
    this.phase = 'paused';
    this.releaseAllControls();
    this.statusBanner = 'PAUSED';
    this.displayMessage = 'Game\nPaused';
  }

  public resume(): void {
    if (this.phase !== 'paused') {
      return;
    }
    this.phase = this.phaseBeforePause ?? 'playing';
    this.phaseBeforePause = null;
    if (this.phase === 'launching') {
      this.statusBanner = 'AWAITING DEPLOYMENT';
      this.displayMessage = 'Awaiting\nDeployment';
    } else if (this.phase === 'playing') {
      this.statusBanner = `BALL ${this.totalBalls - this.ballsRemaining + 1} IN PLAY`;
      this.displayMessage = `${this.getCurrentMissionDef().title}\n${this.missionProgress} / ${this.getCurrentMissionDef().targetCount}`;
    }
  }

  public togglePause(): void {
    if (this.phase === 'paused') {
      this.resume();
    } else {
      this.pause();
    }
  }

  public update(deltaSeconds: number): void {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
      return;
    }
    const clampedDt = clamp(deltaSeconds, 0, MAX_FRAME_DT);

    if (this.phase === 'paused') {
      return;
    }

    this.updateVisualEffects(clampedDt);

    if (this.phase === 'launching') {
      if (this.plungerHeld) {
        this.plungerCharge = clamp(this.plungerCharge + clampedDt * 1.15, 0, 1);
      } else {
        this.plungerCharge = Math.max(0, this.plungerCharge - clampedDt * 3);
      }
      this.ball.x = SHOOTER_SPAWN_X;
      this.ball.y = SHOOTER_REST_Y + this.plungerCharge * 8;
      this.ball.vx = 0;
      this.ball.vy = 0;
      this.accumulator += clampedDt;
      while (this.accumulator >= FIXED_DT) {
        this.accumulator -= FIXED_DT;
        this.advanceFlipperAngles(FIXED_DT);
      }
      return;
    }

    if (this.phase === 'ball-lost') {
      this.ballLostTimer -= clampedDt;
      if (this.ballLostTimer <= 0) {
        this.finishBallLossTransition();
      }
      return;
    }

    if (this.phase !== 'playing') {
      return;
    }

    this.accumulator += clampedDt;
    while (this.accumulator >= FIXED_DT) {
      this.accumulator -= FIXED_DT;
      this.stepFixed(FIXED_DT);
      if (this.phase !== 'playing') {
        break;
      }
    }
  }

  /** Direct fixed-step entrypoint for deterministic unit testing and physics verification. */
  public stepFixed(dt = FIXED_DT): void {
    if (this.phase !== 'playing') {
      return;
    }

    for (const bumper of this.bumpers) {
      if (bumper.cooldownTimer > 0) bumper.cooldownTimer = Math.max(0, bumper.cooldownTimer - dt);
    }
    for (const sling of this.slingshots) {
      if (sling.cooldownTimer > 0) sling.cooldownTimer = Math.max(0, sling.cooldownTimer - dt);
    }
    for (const target of this.targets) {
      if (target.cooldownTimer > 0) target.cooldownTimer = Math.max(0, target.cooldownTimer - dt);
    }
    for (const ramp of this.ramps) {
      if (ramp.cooldownTimer > 0) ramp.cooldownTimer = Math.max(0, ramp.cooldownTimer - dt);
    }
    if (this.kickback.cooldownTimer > 0) {
      this.kickback.cooldownTimer = Math.max(0, this.kickback.cooldownTimer - dt);
    }

    // Elevated Purple Spiral Ramp ride
    if (this.rampTravel.active) {
      this.rampTravel.progress = Math.min(1, this.rampTravel.progress + dt / this.rampTravel.duration);
      const pos = sampleSpline(PURPLE_RAMP_SPINE, this.rampTravel.progress);
      this.ball.x = pos.x;
      this.ball.y = pos.y;
      this.ball.vx = 0;
      this.ball.vy = 0;
      this.ball.onRamp = true;
      this.advanceFlipperAngles(dt);

      if (this.rampTravel.progress >= 1) {
        this.rampTravel.active = false;
        this.ball.onRamp = false;
        this.ball.vx = 18;
        this.ball.vy = 230;
      }
      return;
    }

    const speed = Math.hypot(this.ball.vx, this.ball.vy);
    const substeps = Math.max(2, Math.min(8, Math.ceil((speed * dt) / (this.ball.radius * 0.35))));
    const subDt = dt / substeps;

    for (let s = 0; s < substeps; s++) {
      this.advanceFlipperAngles(subDt);

      this.ball.vy += GRAVITY * subDt;
      this.ball.vx *= 1 - 0.035 * subDt;
      this.ball.vy *= 1 - 0.035 * subDt;

      const curSpeed = Math.hypot(this.ball.vx, this.ball.vy);
      if (curSpeed > MAX_BALL_SPEED) {
        const scale = MAX_BALL_SPEED / curSpeed;
        this.ball.vx *= scale;
        this.ball.vy *= scale;
      }

      this.ball.x += this.ball.vx * subDt;
      this.ball.y += this.ball.vy * subDt;

      this.collideWalls();
      this.collideBumpers();
      this.collideSlingshots();
      this.collideTargets();
      this.collideFlipper(this.flippers.left);
      this.collideFlipper(this.flippers.right);
      this.enforceOuterPlayfieldClamp();

      this.checkRolloverLanes();
      if (this.checkRampSensors()) {
        return;
      }
      this.checkKickbackShield();

      if (this.ball.y - this.ball.radius > DRAIN_Y && this.ball.x < SHOOTER_DIVIDER_X) {
        this.handleBallDrained();
        return;
      }
    }
  }

  private advanceFlipperAngles(dt: number): void {
    for (const side of ['left', 'right'] as const) {
      const f = this.flippers[side];
      f.prevAngle = f.angle;
      const target = f.isPressed ? f.activeAngle : f.restAngle;
      const diff = target - f.angle;
      const maxDelta = FLIPPER_SPEED_RAD * dt;
      if (Math.abs(diff) <= maxDelta) {
        f.angle = target;
      } else {
        f.angle += Math.sign(diff) * maxDelta;
      }
      f.angularVelocity = dt > 0 ? (f.angle - f.prevAngle) / dt : 0;
    }
  }

  private collideWalls(): void {
    for (const wall of this.walls) {
      this.collideSegment(wall.a, wall.b, 2, wall.restitution ?? 0.55, wall.oneWayNormal);
    }
  }

  private collideSegment(
    a: Vec2,
    b: Vec2,
    segRadius: number,
    restitution: number,
    oneWayNormal?: Vec2,
  ): boolean {
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const abLenSq = abx * abx + aby * aby;
    if (abLenSq <= 1e-8) return false;

    const apx = this.ball.x - a.x;
    const apy = this.ball.y - a.y;
    const t = clamp((apx * abx + apy * aby) / abLenSq, 0, 1);
    const closestX = a.x + abx * t;
    const closestY = a.y + aby * t;

    const dx = this.ball.x - closestX;
    const dy = this.ball.y - closestY;
    const dist = Math.hypot(dx, dy);
    const minDist = this.ball.radius + segRadius;

    if (dist >= minDist) return false;

    let nx: number;
    let ny: number;
    if (dist > 1e-6) {
      nx = dx / dist;
      ny = dy / dist;
    } else {
      const len = Math.sqrt(abLenSq);
      nx = -aby / len;
      ny = abx / len;
    }

    if (oneWayNormal) {
      const dotNorm = dot(nx, ny, oneWayNormal.x, oneWayNormal.y);
      const vnGate = dot(this.ball.vx, this.ball.vy, oneWayNormal.x, oneWayNormal.y);
      if (dotNorm < 0.2 || vnGate >= 0) {
        return false;
      }
    }

    const penetration = minDist - dist;
    this.ball.x += nx * penetration;
    this.ball.y += ny * penetration;

    const vn = dot(this.ball.vx, this.ball.vy, nx, ny);
    if (vn < 0) {
      this.ball.vx -= (1 + restitution) * vn * nx;
      this.ball.vy -= (1 + restitution) * vn * ny;
    }
    return true;
  }

  private collideBumpers(): void {
    for (let i = 0; i < this.bumpers.length; i++) {
      const bumper = this.bumpers[i];
      if (!bumper) continue;
      const dx = this.ball.x - bumper.x;
      const dy = this.ball.y - bumper.y;
      const dist = Math.hypot(dx, dy);
      const minDist = this.ball.radius + bumper.radius;

      if (dist < minDist) {
        const nx = dist > 1e-6 ? dx / dist : 0;
        const ny = dist > 1e-6 ? dy / dist : -1;

        this.ball.x = bumper.x + nx * (minDist + 0.5);
        this.ball.y = bumper.y + ny * (minDist + 0.5);

        const vn = dot(this.ball.vx, this.ball.vy, nx, ny);
        if (vn < 0) {
          this.ball.vx -= 1.85 * vn * nx;
          this.ball.vy -= 1.85 * vn * ny;
        }
        const outgoingNormalSpeed = dot(this.ball.vx, this.ball.vy, nx, ny);
        const minKickSpeed = 435;
        if (outgoingNormalSpeed < minKickSpeed) {
          this.ball.vx += nx * (minKickSpeed - outgoingNormalSpeed);
          this.ball.vy += ny * (minKickSpeed - outgoingNormalSpeed);
        }

        if (bumper.cooldownTimer <= 0) {
          bumper.cooldownTimer = 0.08;
          bumper.flashTimer = 0.24;
          this.centerRingStep = (this.centerRingStep + 1) % 14;
          const pts = this.addScore(bumper.points);
          this.spawnFloatingText(bumper.x, bumper.y - bumper.radius - 6, `+${pts}`, '#fde047');
          this.spawnParticles(bumper.x + nx * bumper.radius, bumper.y + ny * bumper.radius, '#fca5a5', 6);
          this.onSound?.({ type: 'bumper', pitchIndex: i });
          this.advanceMissionIfMatching('space-warp');
          this.advanceMissionIfMatching('black-hole');
        }
      }
    }
  }

  private collideSlingshots(): void {
    for (const sling of this.slingshots) {
      const [top, outerBottom, innerBottom] = sling.vertices;
      this.collideSegment(top, outerBottom, 2, 0.55);
      this.collideSegment(outerBottom, innerBottom, 2, 0.55);

      const hitActive = this.collideSegment(top, innerBottom, 3, 0.85);
      if (hitActive) {
        const edgeX = innerBottom.x - top.x;
        const edgeY = innerBottom.y - top.y;
        const len = Math.hypot(edgeX, edgeY) || 1;
        let nx = edgeY / len;
        let ny = -edgeX / len;
        if (sling.side === 'left' && nx < 0) {
          nx = -nx;
          ny = -ny;
        }
        if (sling.side === 'right' && nx > 0) {
          nx = -nx;
          ny = -ny;
        }
        if (dot(this.ball.vx, this.ball.vy, nx, ny) < sling.kickSpeed) {
          this.ball.vx = this.ball.vx * 0.4 + nx * sling.kickSpeed;
          this.ball.vy = this.ball.vy * 0.4 + ny * sling.kickSpeed;
        }
        if (sling.cooldownTimer <= 0) {
          sling.cooldownTimer = 0.12;
          sling.flashTimer = 0.2;
          const pts = this.addScore(sling.points);
          const midX = (top.x + innerBottom.x) / 2;
          const midY = (top.y + innerBottom.y) / 2;
          this.spawnFloatingText(midX, midY - 12, `+${pts}`, '#93c5fd');
          this.spawnParticles(midX, midY, '#60a5fa', 6);
          this.onSound?.({ type: 'slingshot' });
        }
      }
    }
  }

  private collideTargets(): void {
    for (const target of this.targets) {
      const hit = this.collideSegment(target.a, target.b, 3, 0.85);
      if (hit && target.cooldownTimer <= 0) {
        target.cooldownTimer = 0.16;
        target.flashTimer = 0.32;
        target.lit = true;
        this.centerRingStep = (this.centerRingStep + 1) % 14;

        this.ball.vx += target.normal.x * 95;

        const pts = this.addScore(target.points);
        const midX = (target.a.x + target.b.x) / 2;
        const midY = (target.a.y + target.b.y) / 2;
        const bankTargets = this.targets.filter((t) => t.bank === target.bank);
        const bankComplete = bankTargets.every((t) => t.lit);

        if (bankComplete) {
          const bonusBase = target.bank === 'left' ? 750 : 500;
          const bonusPts = this.addScore(bonusBase);
          this.bumpMultiplier();
          if (target.bank === 'left') {
            this.kickback.active = true;
            this.kickback.flashTimer = 0.35;
          }
          this.spawnFloatingText(PLAYFIELD_CENTER_X, midY - 8, `+${pts + bonusPts}`, '#fde047');
          this.spawnParticles(midX, midY, '#fde047', 10);
          for (const t of bankTargets) {
            t.lit = false;
            t.flashTimer = 0.4;
          }
          this.statusBanner = `BONUS AWARDED +${bonusPts}`;
          this.displayMessage = `Bonus\nAwarded\n+${bonusPts}`;
        } else {
          this.spawnFloatingText(midX + target.normal.x * 24, midY, `+${pts}`, target.color);
          this.spawnParticles(midX, midY, target.color, 5);
        }

        this.onSound?.({ type: 'target', bankCompleted: bankComplete });
        if (target.bank === 'right') {
          this.advanceMissionIfMatching('satellite-targets');
        }
        this.advanceMissionIfMatching('space-warp');
        this.advanceMissionIfMatching('black-hole');
      }
    }
  }

  private collideFlipper(flipper: FlipperState): void {
    const tipX = flipper.pivot.x + flipper.length * Math.cos(flipper.angle);
    const tipY = flipper.pivot.y + flipper.length * Math.sin(flipper.angle);

    const abx = tipX - flipper.pivot.x;
    const aby = tipY - flipper.pivot.y;
    const abLenSq = abx * abx + aby * aby;
    const apx = this.ball.x - flipper.pivot.x;
    const apy = this.ball.y - flipper.pivot.y;

    const t = clamp((apx * abx + apy * aby) / abLenSq, 0, 1);
    const closestX = flipper.pivot.x + abx * t;
    const closestY = flipper.pivot.y + aby * t;
    const segRadius = flipper.baseRadius + (flipper.tipRadius - flipper.baseRadius) * t;

    const dx = this.ball.x - closestX;
    const dy = this.ball.y - closestY;
    const dist = Math.hypot(dx, dy);
    const minDist = this.ball.radius + segRadius;

    if (dist >= minDist) return;

    let nx: number;
    let ny: number;
    if (dist > 1e-6) {
      nx = dx / dist;
      ny = dy / dist;
    } else {
      nx = 0;
      ny = -1;
    }

    const penetration = minDist - dist;
    this.ball.x += nx * penetration;
    this.ball.y += ny * penetration;

    const rx = closestX - flipper.pivot.x;
    const ry = closestY - flipper.pivot.y;
    const flipVx = -flipper.angularVelocity * ry;
    const flipVy = flipper.angularVelocity * rx;

    const relVx = this.ball.vx - flipVx;
    const relVy = this.ball.vy - flipVy;
    const relVn = dot(relVx, relVy, nx, ny);

    if (relVn < 0) {
      const isActivelySwingingUp =
        (flipper.side === 'left' && flipper.angularVelocity < -0.5) ||
        (flipper.side === 'right' && flipper.angularVelocity > 0.5);

      const restitution = isActivelySwingingUp ? 0.85 : 0.45;
      const newRelVx = relVx - (1 + restitution) * relVn * nx;
      const newRelVy = relVy - (1 + restitution) * relVn * ny;

      this.ball.vx = newRelVx + flipVx;
      this.ball.vy = newRelVy + flipVy;

      if (isActivelySwingingUp) {
        const power = 240 + 210 * t;
        this.ball.vx += nx * power * 0.45;
        this.ball.vy += ny * power;
      }
    }
  }

  private enforceOuterPlayfieldClamp(): void {
    if (this.ball.x - this.ball.radius < PLAYFIELD_LEFT) {
      this.ball.x = PLAYFIELD_LEFT + this.ball.radius;
      if (this.ball.vx < 0) this.ball.vx = -this.ball.vx * 0.55;
    }
    if (this.ball.x + this.ball.radius > PLAYFIELD_RIGHT) {
      this.ball.x = PLAYFIELD_RIGHT - this.ball.radius;
      if (this.ball.vx > 0) this.ball.vx = -this.ball.vx * 0.55;
    }
    if (this.ball.y - this.ball.radius < 16) {
      this.ball.y = 16 + this.ball.radius;
      if (this.ball.vy < 0) this.ball.vy = -this.ball.vy * 0.55;
    }
    if (this.ball.x >= SHOOTER_DIVIDER_X && this.ball.y + this.ball.radius > 650) {
      this.ball.y = 650 - this.ball.radius;
      if (this.ball.vy > 0) this.ball.vy = -this.ball.vy * 0.25;
    }
  }

  private checkRolloverLanes(): void {
    for (const lane of this.rollovers) {
      const dist = Math.hypot(this.ball.x - lane.x, this.ball.y - lane.y);
      const inside = dist < lane.radius + this.ball.radius * 0.5;
      if (inside && !lane.wasInside) {
        lane.wasInside = true;
        const wasAlreadyLit = lane.lit;
        lane.lit = true;
        lane.flashTimer = 0.25;
        this.centerRingStep = (this.centerRingStep + 1) % 14;
        const pts = this.addScore(100);
        const allLit = this.rollovers.every((l) => l.lit);
        if (allLit) {
          const bonusPts = this.addScore(500);
          this.bumpMultiplier();
          this.kickback.active = true;
          this.kickback.flashTimer = 0.35;
          this.spawnFloatingText(PLAYFIELD_CENTER_X, 138, `+${pts + bonusPts}`, '#fde047');
          this.spawnParticles(PLAYFIELD_CENTER_X, 108, '#fde047', 10);
          for (const l of this.rollovers) {
            l.lit = false;
            l.flashTimer = 0.35;
          }
          this.statusBanner = `BONUS MULTIPLIER ${this.multiplier}X`;
          this.displayMessage = `Bonus\nAwarded\n${this.multiplier}x`;
          if (this.getCurrentMissionDef().id === 're-entry') {
            this.advanceMissionIfMatching('re-entry', 3);
          }
        } else {
          this.spawnFloatingText(lane.x, lane.y - 16, `+${pts}`, '#93c5fd');
          if (!wasAlreadyLit && this.getCurrentMissionDef().id === 're-entry') {
            this.advanceMissionIfMatching('re-entry', 1);
          }
        }
        this.onSound?.({ type: 'lane', setCompleted: allLit });
      } else if (!inside) {
        lane.wasInside = false;
      }
    }
  }

  private checkRampSensors(): boolean {
    for (const ramp of this.ramps) {
      if (ramp.cooldownTimer > 0) continue;
      const dist = Math.hypot(this.ball.x - ramp.x, this.ball.y - ramp.y);
      if (dist > ramp.radius + this.ball.radius * 0.6) continue;
      if (ramp.requireUpwardVy && this.ball.vy > -130) continue;

      ramp.cooldownTimer = 1.2;
      ramp.flashTimer = 0.55;
      this.centerRingStep = (this.centerRingStep + 2) % 14;
      const pts = this.addScore(ramp.points);
      this.spawnFloatingText(ramp.x, ramp.y - 14, `+${pts}`, '#fde047');
      this.spawnParticles(ramp.x, ramp.y, ramp.color, 10);
      this.onSound?.({ type: 'ramp', rampId: ramp.id });

      if (ramp.id === 'launch-ramp') {
        this.rampTravel = { active: true, progress: 0, duration: 0.68 };
        this.ball.vx = 0;
        this.ball.vy = 0;
        this.ball.onRamp = true;
        this.statusBanner = 'RAMP BONUS';
        this.displayMessage = `Ramp Shot\n+${pts}`;
        this.advanceMissionIfMatching('launch-ramp');
        return true;
      }

      if (ramp.id === 'hyperspace-ramp') {
        this.ball.vy = Math.min(this.ball.vy, -650);
        this.statusBanner = 'HYPERSPACE ORBIT';
        this.displayMessage = `Orbit Shot\n+${pts}`;
        this.advanceMissionIfMatching('hyperspace');
      }
    }
    return false;
  }

  private checkKickbackShield(): void {
    if (!this.kickback.active || this.kickback.cooldownTimer > 0) return;
    const dist = Math.hypot(this.ball.x - this.kickback.x, this.ball.y - this.kickback.y);
    if (dist < this.kickback.radius + this.ball.radius * 0.5 && this.ball.vy > 0) {
      this.kickback.active = false;
      this.kickback.cooldownTimer = 1.4;
      this.kickback.flashTimer = 0.5;
      this.ball.vx = 145;
      this.ball.vy = -780;
      const pts = this.addScore(250);
      this.spawnFloatingText(this.kickback.x + 36, this.kickback.y - 16, `+${pts}`, '#4ade80');
      this.spawnParticles(this.kickback.x, this.kickback.y, '#4ade80', 10);
      this.statusBanner = 'RE-ENTRY SHIELD';
      this.displayMessage = 'Ball\nSaved!';
      this.onSound?.({ type: 'kickback' });
    }
  }

  private advanceMissionIfMatching(missionId: MissionId, increment = 1): void {
    const def = this.getCurrentMissionDef();
    if (def.id !== missionId) {
      return;
    }
    this.missionProgress = Math.min(def.targetCount, this.missionProgress + increment);
    if (this.missionProgress < def.targetCount) {
      this.displayMessage = `${def.title}\n${this.missionProgress} / ${def.targetCount}`;
      return;
    }

    const bonusAwarded = this.addScore(def.bonusPoints);
    this.completedMissionsTotal += 1;
    if (!this.completedMissions.includes(def.id)) {
      this.completedMissions.push(def.id);
    }
    this.bumpMultiplier();
    this.kickback.active = true;
    this.missionFlashTimer = 0.9;
    this.spawnFloatingText(PLAYFIELD_CENTER_X, 344, `+${bonusAwarded}`, '#fde047');
    this.spawnParticles(PLAYFIELD_CENTER_X, 398, '#fde047', 14);
    this.onSound?.({ type: 'mission-complete' });

    if (this.completedMissions.length >= SPACE_CADET_MISSIONS.length) {
      const megaBonus = this.addScore(30000);
      this.completedMissions = [];
      this.statusBanner = `MISSION COMPLETE +${megaBonus}`;
      this.displayMessage = `Mission\nComplete\n+${megaBonus}`;
    } else {
      this.statusBanner = `MISSION ACCEPTED +${bonusAwarded}`;
      this.displayMessage = `Mission\nAccepted\n${bonusAwarded}`;
    }

    this.missionIndex = (this.missionIndex + 1) % SPACE_CADET_MISSIONS.length;
    this.missionProgress = 0;
  }

  private rotateRollovers(direction: -1 | 1): void {
    if (this.rollovers.length < 2) return;
    const states = this.rollovers.map((l) => l.lit);
    if (direction > 0) {
      const last = states[states.length - 1] ?? false;
      for (let i = states.length - 1; i > 0; i--) {
        const targetLane = this.rollovers[i];
        if (targetLane) targetLane.lit = states[i - 1] ?? false;
      }
      const firstLane = this.rollovers[0];
      if (firstLane) firstLane.lit = last;
    } else {
      const first = states[0] ?? false;
      for (let i = 0; i < states.length - 1; i++) {
        const targetLane = this.rollovers[i];
        if (targetLane) targetLane.lit = states[i + 1] ?? false;
      }
      const lastLane = this.rollovers[this.rollovers.length - 1];
      if (lastLane) lastLane.lit = first;
    }
  }

  private addScore(basePoints: number): number {
    const awarded = basePoints * this.multiplier;
    this.score += awarded;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.isNewHighScore = true;
      this.saveHighScore(this.highScore);
    }
    this.checkRankPromotion();
    return awarded;
  }

  private checkRankPromotion(): void {
    let nextIdx = this.rankIndex;
    for (let i = SPACE_CADET_RANKS.length - 1; i > this.rankIndex; i--) {
      const candidate = SPACE_CADET_RANKS[i];
      if (candidate && this.score >= candidate.minScore) {
        nextIdx = i;
        break;
      }
    }
    if (nextIdx > this.rankIndex) {
      this.rankIndex = nextIdx;
      const rank = this.getCurrentRankInfo();
      this.missionFlashTimer = Math.max(this.missionFlashTimer, 0.75);
      this.spawnFloatingText(PLAYFIELD_CENTER_X, 380, rank.title.toUpperCase(), '#38bdf8');
      this.statusBanner = `PROMOTED: ${rank.title.toUpperCase()}`;
      this.displayMessage = `Rank Up!\n${rank.title}`;
      this.onSound?.({ type: 'rank-up', rankTitle: rank.title });
    }
  }

  private bumpMultiplier(): void {
    if (this.multiplier < MAX_MULTIPLIER) {
      this.multiplier += 1;
    }
  }

  private handleBallDrained(): void {
    this.releaseAllControls();
    this.ballsRemaining = Math.max(0, this.ballsRemaining - 1);
    this.ballLostTimer = BALL_LOST_DELAY;
    this.phase = 'ball-lost';
    this.spawnFloatingText(PLAYFIELD_CENTER_X, 600, 'BALL LOST', '#f87171');
    this.statusBanner =
      this.ballsRemaining > 0
        ? `BALL LOST — ${this.ballsRemaining} LEFT`
        : 'GAME OVER';
    this.displayMessage = this.ballsRemaining > 0 ? 'Ball Lost\nStand By' : 'Game\nOver';
    this.onSound?.({ type: 'drain' });
  }

  private finishBallLossTransition(): void {
    if (this.ballsRemaining > 0) {
      this.multiplier = 1;
      this.plungerCharge = 0;
      this.kickback = this.createKickback(true);
      this.ball = this.createShooterBall();
      this.phase = 'launching';
      this.statusBanner = 'AWAITING DEPLOYMENT';
      this.displayMessage = 'Awaiting\nDeployment';
    } else {
      this.phase = 'game-over';
      this.statusBanner = this.isNewHighScore ? 'GAME OVER — NEW HIGH SCORE!' : 'GAME OVER';
      this.displayMessage = 'Game\nOver';
      this.onSound?.({ type: 'game-over' });
    }
  }

  private spawnParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + ((i % 3) - 1) * 0.2;
      const speed = 75 + (i % 4) * 35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + (i % 2),
        color,
        life: 0.35,
        maxLife: 0.35,
      });
    }
    if (this.particles.length > 90) {
      this.particles.splice(0, this.particles.length - 90);
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      x: clamp(x, 68, SHOOTER_DIVIDER_X - 48),
      y,
      vy: -42,
      text,
      color,
      life: 0.85,
      maxLife: 0.85,
    });
    if (this.floatingTexts.length > 20) {
      this.floatingTexts.splice(0, this.floatingTexts.length - 20);
    }
  }

  private updateVisualEffects(dt: number): void {
    for (const b of this.bumpers) {
      if (b.flashTimer > 0) b.flashTimer = Math.max(0, b.flashTimer - dt);
    }
    for (const s of this.slingshots) {
      if (s.flashTimer > 0) s.flashTimer = Math.max(0, s.flashTimer - dt);
    }
    for (const t of this.targets) {
      if (t.flashTimer > 0) t.flashTimer = Math.max(0, t.flashTimer - dt);
    }
    for (const l of this.rollovers) {
      if (l.flashTimer > 0) l.flashTimer = Math.max(0, l.flashTimer - dt);
    }
    for (const r of this.ramps) {
      if (r.flashTimer > 0) r.flashTimer = Math.max(0, r.flashTimer - dt);
    }
    if (this.kickback.flashTimer > 0) {
      this.kickback.flashTimer = Math.max(0, this.kickback.flashTimer - dt);
    }
    if (this.missionFlashTimer > 0) {
      this.missionFlashTimer = Math.max(0, this.missionFlashTimer - dt);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (!p) continue;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      if (!f) continue;
      f.life -= dt;
      if (f.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      f.y += f.vy * dt;
    }
  }

  public getHudSnapshot(): PinballHudSnapshot {
    const def = this.getCurrentMissionDef();
    const rank = this.getCurrentRankInfo();
    const currentBallNumber =
      this.ballsRemaining > 0 ? Math.min(this.totalBalls, this.totalBalls - this.ballsRemaining + 1) : this.totalBalls;
    return {
      phase: this.phase,
      score: this.score,
      highScore: this.highScore,
      ballsRemaining: this.ballsRemaining,
      totalBalls: this.totalBalls,
      currentBallNumber,
      multiplier: this.multiplier,
      plungerCharge: this.plungerCharge,
      leftFlipperPressed: this.flippers.left.isPressed,
      rightFlipperPressed: this.flippers.right.isPressed,
      statusBanner: this.statusBanner,
      displayMessage: this.displayMessage,
      isNewHighScore: this.isNewHighScore,
      rankTitle: rank.title,
      rankIndex: this.rankIndex,
      missionId: def.id,
      missionTitle: def.title,
      missionObjective: def.objective,
      missionProgress: this.missionProgress,
      missionTarget: def.targetCount,
      completedMissions: [...this.completedMissions],
      reEntryShieldActive: this.kickback.active,
      missionFlashTimer: this.missionFlashTimer,
    };
  }
}
