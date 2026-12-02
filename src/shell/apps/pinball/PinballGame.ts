import type {
  BallState,
  BumperState,
  FlipperSide,
  FlipperState,
  FloatingText,
  GamePhase,
  Particle,
  PinballGameOptions,
  PinballHudSnapshot,
  PinballSoundEvent,
  PinballStorageAdapter,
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
export const MAX_FRAME_DT = 0.05;
export const GRAVITY = 520;
export const MAX_BALL_SPEED = 1480;
export const FLIPPER_SPEED_RAD = 20; // rad/s fast crisp snap
export const DRAIN_Y = 664;
export const DEFAULT_HIGH_SCORE_KEY = 'xp_pinball_highscore_v1';
export const DEFAULT_TOTAL_BALLS = 3;
export const MAX_MULTIPLIER = 5;

const SHOOTER_SPAWN_X = 387;
const SHOOTER_REST_Y = 634;
const BALL_LOST_DELAY = 1.05;

function createSafeBrowserStorage(): PinballStorageAdapter | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const ls = window.localStorage;
    const probeKey = '__xp_pinball_probe__';
    ls.setItem(probeKey, '1');
    ls.removeItem(probeKey);
    return {
      getItem: (key) => {
        try {
          return ls.getItem(key);
        } catch {
          return null;
        }
      },
      setItem: (key, value) => {
        try {
          ls.setItem(key, value);
        } catch {
          // Ignore quota/privacy mode failures
        }
      },
    };
  } catch {
    return null;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function dot(ax: number, ay: number, bx: number, by: number): number {
  return ax * bx + ay * by;
}

function buildStaticWalls(): WallSegment[] {
  const walls: WallSegment[] = [];

  // Semi-elliptical upper arch seamlessly connecting outer walls
  const archCx = 210;
  const archCy = 156;
  const archRx = 194; // 210 - 194 = 16, 210 + 194 = 404
  const archRy = 140; // 156 - 140 = 16
  const steps = 28;
  for (let i = 0; i < steps; i++) {
    const a0 = -(i / steps) * Math.PI;
    const a1 = -((i + 1) / steps) * Math.PI;
    walls.push({
      a: {
        x: archCx + archRx * Math.cos(a0),
        y: archCy + archRy * Math.sin(a0),
      },
      b: {
        x: archCx + archRx * Math.cos(a1),
        y: archCy + archRy * Math.sin(a1),
      },
      restitution: 0.55,
    });
  }

  // Outer left wall and outer right shooter wall
  walls.push({ a: { x: PLAYFIELD_LEFT, y: 156 }, b: { x: PLAYFIELD_LEFT, y: 488 }, restitution: 0.65 });
  walls.push({ a: { x: PLAYFIELD_RIGHT, y: 156 }, b: { x: PLAYFIELD_RIGHT, y: 650 }, restitution: 0.55 });

  // Shooter lane divider wall & base floor
  walls.push({ a: { x: SHOOTER_DIVIDER_X, y: 156 }, b: { x: SHOOTER_DIVIDER_X, y: 650 }, restitution: 0.55 });
  walls.push({ a: { x: SHOOTER_DIVIDER_X, y: 650 }, b: { x: PLAYFIELD_RIGHT, y: 650 }, restitution: 0.25 });

  // One-way shooter gate bridging divider top (370, 156) to upper arch (~370, 76.8)
  // Allows leftward exit from shooter lane, blocks rightward re-entry from playfield
  walls.push({
    a: { x: SHOOTER_DIVIDER_X, y: 76.8 },
    b: { x: SHOOTER_DIVIDER_X, y: 156 },
    restitution: 0.6,
    oneWayNormal: { x: -1, y: 0 },
  });

  // Top lane divider fins creating 3 rollover channels (X, P, ★)
  walls.push({ a: { x: 106, y: 92 }, b: { x: 106, y: 126 }, restitution: 0.65 });
  walls.push({ a: { x: 164, y: 82 }, b: { x: 164, y: 124 }, restitution: 0.65 });
  walls.push({ a: { x: 222, y: 82 }, b: { x: 222, y: 124 }, restitution: 0.65 });
  walls.push({ a: { x: 280, y: 92 }, b: { x: 280, y: 126 }, restitution: 0.65 });

  // Upper-left drop guide directing launched balls into the rollover lanes and pop bumpers (zero V-pockets)
  walls.push({ a: { x: 72, y: 57.6 }, b: { x: 106, y: 92 }, restitution: 0.65 });

  // Drain apron / funnel rails leading cleanly to flipper pivots (>=29px clearance everywhere)
  walls.push({ a: { x: PLAYFIELD_LEFT, y: 488 }, b: { x: 112, y: 578 }, restitution: 0.45 });
  walls.push({ a: { x: SHOOTER_DIVIDER_X, y: 488 }, b: { x: 274, y: 578 }, restitution: 0.45 });

  // Lower apron under-drain guards to keep draining ball centered cleanly toward floor
  walls.push({ a: { x: 112, y: 586 }, b: { x: 150, y: 660 }, restitution: 0.35 });
  walls.push({ a: { x: 274, y: 586 }, b: { x: 236, y: 660 }, restitution: 0.35 });

  return walls;
}

export class PinballGame {
  public phase: GamePhase = 'ready';
  public score = 0;
  public highScore = 0;
  public isNewHighScore = false;
  public ballsRemaining: number;
  public readonly totalBalls: number;
  public multiplier = 1;
  public plungerCharge = 0;
  public plungerHeld = false;
  public ballLostTimer = 0;
  public statusBanner = 'PRESS START GAME OR SPACE';

  public ball: BallState;
  public flippers: Record<FlipperSide, FlipperState>;
  public bumpers: BumperState[];
  public slingshots: SlingshotState[];
  public targets: TargetState[];
  public rollovers: RolloverLaneState[];
  public readonly walls: WallSegment[];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];

  private accumulator = 0;
  private phaseBeforePause: GamePhase | null = null;
  private readonly storage: PinballStorageAdapter | null;
  private readonly highScoreKey: string;
  private readonly onSound?: (event: PinballSoundEvent) => void;

  constructor(options: PinballGameOptions = {}) {
    this.storage = options.storage !== undefined ? options.storage : createSafeBrowserStorage();
    this.highScoreKey = options.highScoreKey ?? DEFAULT_HIGH_SCORE_KEY;
    this.totalBalls = options.totalBalls ?? DEFAULT_TOTAL_BALLS;
    this.ballsRemaining = this.totalBalls;
    this.onSound = options.onSound;
    this.highScore = this.loadHighScore();

    this.walls = buildStaticWalls();
    this.ball = this.createShooterBall();
    this.flippers = this.createFlippers();
    this.bumpers = this.createBumpers();
    this.slingshots = this.createSlingshots();
    this.targets = this.createTargets();
    this.rollovers = this.createRollovers();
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
        x: 132,
        y: 192,
        radius: 22,
        points: 100,
        label: '100',
        color: '#2563eb',
        glowColor: '#60a5fa',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'bumper-tr',
        x: 254,
        y: 192,
        radius: 22,
        points: 100,
        label: '100',
        color: '#2563eb',
        glowColor: '#60a5fa',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'bumper-center',
        x: PLAYFIELD_CENTER_X,
        y: 246,
        radius: 24,
        points: 150,
        label: '150',
        color: '#d97706',
        glowColor: '#fbbf24',
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'bumper-low',
        x: PLAYFIELD_CENTER_X,
        y: 330,
        radius: 20,
        points: 120,
        label: '120',
        color: '#059669',
        glowColor: '#34d399',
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
          { x: 64, y: 412 },
          { x: 64, y: 488 },
          { x: 108, y: 520 },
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
          { x: 322, y: 412 },
          { x: 322, y: 488 },
          { x: 278, y: 520 },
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
      {
        id: 'target-l0',
        bank: 'left',
        a: { x: 22, y: 236 },
        b: { x: 22, y: 264 },
        normal: { x: 1, y: 0 },
        points: 150,
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-l1',
        bank: 'left',
        a: { x: 22, y: 276 },
        b: { x: 22, y: 304 },
        normal: { x: 1, y: 0 },
        points: 150,
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-l2',
        bank: 'left',
        a: { x: 22, y: 316 },
        b: { x: 22, y: 344 },
        normal: { x: 1, y: 0 },
        points: 150,
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-r0',
        bank: 'right',
        a: { x: 364, y: 246 },
        b: { x: 364, y: 278 },
        normal: { x: -1, y: 0 },
        points: 200,
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
      {
        id: 'target-r1',
        bank: 'right',
        a: { x: 364, y: 292 },
        b: { x: 364, y: 324 },
        normal: { x: -1, y: 0 },
        points: 200,
        lit: false,
        flashTimer: 0,
        cooldownTimer: 0,
      },
    ];
  }

  private createRollovers(): RolloverLaneState[] {
    return [
      { id: 'lane-x', label: 'X', x: 135, y: 104, radius: 13, lit: false, wasInside: false, flashTimer: 0 },
      { id: 'lane-p', label: 'P', x: PLAYFIELD_CENTER_X, y: 98, radius: 13, lit: false, wasInside: false, flashTimer: 0 },
      { id: 'lane-star', label: '★', x: 251, y: 104, radius: 13, lit: false, wasInside: false, flashTimer: 0 },
    ];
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
      // Ignore storage errors on save
    }
  }

  public startNewGame(): void {
    this.score = 0;
    this.isNewHighScore = false;
    this.ballsRemaining = this.totalBalls;
    this.multiplier = 1;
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
    this.ball = this.createShooterBall();
    this.phase = 'launching';
    this.statusBanner = `BALL 1 OF ${this.totalBalls} — LAUNCH!`;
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
    // Launch straight up the shooter lane; slight deterministic horizontal variation adds natural replay variety
    this.ball.x = SHOOTER_SPAWN_X;
    this.ball.y = SHOOTER_REST_Y;
    this.ball.vx = -6 - clampedCharge * 12;
    this.ball.vy = -(880 + clampedCharge * 410);
    this.plungerCharge = 0;
    this.plungerHeld = false;
    this.phase = 'playing';
    const currentBallNum = this.totalBalls - this.ballsRemaining + 1;
    this.statusBanner = `BALL ${currentBallNum} IN PLAY`;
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
      this.statusBanner = `BALL ${currentBallNum} IN PLAY`;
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
      this.ball.y = SHOOTER_REST_Y + this.plungerCharge * 12;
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

    // Cooldowns on targets / bumpers / slingshots
    for (const bumper of this.bumpers) {
      if (bumper.cooldownTimer > 0) bumper.cooldownTimer = Math.max(0, bumper.cooldownTimer - dt);
    }
    for (const sling of this.slingshots) {
      if (sling.cooldownTimer > 0) sling.cooldownTimer = Math.max(0, sling.cooldownTimer - dt);
    }
    for (const target of this.targets) {
      if (target.cooldownTimer > 0) target.cooldownTimer = Math.max(0, target.cooldownTimer - dt);
    }

    const speed = Math.hypot(this.ball.vx, this.ball.vy);
    const substeps = Math.max(2, Math.min(8, Math.ceil((speed * dt) / (this.ball.radius * 0.35))));
    const subDt = dt / substeps;

    for (let s = 0; s < substeps; s++) {
      this.advanceFlipperAngles(subDt);

      // Gravity + subtle air drag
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
      this.checkRolloverLanes();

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
      // Allow passage from shooter side (vx < 0); only block once ball is on playfield side heading back
      const dotNorm = dot(nx, ny, oneWayNormal.x, oneWayNormal.y);
      const vnGate = dot(this.ball.vx, this.ball.vy, oneWayNormal.x, oneWayNormal.y);
      if (dotNorm < 0.2 || vnGate >= 0) {
        return false;
      }
    }

    // Resolve overlap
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
        // Energetic pop kick impulse
        const outgoingNormalSpeed = dot(this.ball.vx, this.ball.vy, nx, ny);
        const minKickSpeed = 430;
        if (outgoingNormalSpeed < minKickSpeed) {
          this.ball.vx += nx * (minKickSpeed - outgoingNormalSpeed);
          this.ball.vy += ny * (minKickSpeed - outgoingNormalSpeed);
        }

        if (bumper.cooldownTimer <= 0) {
          bumper.cooldownTimer = 0.08;
          bumper.flashTimer = 0.22;
          const pts = this.addScore(bumper.points);
          this.spawnFloatingText(bumper.x, bumper.y - bumper.radius - 6, `+${pts}`, bumper.glowColor);
          this.spawnParticles(bumper.x + nx * bumper.radius, bumper.y + ny * bumper.radius, bumper.glowColor, 8);
          this.onSound?.({ type: 'bumper', pitchIndex: i });
        }
      }
    }
  }

  private collideSlingshots(): void {
    for (const sling of this.slingshots) {
      const [top, outerBottom, innerBottom] = sling.vertices;
      // Back vertical face and bottom guide face act as standard elastic cushions
      this.collideSegment(top, outerBottom, 2, 0.55);
      this.collideSegment(outerBottom, innerBottom, 2, 0.55);

      // Active hypotenuse kicks the ball briskly across the lower playfield
      const hitActive = this.collideSegment(top, innerBottom, 3, 0.85);
      if (hitActive) {
        const edgeX = innerBottom.x - top.x;
        const edgeY = innerBottom.y - top.y;
        const len = Math.hypot(edgeX, edgeY) || 1;
        // Normal pointing up & inward toward center playfield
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
        target.flashTimer = 0.3;
        target.lit = true;

        // Slight inward pop off target spring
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
          this.spawnFloatingText(
            PLAYFIELD_CENTER_X,
            midY - 10,
            `BANK CLEAR +${pts + bonusPts}!`,
            '#fde047',
          );
          this.spawnParticles(midX, midY, '#fde047', 12);
          for (const t of bankTargets) {
            t.lit = false;
            t.flashTimer = 0.4;
          }
          this.statusBanner = `TARGET BANK! ${this.multiplier}x MULTIPLIER`;
        } else {
          this.spawnFloatingText(midX + target.normal.x * 26, midY, `+${pts}`, '#38bdf8');
          this.spawnParticles(midX, midY, '#38bdf8', 6);
        }
        this.onSound?.({ type: 'target', bankCompleted: bankComplete });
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

    // Push ball cleanly outside tapered capsule surface
    const penetration = minDist - dist;
    this.ball.x += nx * penetration;
    this.ball.y += ny * penetration;

    // Velocity of contact point on rotating flipper: v_f = omega × r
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
        // Extra tip-weighted upward impulse so timing shots feel rewarding
        const power = 240 + 210 * t;
        this.ball.vx += nx * power * 0.45;
        this.ball.vy += ny * power;
      }
    }
  }

  private enforceOuterPlayfieldClamp(): void {
    // Safety net keeping ball strictly inside cabinet envelope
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
        lane.lit = true;
        lane.flashTimer = 0.25;
        const pts = this.addScore(100);
        const allLit = this.rollovers.every((l) => l.lit);
        if (allLit) {
          const bonusPts = this.addScore(500);
          this.bumpMultiplier();
          this.spawnFloatingText(
            PLAYFIELD_CENTER_X,
            142,
            `LANE BONUS +${pts + bonusPts}!`,
            '#fde047',
          );
          this.spawnParticles(PLAYFIELD_CENTER_X, 110, '#fde047', 12);
          for (const l of this.rollovers) {
            l.lit = false;
            l.flashTimer = 0.35;
          }
          this.statusBanner = `LANES COMPLETE! ${this.multiplier}x MULTIPLIER`;
        } else {
          this.spawnFloatingText(lane.x, lane.y - 16, `+${pts}`, '#93c5fd');
        }
        this.onSound?.({ type: 'lane', setCompleted: allLit });
      } else if (!inside) {
        lane.wasInside = false;
      }
    }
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
    return awarded;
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
      this.ball = this.createShooterBall();
      this.phase = 'launching';
      const nextBallNum = this.totalBalls - this.ballsRemaining + 1;
      this.statusBanner = `BALL ${nextBallNum} OF ${this.totalBalls} — LAUNCH!`;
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
      x: clamp(x, 60, SHOOTER_DIVIDER_X - 40),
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
    };
  }
}
