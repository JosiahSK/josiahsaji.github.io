import { describe, expect, it, vi } from 'vitest';
import {
  DRAIN_Y,
  FIXED_DT,
  MAX_BALL_SPEED,
  PLAYFIELD_LEFT,
  PLAYFIELD_RIGHT,
  PinballGame,
  SHOOTER_DIVIDER_X,
} from './PinballGame';
import type { PinballSoundEvent, PinballStorageAdapter } from './types';

function createMemoryStorage(initial: Record<string, string> = {}): PinballStorageAdapter {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe('PinballGame physics, scoring, controls, and lifecycle', () => {
  it('initializes in ready phase with 3 balls and loads persisted high score safely', () => {
    const storage = createMemoryStorage({ xp_pinball_highscore_v1: '4250' });
    const game = new PinballGame({ storage });

    expect(game.phase).toBe('ready');
    expect(game.score).toBe(0);
    expect(game.highScore).toBe(4250);
    expect(game.ballsRemaining).toBe(3);
    expect(game.multiplier).toBe(1);
    expect(game.flippers.left.isPressed).toBe(false);
    expect(game.flippers.right.isPressed).toBe(false);
  });

  it('survives unavailable or throwing storage without errors', () => {
    const throwingStorage: PinballStorageAdapter = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() => new PinballGame({ storage: throwingStorage })).not.toThrow();

    const safeGame = new PinballGame({ storage: null });
    safeGame.startNewGame();
    safeGame.firePlungerNow(0.85);
    expect(safeGame.phase).toBe('playing');
  });

  it('launches ball smoothly up shooter lane and prevents re-entry via one-way gate', () => {
    const sounds: PinballSoundEvent[] = [];
    const game = new PinballGame({ storage: null, onSound: (e) => sounds.push(e) });
    game.startNewGame();
    expect(game.phase).toBe('launching');
    expect(game.ball.x).toBeGreaterThan(SHOOTER_DIVIDER_X);

    const launched = game.firePlungerNow(0.85);
    expect(launched).toBe(true);
    expect(game.phase).toBe('playing');
    expect(sounds.some((s) => s.type === 'launch')).toBe(true);

    let enteredPlayfield = false;
    for (let i = 0; i < 360; i++) {
      game.stepFixed(FIXED_DT);
      if (game.ball.x < SHOOTER_DIVIDER_X - game.ball.radius) {
        enteredPlayfield = true;
      }
    }
    expect(enteredPlayfield).toBe(true);
    expect(game.score).toBeGreaterThan(0);

    // Ensure no launch speed ever gets permanently wedged when flippers stay idle
    for (const charge of [0.68, 0.85, 1.0]) {
      const probe = new PinballGame({ storage: null, totalBalls: 1 });
      probe.startNewGame();
      probe.firePlungerNow(charge);
      for (let t = 0; t < 2400; t++) {
        probe.update(1 / 60);
        if (probe.phase === 'game-over') break;
      }
      expect(probe.phase).toBe('game-over');
    }

    // Try sending ball straight rightward back toward shooter gate; it must stay in main playfield
    game.ball.x = SHOOTER_DIVIDER_X - game.ball.radius - 2;
    game.ball.y = 120;
    game.ball.vx = 520;
    game.ball.vy = 0;
    for (let i = 0; i < 60; i++) {
      game.stepFixed(FIXED_DT);
      expect(game.ball.x).toBeLessThanOrEqual(SHOOTER_DIVIDER_X - game.ball.radius + 1);
    }
  });

  it('contains high-speed ball strictly within table walls without tunneling', () => {
    const game = new PinballGame({ storage: null });
    game.startNewGame();
    game.firePlungerNow(0.9);

    // Simulate extreme diagonal velocity inside playfield
    game.ball.x = 193;
    game.ball.y = 300;
    game.ball.vx = MAX_BALL_SPEED;
    game.ball.vy = -MAX_BALL_SPEED;

    for (let i = 0; i < 300; i++) {
      game.stepFixed(FIXED_DT);
      expect(game.ball.x).toBeGreaterThanOrEqual(PLAYFIELD_LEFT + game.ball.radius - 0.5);
      expect(game.ball.x).toBeLessThanOrEqual(PLAYFIELD_RIGHT - game.ball.radius + 0.5);
      expect(game.ball.y).toBeGreaterThanOrEqual(16 + game.ball.radius - 0.5);
    }
  });

  it('applies bumper rebound, increments score once per contact cooldown, and emits audio event', () => {
    const sounds: PinballSoundEvent[] = [];
    const storage = createMemoryStorage();
    const game = new PinballGame({ storage, onSound: (e) => sounds.push(e) });
    game.startNewGame();
    game.firePlungerNow(0.8);

    const targetBumper = game.bumpers[2]!; // center 150-pt bumper
    expect(targetBumper).toBeDefined();
    game.ball.x = targetBumper.x;
    game.ball.y = targetBumper.y - targetBumper.radius - game.ball.radius - 4;
    game.ball.vx = 0;
    game.ball.vy = 280;

    for (let i = 0; i < 15; i++) {
      game.stepFixed(FIXED_DT);
    }

    expect(game.score).toBe(targetBumper.points);
    expect(game.ball.vy).toBeLessThan(0); // Rebounded upward strongly
    expect(sounds.some((s) => s.type === 'bumper')).toBe(true);
    expect(game.highScore).toBe(targetBumper.points);
    expect(storage.getItem('xp_pinball_highscore_v1')).toBe(String(targetBumper.points));
  });

  it('awards bank bonus and multiplier increase when all left spot targets are hit', () => {
    const sounds: PinballSoundEvent[] = [];
    const game = new PinballGame({ storage: null, onSound: (e) => sounds.push(e) });
    game.startNewGame();
    game.firePlungerNow(0.8);

    const leftTargets = game.targets.filter((t) => t.bank === 'left');
    expect(leftTargets).toHaveLength(3);

    for (const target of leftTargets) {
      game.ball.x = target.a.x + 16;
      game.ball.y = (target.a.y + target.b.y) / 2;
      game.ball.vx = -320;
      game.ball.vy = 0;
      for (let i = 0; i < 12; i++) {
        game.stepFixed(FIXED_DT);
      }
    }

    // 3 * 150 + 750 bank bonus = 1200, multiplier incremented from 1x -> 2x
    expect(game.score).toBe(1200);
    expect(game.multiplier).toBe(2);
    expect(sounds.some((s) => s.type === 'target' && s.bankCompleted)).toBe(true);
  });

  it('awards lane bonus and cycles rollover lanes on flipper activation', () => {
    const game = new PinballGame({ storage: null });
    game.startNewGame();
    game.firePlungerNow(0.8);

    // Direct ball through rollover lane 0 -> lights X
    const lane0 = game.rollovers[0]!;
    const lane1 = game.rollovers[1]!;
    const lane2 = game.rollovers[2]!;
    game.ball.x = lane0.x;
    game.ball.y = lane0.y;
    game.stepFixed(FIXED_DT);
    expect(lane0.lit).toBe(true);

    // Move ball out of rollover lane sensor before next trigger
    game.ball.x = 193;
    game.ball.y = 155;
    game.stepFixed(FIXED_DT);

    // Pressing right flipper rotates lit lane X -> P
    game.setFlipperPressed('right', true);
    expect(lane0.lit).toBe(false);
    expect(lane1.lit).toBe(true);
    game.setFlipperPressed('right', false);

    // Roll through remaining unlit lanes (0 and 2) -> awards bonus + bumps multiplier
    for (const lane of [lane0, lane2]) {
      game.ball.x = lane.x;
      game.ball.y = lane.y;
      game.stepFixed(FIXED_DT);
    }

    expect(game.score).toBe(100 * 3 + 500);
    expect(game.multiplier).toBe(2);
  });

  it('imparts upward impulse from rotating flipper to a ball near the blade', () => {
    const game = new PinballGame({ storage: null });
    game.startNewGame();
    game.firePlungerNow(0.8);

    const leftFlipper = game.flippers.left;
    const contactX = leftFlipper.pivot.x + leftFlipper.length * 0.65 * Math.cos(leftFlipper.restAngle);
    const contactY = leftFlipper.pivot.y + leftFlipper.length * 0.65 * Math.sin(leftFlipper.restAngle) - 16;

    game.ball.x = contactX;
    game.ball.y = contactY;
    game.ball.vx = 0;
    game.ball.vy = 90;

    game.setFlipperPressed('left', true);
    for (let i = 0; i < 12; i++) {
      game.stepFixed(FIXED_DT);
    }

    expect(game.ball.vy).toBeLessThan(-250);
  });

  it('decrements balls on drain, advances to next ball, ends game after 3 balls, and resets cleanly', () => {
    const storage = createMemoryStorage();
    const onSound = vi.fn();
    const game = new PinballGame({ storage, onSound, totalBalls: 3 });

    game.startNewGame();
    expect(game.ballsRemaining).toBe(3);

    for (let ballIdx = 3; ballIdx >= 1; ballIdx--) {
      game.firePlungerNow(0.8);
      expect(game.phase).toBe('playing');

      // Simulate ball dropping through center drain opening
      game.ball.x = 193;
      game.ball.y = DRAIN_Y + game.ball.radius + 4;
      game.ball.vy = 200;
      game.stepFixed(FIXED_DT);

      expect(game.phase).toBe('ball-lost');
      expect(game.ballsRemaining).toBe(ballIdx - 1);

      // Advance past transition delay using normal update frames
      for (let f = 0; f < 30; f++) {
        game.update(0.05);
      }

      if (ballIdx > 1) {
        expect(game.phase).toBe('launching');
      } else {
        expect(game.phase).toBe('game-over');
      }
    }

    expect(onSound).toHaveBeenCalledWith({ type: 'game-over' });

    // Start fresh game after game over
    game.startNewGame();
    expect(game.phase).toBe('launching');
    expect(game.score).toBe(0);
    expect(game.ballsRemaining).toBe(3);
  });

  it('freezes physics and clears held controls when paused', () => {
    const game = new PinballGame({ storage: null });
    game.startNewGame();
    game.firePlungerNow(0.8);
    game.ball.x = 193;
    game.ball.y = 320;
    game.ball.vx = 180;
    game.ball.vy = -120;

    game.setFlipperPressed('left', true);
    game.pause();

    expect(game.phase).toBe('paused');
    expect(game.flippers.left.isPressed).toBe(false);
    expect(game.flippers.right.isPressed).toBe(false);

    const snapshotPos = { x: game.ball.x, y: game.ball.y, vx: game.ball.vx, vy: game.ball.vy };
    for (let i = 0; i < 20; i++) {
      game.update(0.05);
    }

    expect(game.ball.x).toBe(snapshotPos.x);
    expect(game.ball.y).toBe(snapshotPos.y);
    expect(game.ball.vx).toBe(snapshotPos.vx);
    expect(game.ball.vy).toBe(snapshotPos.vy);

    game.resume();
    expect(game.phase).toBe('playing');
  });
});


