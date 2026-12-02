import type {
  BallState,
  BlackHoleState,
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
  shortLabel: string;
  title: string;
  objective: string;
  targetCount: number;
  bonusPoints: number;
}

export const SPACE_CADET_MISSIONS: readonly MissionDefinition[] = [
  {
    id: 'launch-ramp',
    shortLabel: 'LCH',
    title: 'Launch Training',
    objective: 'Shoot Launch Ramp 2x',
    targetCount: 2,
    bonusPoints: 5000,
  },
  {
    id: 're-entry',
    shortLabel: 'RE',
    title: 'Re-Entry Burn',
    objective: 'Light A-B-C Top Lanes',
    targetCount: 3,
    bonusPoints: 7500,
  },
  {
    id: 'satellite-targets',
    shortLabel: 'SAT',
    title: 'Satellite Attack',
    objective: 'Strike Right Targets 3x',
    targetCount: 3,
    bonusPoints: 10000,
  },
  {
    id: 'space-warp',
    shortLabel: 'WRP',
    title: 'Space Warp',
    objective: 'Hit 8 Bumpers or Targets',
    targetCount: 8,
    bonusPoints: 12500,
  },
  {
    id: 'hyperspace',
    shortLabel: 'HYP',
    title: 'Hyperspace Jump',
    objective: 'Shoot Hyperspace Ramp 2x',
    targetCount: 2,
    bonusPoints: 15000,
  },
  {
    id: 'black-hole',
    shortLabel: 'BLK',
    title: 'Black Hole Core',
    objective: 'Enter Black Hole Vortex 2x',
    targetCount: 2,
    bonusPoints: 25000,
  },
] as const;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function dot(ax: number, ay: number, bx: number, by: number): number {
  return ax * bx + ay * by;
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
  restitution = 0.52,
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
  // Smooth outer top arch from (16, 156) up over y=16 down to (404, 156)
  const archSegments = buildArcSegments(210, 156, 194, 140, Math.PI, Math.PI * 2, 28, 0.55);

  return [
    ...archSegments,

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

    // One-Way Re-Entry Gate at Top of Shooter Lane (ball enters playfield left, cannot return right)
    {
      a: { x: SHOOTER_DIVIDER_X, y: 76.8 },
      b: { x: SHOOTER_DIVIDER_X, y: 156 },
      restitution: 0.6,
      oneWayNormal: { x: -1, y: 0 },
    },

    // Top A - B - C Rollover Channels & Upper-Left Drop Guide (zero V-pockets)
    { a: { x: 106, y: 92 }, b: { x: 106, y: 126 }, restitution: 0.62 },
    { a: { x: 164, y: 82 }, b: { x: 164, y: 124 }, restitution: 0.62 },
    { a: { x: 222, y: 82 }, b: { x: 222, y: 124 }, restitution: 0.62 },
    { a: { x: 280, y: 92 }, b: { x: 280, y: 126 }, restitution: 0.62 },
    { a: { x: 72, y: 57.6 }, b: { x: 106, y: 92 }, restitution: 0.65 },

    // Launch Ramp Inner Divider Rail (x=76 leaves 56px wide Launch Ramp chute & >= 32px clearance)
    { a: { x: 76, y: 146 }, b: { x: 76, y: 204 }, restitution: 0.55 },

    // Hyperspace Ramp Inner Divider Rail (x=310 leaves 56px wide Hyperspace chute & >= 32px clearance)
    { a: { x: 310, y: 146 }, b: { x: 310, y: 204 }, restitution: 0.55 },

    // Left Outlane / Inlane Divider & Feed Rail -> Left Flipper (28px left outlane, 28px vertical inlane)
    { a: { x: 48, y: 414 }, b: { x: 48, y: 514 }, restitution: 0.48 },
    { a: { x: 48, y: 514 }, b: { x: 112, y: 578 }, restitution: 0.36 },

    // Right Outlane / Inlane Divider & Feed Rail -> Right Flipper (28px right outlane, 28px vertical inlane)
    { a: { x: 338, y: 414 }, b: { x: 338, y: 514 }, restitution: 0.48 },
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
  public blackHole: BlackHoleState;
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
  public statusBanner = 'PRESS LAUNCH OR SPACE TO PLAY';
  public isNewHighScore = false;

  public rankIndex = 0;
  public missionIndex = 0;
  public missionProgress = 0;
  public completedMissions: MissionId[] = [];
  public completedMissionsTotal = 0;
  public missionFlashTimer = 0;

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
    this.blackHole = this.createBlackHole();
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
    return [
      {
        id: 'bumper-tl',
        x: 144,
        y: 192,
        radius: 20,
        points: 100,
        label: '100',
        color: '#2563eb',
        glowColor: '#60a5fa',
        rimColor: '#e2e8f0',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'bumper-tr',
        x: 242,
        y: 192,
        radius: 20,
        points: 100,
        label: '100',
        color: '#dc2626',
        glowColor: '#f87171',
        rimColor: '#fde047',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'bumper-center',
        x: PLAYFIELD_CENTER_X,
        y: 248,
        radius: 22,
        points: 150,
        label: '150',
        color: '#d97706',
        glowColor: '#fde047',
        rimColor: '#f8fafc',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'bumper-low',
        x: PLAYFIELD_CENTER_X,
        y: 324,
        radius: 19,
        points: 120,
        label: '120',
        color: '#16a34a',
        glowColor: '#4ade80',
        rimColor: '#e2e8f0',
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
          { x: 80, y: 414 },
          { x: 80, y: 480 },
          { x: 114, y: 514 },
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
          { x: 306, y: 414 },
          { x: 306, y: 480 },
          { x: 272, y: 514 },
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
      // Left Shield / Booster Bank (3 targets)
      {
        id: 'target-l0',
        bank: 'left',
        a: { x: 22, y: 240 },
        b: { x: 22, y: 268 },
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
        a: { x: 22, y: 280 },
        b: { x: 22, y: 308 },
        normal: { x: 1, y: 0 },
        points: 150,
        color: '#eab308',
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-l2',
        bank: 'left',
        a: { x: 22, y: 320 },
        b: { x: 22, y: 348 },
        normal: { x: 1, y: 0 },
        points: 150,
        color: '#22c55e',
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      // Right Satellite Attack Bank (3 targets)
      {
        id: 'target-r0',
        bank: 'right',
        a: { x: 364, y: 232 },
        b: { x: 364, y: 260 },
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
        a: { x: 364, y: 272 },
        b: { x: 364, y: 300 },
        normal: { x: -1, y: 0 },
        points: 200,
        color: '#eab308',
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-r2',
        bank: 'right',
        a: { x: 364, y: 312 },
        b: { x: 364, y: 340 },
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
      { id: 'lane-a', label: 'A', x: 135, y: 104, radius: 13, lit: false, wasInside: false, flashTimer: 0 },
      { id: 'lane-b', label: 'B', x: PLAYFIELD_CENTER_X, y: 98, radius: 13, lit: false, wasInside: false, flashTimer: 0 },
      { id: 'lane-c', label: 'C', x: 251, y: 104, radius: 13, lit: false, wasInside: false, flashTimer: 0 },
    ];
  }

  private createRamps(): RampSensorState[] {
    return [
      {
        id: 'launch-ramp',
        name: 'LAUNCH RAMP',
        x: 46,
        y: 176,
        radius: 15,
        requireUpwardVy: true,
        points: 450,
        color: '#facc15',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'hyperspace-ramp',
        name: 'HYPERSPACE',
        x: 340,
        y: 176,
        radius: 15,
        requireUpwardVy: true,
        points: 600,
        color: '#38bdf8',
        flashTimer: 0,
        cooldownTimer: 0,
      },
    ];
  }

  private createBlackHole(): BlackHoleState {
    return {
      x: 118,
      y: 302,
      radius: 14,
      captureTimer: 0,
      cooldownTimer: 0,
      flashTimer: 0,
      points: 350,
    };
  }

  private createKickback(active = true): KickbackState {
    return {
      x: 32,
      y: 502,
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
    this.blackHole = this.createBlackHole();
    this.kickback = this.createKickback(true);
    this.ball = this.createShooterBall();
    this.phase = 'launching';
    this.statusBanner = `CADET • MISSION 1: ${this.getCurrentMissionDef().title.toUpperCase()}`;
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
    this.plungerCharge = 0;
    this.plungerHeld = false;
    this.phase = 'playing';
    const currentBallNum = this.totalBalls - this.ballsRemaining + 1;
    this.statusBanner = `BALL ${currentBallNum} • ${this.getCurrentMissionDef().title.toUpperCase()}`;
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
  }

  public resume(): void {
    if (this.phase !== 'paused') {
      return;
    }
    this.phase = this.phaseBeforePause ?? 'playing';
    this.phaseBeforePause = null;
    if (this.phase === 'launching') {
      this.statusBanner = 'LAUNCH BALL!';
    } else if (this.phase === 'playing') {
      const currentBallNum = this.totalBalls - this.ballsRemaining + 1;
      this.statusBanner = `BALL ${currentBallNum} • ${this.getCurrentMissionDef().title.toUpperCase()}`;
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

    // Feature cooldowns & timers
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
    if (this.blackHole.cooldownTimer > 0) {
      this.blackHole.cooldownTimer = Math.max(0, this.blackHole.cooldownTimer - dt);
    }
    if (this.kickback.cooldownTimer > 0) {
      this.kickback.cooldownTimer = Math.max(0, this.kickback.cooldownTimer - dt);
    }
    if (this.kickback.active && this.kickback.remainingFreeSaveSeconds > 0) {
      this.kickback.remainingFreeSaveSeconds = Math.max(0, this.kickback.remainingFreeSaveSeconds - dt);
    }

    // Handle active Black Hole vortex capture/swirl before normal ball integration
    if (this.blackHole.captureTimer > 0) {
      this.blackHole.captureTimer = Math.max(0, this.blackHole.captureTimer - dt);
      const swirlPhase = (0.34 - this.blackHole.captureTimer) * 26;
      this.ball.x = this.blackHole.x + Math.cos(swirlPhase) * 3.5;
      this.ball.y = this.blackHole.y + Math.sin(swirlPhase) * 3.5;
      this.ball.vx = 0;
      this.ball.vy = 0;
      this.advanceFlipperAngles(dt);

      if (this.blackHole.captureTimer <= 0) {
        this.ball.x = this.blackHole.x + 14;
        this.ball.y = this.blackHole.y + 10;
        this.ball.vx = 320;
        this.ball.vy = 210;
        this.blackHole.cooldownTimer = 2.6;
        this.blackHole.flashTimer = 0.4;
        this.spawnParticles(this.blackHole.x, this.blackHole.y, '#c084fc', 14);
        this.onSound?.({ type: 'black-hole', phase: 'eject' });
      }
      return;
    }

    const speed = Math.hypot(this.ball.vx, this.ball.vy);
    const substeps = Math.max(2, Math.min(8, Math.ceil((speed * dt) / (this.ball.radius * 0.35))));
    const subDt = dt / substeps;

    for (let s = 0; s < substeps; s++) {
      this.advanceFlipperAngles(subDt);

      // Gravity + subtle table rolling drag
      this.ball.vy += GRAVITY * subDt;
      this.ball.vx *= 1 - 0.035 * subDt;
      this.ball.vy *= 1 - 0.035 * subDt;

      // Clamp speed before integrating position
      const curSpeed = Math.hypot(this.ball.vx, this.ball.vy);
      if (curSpeed > MAX_BALL_SPEED) {
        const scale = MAX_BALL_SPEED / curSpeed;
        this.ball.vx *= scale;
        this.ball.vy *= scale;
      }

      this.ball.x += this.ball.vx * subDt;
      this.ball.y += this.ball.vy * subDt;

      // Resolve collisions
      this.collideWalls();
      this.collideBumpers();
      this.collideSlingshots();
      this.collideTargets();
      this.collideFlipper(this.flippers.left);
      this.collideFlipper(this.flippers.right);
      this.enforceOuterPlayfieldClamp();

      // Interactive playfield sensors
      this.checkRolloverLanes();
      this.checkRampSensors();
      this.checkKickbackShield();
      if (this.checkBlackHoleEntry()) {
        return;
      }

      // Check ball drain (only when inside playfield center gap, never inside shooter lane)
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
          const pts = this.addScore(bumper.points);
          this.spawnFloatingText(bumper.x, bumper.y - bumper.radius - 6, `+${pts}`, bumper.glowColor);
          this.spawnParticles(bumper.x + nx * bumper.radius, bumper.y + ny * bumper.radius, bumper.glowColor, 8);
          this.onSound?.({ type: 'bumper', pitchIndex: i });
          this.advanceMissionIfMatching('space-warp');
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
          this.spawnFloatingText(midX, midY - 12, `+${pts}`, '#fb923c');
          this.spawnParticles(midX, midY, '#fb923c', 7);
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
          this.spawnFloatingText(
            PLAYFIELD_CENTER_X,
            midY - 10,
            `${target.bank === 'left' ? 'FUEL' : 'SATELLITE'} BANK +${pts + bonusPts}!`,
            '#fde047',
          );
          this.spawnParticles(midX, midY, '#fde047', 12);
          for (const t of bankTargets) {
            t.lit = false;
            t.flashTimer = 0.4;
          }
          this.statusBanner = `${target.bank === 'left' ? 'RE-ENTRY SHIELD ON • ' : ''}${this.multiplier}X BONUS`;
        } else {
          this.spawnFloatingText(midX + target.normal.x * 26, midY, `+${pts}`, target.color);
          this.spawnParticles(midX, midY, target.color, 6);
        }

        this.onSound?.({ type: 'target', bankCompleted: bankComplete });
        if (target.bank === 'right') {
          this.advanceMissionIfMatching('satellite-targets');
        }
        this.advanceMissionIfMatching('space-warp');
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
        const pts = this.addScore(100);
        const allLit = this.rollovers.every((l) => l.lit);
        if (allLit) {
          const bonusPts = this.addScore(500);
          this.bumpMultiplier();
          this.kickback.active = true;
          this.kickback.flashTimer = 0.35;
          this.spawnFloatingText(
            PLAYFIELD_CENTER_X,
            142,
            `RE-ENTRY +${pts + bonusPts}!`,
            '#fde047',
          );
          this.spawnParticles(PLAYFIELD_CENTER_X, 110, '#fde047', 12);
          for (const l of this.rollovers) {
            l.lit = false;
            l.flashTimer = 0.35;
          }
          this.statusBanner = `A-B-C COMPLETE • ${this.multiplier}X BONUS`;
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

  private checkRampSensors(): void {
    for (const ramp of this.ramps) {
      if (ramp.cooldownTimer > 0) continue;
      const dist = Math.hypot(this.ball.x - ramp.x, this.ball.y - ramp.y);
      if (dist > ramp.radius + this.ball.radius * 0.6) continue;
      if (ramp.requireUpwardVy && this.ball.vy > -120) continue;

      ramp.cooldownTimer = 1.1;
      ramp.flashTimer = 0.45;
      // Assist crisp ramp climb up toward upper orbit without altering free physics
      this.ball.vy = Math.min(this.ball.vy, -640);
      const pts = this.addScore(ramp.points);
      this.spawnFloatingText(ramp.x + (ramp.id === 'launch-ramp' ? 30 : -30), ramp.y - 14, `${ramp.name} +${pts}`, ramp.color);
      this.spawnParticles(ramp.x, ramp.y, ramp.color, 11);
      this.statusBanner = `${ramp.name} SHOT! +${pts}`;
      this.onSound?.({ type: 'ramp', rampId: ramp.id });

      if (ramp.id === 'launch-ramp') {
        this.advanceMissionIfMatching('launch-ramp');
      } else if (ramp.id === 'hyperspace-ramp') {
        this.advanceMissionIfMatching('hyperspace');
      }
    }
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
      this.spawnFloatingText(this.kickback.x + 42, this.kickback.y - 16, `RE-ENTRY SAVE +${pts}`, '#4ade80');
      this.spawnParticles(this.kickback.x, this.kickback.y, '#4ade80', 12);
      this.statusBanner = 'RE-ENTRY SHIELD SAVED BALL!';
      this.onSound?.({ type: 'kickback' });
    }
  }

  private checkBlackHoleEntry(): boolean {
    if (this.blackHole.cooldownTimer > 0 || this.blackHole.captureTimer > 0) return false;
    const dist = Math.hypot(this.ball.x - this.blackHole.x, this.ball.y - this.blackHole.y);
    if (dist >= this.blackHole.radius + 2) return false;

    this.blackHole.captureTimer = 0.34;
    this.blackHole.flashTimer = 0.45;
    this.ball.x = this.blackHole.x;
    this.ball.y = this.blackHole.y;
    this.ball.vx = 0;
    this.ball.vy = 0;

    const pts = this.addScore(this.blackHole.points);
    this.spawnFloatingText(this.blackHole.x + 36, this.blackHole.y - 18, `BLACK HOLE +${pts}`, '#c084fc');
    this.spawnParticles(this.blackHole.x, this.blackHole.y, '#c084fc', 12);
    this.statusBanner = `BLACK HOLE VORTEX! +${pts}`;
    this.onSound?.({ type: 'black-hole', phase: 'capture' });
    this.advanceMissionIfMatching('black-hole');
    return true;
  }

  private advanceMissionIfMatching(missionId: MissionId, increment = 1): void {
    const def = this.getCurrentMissionDef();
    if (def.id !== missionId) {
      return;
    }
    this.missionProgress = Math.min(def.targetCount, this.missionProgress + increment);
    if (this.missionProgress < def.targetCount) {
      return;
    }

    // Complete current mission!
    const bonusAwarded = this.addScore(def.bonusPoints);
    this.completedMissionsTotal += 1;
    if (!this.completedMissions.includes(def.id)) {
      this.completedMissions.push(def.id);
    }
    this.bumpMultiplier();
    this.kickback.active = true;
    this.missionFlashTimer = 0.9;
    this.spawnFloatingText(
      PLAYFIELD_CENTER_X,
      368,
      `MISSION COMPLETE +${bonusAwarded}!`,
      '#fde047',
    );
    this.spawnParticles(PLAYFIELD_CENTER_X, 380, '#fde047', 16);
    this.onSound?.({ type: 'mission-complete' });

    // Check full 6-mission Space Cadet Sector Clear
    if (this.completedMissions.length >= SPACE_CADET_MISSIONS.length) {
      this.addScore(30000);
      this.completedMissions = [];
      this.statusBanner = 'ALL MISSIONS COMPLETE • GALAXY BONUS!';
    } else {
      const nextIndex = (this.missionIndex + 1) % SPACE_CADET_MISSIONS.length;
      const nextMission = SPACE_CADET_MISSIONS[nextIndex];
      this.statusBanner = nextMission
        ? `${def.title.toUpperCase()} DONE • NEXT: ${nextMission.title.toUpperCase()}`
        : `${def.title.toUpperCase()} COMPLETE!`;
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
      this.spawnFloatingText(PLAYFIELD_CENTER_X, 412, `PROMOTED: ${rank.title.toUpperCase()}!`, '#38bdf8');
      this.statusBanner = `PROMOTED TO ${rank.title.toUpperCase()}!`;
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
        : 'FINAL BALL LOST';
    this.onSound?.({ type: 'drain' });
  }

  private finishBallLossTransition(): void {
    if (this.ballsRemaining > 0) {
      this.multiplier = 1;
      this.plungerCharge = 0;
      this.kickback = this.createKickback(true);
      this.ball = this.createShooterBall();
      this.phase = 'launching';
      const nextBallNum = this.totalBalls - this.ballsRemaining + 1;
      this.statusBanner = `BALL ${nextBallNum} • ${this.getCurrentMissionDef().title.toUpperCase()}`;
    } else {
      this.phase = 'game-over';
      this.statusBanner = this.isNewHighScore ? 'GAME OVER — NEW HIGH SCORE!' : 'GAME OVER';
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
    if (this.blackHole.flashTimer > 0) {
      this.blackHole.flashTimer = Math.max(0, this.blackHole.flashTimer - dt);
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
    return {
      phase: this.phase,
      score: this.score,
      highScore: this.highScore,
      ballsRemaining: this.ballsRemaining,
      totalBalls: this.totalBalls,
      multiplier: this.multiplier,
      plungerCharge: this.plungerCharge,
      leftFlipperPressed: this.flippers.left.isPressed,
      rightFlipperPressed: this.flippers.right.isPressed,
      statusBanner: this.statusBanner,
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
