export type GamePhase =
  | 'ready'
  | 'launching'
  | 'playing'
  | 'paused'
  | 'ball-lost'
  | 'game-over';

export type FlipperSide = 'left' | 'right';

export interface Vec2 {
  x: number;
  y: number;
}

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export interface FlipperState {
  side: FlipperSide;
  pivot: Vec2;
  length: number;
  baseRadius: number;
  tipRadius: number;
  restAngle: number;
  activeAngle: number;
  angle: number;
  prevAngle: number;
  angularVelocity: number;
  isPressed: boolean;
}

export interface BumperState {
  id: string;
  x: number;
  y: number;
  radius: number;
  points: number;
  label: string;
  color: string;
  glowColor: string;
  flashTimer: number;
  cooldownTimer: number;
}

export interface SlingshotState {
  id: string;
  side: FlipperSide;
  vertices: [Vec2, Vec2, Vec2]; // [top, outerBottom, innerBottom], active face: top -> innerBottom
  kickSpeed: number;
  points: number;
  flashTimer: number;
  cooldownTimer: number;
}

export interface TargetState {
  id: string;
  bank: 'left' | 'right';
  a: Vec2;
  b: Vec2;
  normal: Vec2;
  points: number;
  lit: boolean;
  flashTimer: number;
  cooldownTimer: number;
}

export interface RolloverLaneState {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  lit: boolean;
  wasInside: boolean;
  flashTimer: number;
}

export interface WallSegment {
  a: Vec2;
  b: Vec2;
  restitution?: number;
  oneWayNormal?: Vec2; // If defined, collides only when ball hits opposite to oneWayNormal (from playfield side)
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

export type PinballSoundEvent =
  | { type: 'start' }
  | { type: 'flipper'; side: FlipperSide }
  | { type: 'bumper'; pitchIndex: number }
  | { type: 'slingshot' }
  | { type: 'target'; bankCompleted: boolean }
  | { type: 'lane'; setCompleted: boolean }
  | { type: 'launch'; charge: number }
  | { type: 'drain' }
  | { type: 'game-over' };

export interface PinballStorageAdapter {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export interface PinballHudSnapshot {
  phase: GamePhase;
  score: number;
  highScore: number;
  ballsRemaining: number;
  totalBalls: number;
  multiplier: number;
  plungerCharge: number;
  leftFlipperPressed: boolean;
  rightFlipperPressed: boolean;
  statusBanner: string;
  isNewHighScore: boolean;
}

export interface PinballGameOptions {
  storage?: PinballStorageAdapter | null;
  highScoreKey?: string;
  totalBalls?: number;
  onSound?: (event: PinballSoundEvent) => void;
}