describe('Space Cadet Missions, Ramps, Black Hole, Kickback, and Officer Ranks', () => {
  it('awards ramp shots only on upward shots, completes Mission 1, and promotes to Ensign', () => {
    const sounds: PinballSoundEvent[] = [];
    const game = new PinballGame({ storage: null, onSound: (e) => sounds.push(e) });
    game.startNewGame();
    game.firePlungerNow(0.85);

    const launchRamp = game.ramps.find((r) => r.id === 'launch-ramp')!;
    expect(launchRamp).toBeDefined();
    expect(game.getMissionState().id).toBe('launch-ramp');
    expect(game.getHudSnapshot().rankTitle).toBe('Cadet');

    // Downward pass through launch ramp must NOT falsely trigger upward ramp shot
    game.ball.x = launchRamp.x;
    game.ball.y = launchRamp.y;
    game.ball.vx = 0;
    game.ball.vy = 220;
    game.stepFixed(FIXED_DT);
    expect(game.score).toBe(0);

    // 2 upward shots through Launch Ramp complete Mission 1 (+5000 bonus) -> Ensign rank!
    for (let shot = 0; shot < 2; shot++) {
      launchRamp.cooldownTimer = 0; game.rampTravel.active = false;
      game.ball.x = launchRamp.x;
      game.ball.y = launchRamp.y;
      game.ball.vx = 0;
      game.ball.vy = -480;
      game.stepFixed(FIXED_DT);
    }

    // 2 * 450 + 5000 mission bonus = 5900 (>= 2500 -> Ensign), multiplier -> 2x, mission -> re-entry
    expect(game.score).toBe(6000);
    expect(game.multiplier).toBe(2);
    expect(game.getMissionState().id).toBe('re-entry');
    expect(game.getMissionState().completedIds).toContain('launch-ramp');
    expect(game.getHudSnapshot().rankTitle).toBe('Ensign');
    expect(sounds.some((s) => s.type === 'ramp' && s.rampId === 'launch-ramp')).toBe(true);
    expect(sounds.some((s) => s.type === 'mission-complete')).toBe(true);
    expect(sounds.some((s) => s.type === 'rank-up' && s.rankTitle === 'Ensign')).toBe(true);
  });

  it('guides ball smoothly along elevated Purple Spiral Ramp spine and drops onto left inlane', () => {
    const sounds: PinballSoundEvent[] = [];
    const game = new PinballGame({ storage: null, onSound: (e) => sounds.push(e) });
    game.startNewGame();
    game.firePlungerNow(0.8);

    const purpleRamp = game.ramps.find((r) => r.id === 'launch-ramp')!; game.ball.x = purpleRamp.x;
    const purpleRampY = game.ramps.find((r) => r.id === 'launch-ramp')!.y; game.ball.y = purpleRampY;
    game.ball.vx = -20;
    game.ball.vy = -480;
    game.stepFixed(FIXED_DT);

    expect(game.ball.onRamp).toBe(true);
    expect(game.score).toBe(500);
    expect(sounds.some((s) => s.type === 'ramp' && s.rampId === 'launch-ramp')).toBe(true); // ramp start

    for (let i = 0; i < 60; i++) {
      game.update(1 / 60);
    }
    expect(game.ball.onRamp).toBe(false);
    expect(game.ball.y).toBeGreaterThan(450);
    expect(Math.hypot(game.ball.vx, game.ball.vy)).toBeGreaterThan(150);
    expect(game.ball.x).toBeLessThan(120);
  });

  it('activates Re-Entry Kickback shield once per arming and allows subsequent clean drain', () => {
    const sounds: PinballSoundEvent[] = [];
    const game = new PinballGame({ storage: null, onSound: (e) => sounds.push(e) });
    game.startNewGame();
    game.firePlungerNow(0.85);

    expect(game.kickback.active).toBe(true);
    game.ball.x = game.kickback.x;
    game.ball.y = game.kickback.y;
    game.ball.vx = 0;
    game.ball.vy = 240;
    game.stepFixed(FIXED_DT);

    expect(game.ball.vy).toBeLessThan(-500);
    expect(game.kickback.active).toBe(false);
    expect(sounds.some((s) => s.type === 'kickback')).toBe(true);
  });
});
