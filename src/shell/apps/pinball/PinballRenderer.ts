import {
  PLAYFIELD_CENTER_X,
  PLAYFIELD_LEFT,
  PLAYFIELD_RIGHT,
  SHOOTER_DIVIDER_X,
  TABLE_HEIGHT,
  TABLE_WIDTH,
  type PinballGame,
} from './PinballGame';
import type { FlipperState, Vec2 } from './types';

export const RENDER_CANVAS_WIDTH = 486;

// Bijective 3D cabinet perspective projection mapping orthogonal table coords (420x680) onto tilted cabinet view
function perspScale(y: number): number {
  const t = Math.max(0, Math.min(1, y / TABLE_HEIGHT));
  return 0.84 + 0.25 * t;
}

function px(x: number, y: number): number {
  return RENDER_CANVAS_WIDTH / 2 + (x - TABLE_WIDTH / 2) * perspScale(y);
}

function py(y: number): number {
  const t = Math.max(0, Math.min(1, y / TABLE_HEIGHT));
  return 16 + y * (0.935 + 0.045 * t);
}

function proj(pt: Vec2): Vec2 {
  return { x: px(pt.x, pt.y), y: py(pt.y) };
}

function drawPolygon(ctx: CanvasRenderingContext2D, pts: Vec2[]): void {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i]!.x, pts[i]!.y);
  }
  ctx.closePath();
}

function drawBoltPolyline(ctx: CanvasRenderingContext2D, pts: Vec2[], width: number, color: string): void {
  if (pts.length < 2) return;
  ctx.beginPath();
  const p0 = proj(pts[0]!);
  ctx.moveTo(p0.x, p0.y);
  for (let i = 1; i < pts.length; i++) {
    const p = proj(pts[i]!);
    ctx.lineTo(p.x, p.y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawLightningNetwork(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  // Branching cyan/electric-blue lightning veins radiating across deep navy Space Cadet deck
  const bolts: Vec2[][] = [
    [{ x: 193, y: 398 }, { x: 158, y: 365 }, { x: 142, y: 330 }, { x: 112, y: 300 }, { x: 124, y: 262 }],
    [{ x: 158, y: 365 }, { x: 128, y: 356 }, { x: 102, y: 374 }, { x: 76, y: 405 }],
    [{ x: 193, y: 398 }, { x: 224, y: 362 }, { x: 248, y: 334 }, { x: 274, y: 294 }, { x: 298, y: 260 }],
    [{ x: 224, y: 362 }, { x: 256, y: 368 }, { x: 292, y: 350 }, { x: 326, y: 372 }],
    [{ x: 193, y: 398 }, { x: 162, y: 448 }, { x: 132, y: 484 }, { x: 106, y: 514 }],
    [{ x: 193, y: 398 }, { x: 226, y: 446 }, { x: 258, y: 482 }, { x: 282, y: 512 }],
    [{ x: 193, y: 398 }, { x: 192, y: 332 }, { x: 174, y: 276 }, { x: 146, y: 232 }],
    [{ x: 174, y: 276 }, { x: 204, y: 248 }, { x: 234, y: 212 }, { x: 252, y: 174 }],
    [{ x: 146, y: 172 }, { x: 112, y: 144 }, { x: 88, y: 120 }],
    [{ x: 210, y: 170 }, { x: 244, y: 140 }, { x: 276, y: 126 }],
  ];

  for (const pts of bolts) {
    drawBoltPolyline(ctx, pts, 3.2, 'rgba(37, 99, 235, 0.34)');
    drawBoltPolyline(ctx, pts, 1.3, 'rgba(96, 165, 250, 0.58)');
  }
  ctx.restore();
}

function drawSurfaceArt(ctx: CanvasRenderingContext2D, game: PinballGame): void {
  // 1. Asteroid rock cluster below upper-right attack zone
  const rocks = [
    { x: 242, y: 252, rx: 14, ry: 11 },
    { x: 266, y: 272, rx: 11, ry: 9 },
    { x: 230, y: 282, rx: 9, ry: 7 },
  ];
  for (const rock of rocks) {
    const p = proj(rock);
    const s = perspScale(rock.y);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rock.rx * s, rock.ry * s * 0.86, 0.3, 0, Math.PI * 2);
    const rGrad = ctx.createRadialGradient(p.x - 3, p.y - 3, 1, p.x, p.y, rock.rx * s);
    rGrad.addColorStop(0, '#94a3b8');
    rGrad.addColorStop(0.6, '#475569');
    rGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = rGrad;
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // 2. Signature Right-Mid Red Rocket Flame graphic pointing toward upper-right orbit track
  ctx.save();
  const flamePts: Vec2[] = [
    { x: 258, y: 356 },
    { x: 294, y: 318 },
    { x: 278, y: 308 },
    { x: 316, y: 268 },
    { x: 334, y: 284 },
    { x: 320, y: 316 },
    { x: 306, y: 352 },
    { x: 282, y: 368 },
  ];
  drawPolygon(ctx, flamePts.map(proj));
  const fGrad = ctx.createLinearGradient(px(258, 356), py(356), px(334, 268), py(268));
  fGrad.addColorStop(0, '#991b1b');
  fGrad.addColorStop(0.55, '#dc2626');
  fGrad.addColorStop(1, '#f97316');
  ctx.fillStyle = fGrad;
  ctx.fill();
  ctx.strokeStyle = '#450a0a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // 3. Purple/pink ramp entry rocket streak + 3 Yellow Triangular Arrow Inserts (▲▲▲)
  ctx.save();
  const rampFlamePts: Vec2[] = [
    { x: 142, y: 344 },
    { x: 120, y: 304 },
    { x: 140, y: 294 },
    { x: 158, y: 336 },
  ];
  drawPolygon(ctx, rampFlamePts.map(proj));
  ctx.fillStyle = '#c026d3';
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const arrows: Vec2[] = [
    { x: 148, y: 354 },
    { x: 140, y: 332 },
    { x: 132, y: 310 },
  ];
  const rampLit = game.ramps[0]?.flashTimer ? game.ramps[0].flashTimer > 0 : false;
  for (const a of arrows) {
    const p = proj(a);
    const s = perspScale(a.y);
    ctx.beginPath();
    ctx.moveTo(p.x - 4 * s, p.y - 9 * s);
    ctx.lineTo(p.x + 7 * s, p.y + 3 * s);
    ctx.lineTo(p.x - 7 * s, p.y + 6 * s);
    ctx.closePath();
    ctx.fillStyle = rampLit ? '#fef08a' : '#eab308';
    ctx.fill();
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();

  // 4. Lower Flipper Surround: Copper/Tan Booster Housing + Iconic 9-Spike Purple Starburst Crown
  ctx.save();
  const leftBooster: Vec2[] = [
    { x: 46, y: 544 },
    { x: 122, y: 576 },
    { x: 110, y: 604 },
    { x: 34, y: 564 },
  ];
  const rightBooster: Vec2[] = [
    { x: 340, y: 544 },
    { x: 264, y: 576 },
    { x: 276, y: 604 },
    { x: 352, y: 564 },
  ];
  for (const bPts of [leftBooster, rightBooster]) {
    drawPolygon(ctx, bPts.map(proj));
    ctx.fillStyle = '#785038';
    ctx.fill();
    ctx.strokeStyle = '#a87c5a';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Iconic spiky purple crown radiating between & above flippers
  const crownPts: Vec2[] = [
    { x: 132, y: 662 },
    { x: 112, y: 598 },
    { x: 136, y: 608 },
    { x: 142, y: 542 },
    { x: 164, y: 578 },
    { x: 174, y: 506 },
    { x: 193, y: 564 },
    { x: 212, y: 506 },
    { x: 222, y: 578 },
    { x: 244, y: 542 },
    { x: 250, y: 608 },
    { x: 274, y: 598 },
    { x: 254, y: 662 },
  ];
  drawPolygon(ctx, crownPts.map(proj));
  const crownGrad = ctx.createLinearGradient(px(193, 506), py(506), px(193, 662), py(662));
  crownGrad.addColorStop(0, '#8b5cf6');
  crownGrad.addColorStop(0.55, '#6d28d9');
  crownGrad.addColorStop(1, '#3b0764');
  ctx.fillStyle = crownGrad;
  ctx.fill();
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Three classic vertical bonus/ball-save dots inside lower purple spine
  const spineDots = [
    { y: 600, color: '#22c55e' },
    { y: 618, color: '#eab308' },
    { y: 636, color: '#dc2626' },
  ];
  for (const d of spineDots) {
    const p = proj({ x: 193, y: d.y });
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = d.color;
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCenterCircularFeature(ctx: CanvasRenderingContext2D, game: PinballGame, nowSec: number): void {
  const cx = PLAYFIELD_CENTER_X;
  const cy = 398;
  const p = proj({ x: cx, y: cy });
  const s = perspScale(cy);
  const outerR = 49 * s;

  ctx.save();

  // Deep glowing cyan/cobalt Space Cadet central circle
  const cGrad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, outerR);
  cGrad.addColorStop(0, '#38bdf8');
  cGrad.addColorStop(0.45, '#0369a1');
  cGrad.addColorStop(0.85, '#1e3a8a');
  cGrad.addColorStop(1, '#09112b');
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, outerR, outerR * 0.94, 0, 0, Math.PI * 2);
  ctx.fillStyle = cGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1d4ed8';
  ctx.stroke();

  // Inner concentric ring (8 orange/amber circular lamp inserts)
  const innerLampCount = 8;
  const litInner = Math.min(innerLampCount, game.multiplier);
  for (let i = 0; i < innerLampCount; i++) {
    const ang = -Math.PI / 2 + (Math.PI * 2 * i) / innerLampCount;
    const lx = p.x + Math.cos(ang) * (23 * s);
    const ly = p.y + Math.sin(ang) * (23 * s * 0.94);
    const active = i < litInner;
    ctx.beginPath();
    ctx.arc(lx, ly, 4.2 * s, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#fbbf24' : '#7c2d12';
    ctx.fill();
    ctx.strokeStyle = active ? '#fef08a' : '#27272a';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Outer concentric ring (14 deep blue / bright ice-white circular lamps)
  const outerLampCount = 14;
  const missionState = game.getMissionState();
  const progressRatio = missionState.target > 0 ? missionState.progress / missionState.target : 0;
  const litOuter = Math.max(1, Math.round(progressRatio * outerLampCount));
  for (let i = 0; i < outerLampCount; i++) {
    const ang = -Math.PI / 2 + (Math.PI * 2 * i) / outerLampCount;
    const lx = p.x + Math.cos(ang) * (41 * s);
    const ly = p.y + Math.sin(ang) * (41 * s * 0.94);
    const isStep = i === game.centerRingStep % outerLampCount;
    const isProgress = i < litOuter && game.phase === 'playing';
    const isPulse = game.missionFlashTimer > 0 && Math.floor(nowSec * 10) % 2 === 0;

    ctx.beginPath();
    ctx.arc(lx, ly, 4.6 * s, 0, Math.PI * 2);
    if (isPulse || isStep) {
      ctx.fillStyle = '#e0f2fe';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 6;
    } else if (isProgress) {
      ctx.fillStyle = '#60a5fa';
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = '#1e3a8a';
      ctx.shadowBlur = 0;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Center crimson bullseye dot
  ctx.beginPath();
  ctx.arc(p.x, p.y, 4.5 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#b91c1c';
  ctx.fill();
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.restore();
}

function drawElevatedPurpleRamp(ctx: CanvasRenderingContext2D, game: PinballGame): void {
  const flashing = game.ramps[0]?.flashTimer ? game.ramps[0].flashTimer > 0 : false;
  ctx.save();

  // Cast shadow onto playfield under elevated purple ramp
  const shadowPoly: Vec2[] = [
    { x: 24, y: 252 },
    { x: 60, y: 224 },
    { x: 112, y: 232 },
    { x: 132, y: 294 },
    { x: 102, y: 306 },
    { x: 76, y: 274 },
    { x: 74, y: 424 },
    { x: 30, y: 424 },
  ].map((pt) => ({ x: px(pt.x, pt.y) + 6, y: py(pt.y) + 8 }));
  drawPolygon(ctx, shadowPoly);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.fill();

  // 3D Extruded Dark Purple Sidewall under ramp arch & left deck
  const sideWallPoly: Vec2[] = [
    { x: 24, y: 268 },
    { x: 24, y: 418 },
    { x: 64, y: 448 },
    { x: 76, y: 412 },
    { x: 76, y: 280 },
    { x: 126, y: 302 },
    { x: 126, y: 288 },
    { x: 72, y: 250 },
  ].map((pt) => ({ x: px(pt.x, pt.y), y: py(pt.y) + 6 }));
  drawPolygon(ctx, sideWallPoly);
  ctx.fillStyle = '#3b0764';
  ctx.fill();

  // Top Raised Purple Plastic Deck & Curved U-Turn Ramp
  const deckPoly: Vec2[] = [
    { x: 24, y: 260 },
    { x: 40, y: 222 },
    { x: 76, y: 214 },
    { x: 112, y: 232 },
    { x: 128, y: 292 },
    { x: 96, y: 300 },
    { x: 84, y: 266 },
    { x: 66, y: 262 },
    { x: 74, y: 396 },
    { x: 64, y: 446 },
    { x: 46, y: 446 },
    { x: 24, y: 408 },
  ].map(proj);
  drawPolygon(ctx, deckPoly);

  const deckGrad = ctx.createLinearGradient(px(24, 214), py(214), px(128, 446), py(446));
  deckGrad.addColorStop(0, flashing ? '#c4b5fd' : '#a78bfa');
  deckGrad.addColorStop(0.45, '#7c3aed');
  deckGrad.addColorStop(1, '#5b21b6');
  ctx.fillStyle = deckGrad;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#ddd6fe';
  ctx.stroke();

  // Signature alternating light-purple chevron stripes across top U-turn overhang
  const stripeBands: Vec2[][] = [
    [{ x: 68, y: 216 }, { x: 86, y: 220 }, { x: 74, y: 256 }, { x: 58, y: 254 }],
    [{ x: 94, y: 224 }, { x: 110, y: 234 }, { x: 90, y: 264 }, { x: 78, y: 258 }],
    [{ x: 112, y: 246 }, { x: 124, y: 266 }, { x: 96, y: 282 }, { x: 88, y: 268 }],
  ];
  for (const band of stripeBands) {
    drawPolygon(ctx, band.map(proj));
    ctx.fillStyle = 'rgba(221, 214, 254, 0.36)';
    ctx.fill();
  }

  // Three iconic mini Fuel/Pod blue-and-white caps mounted directly on the left purple deck
  const miniCaps = [
    { x: 40, y: 344 },
    { x: 66, y: 332 },
    { x: 52, y: 374 },
  ];
  for (const cap of miniCaps) {
    const cp = proj(cap);
    const s = perspScale(cap.y);
    ctx.beginPath();
    ctx.arc(cp.x, cp.y, 9.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cp.x, cp.y, 5.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#1d4ed8';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cp.x, cp.y, 2 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
  }

  // Illuminated ramp return exit wire chute leading into Left Inlane (48..64, 430..480)
  ctx.beginPath();
  const rStart = proj({ x: 55, y: 446 });
  const rEnd = proj({ x: 62, y: 484 });
  ctx.moveTo(rStart.x, rStart.y);
  ctx.lineTo(rEnd.x, rEnd.y);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.restore();
}

function drawTaperedFlipper(ctx: CanvasRenderingContext2D, flipper: FlipperState): void {
  const { pivot, length, baseRadius, tipRadius, angle, isPressed } = flipper;
  const tipX = pivot.x + length * Math.cos(angle);
  const tipY = pivot.y + length * Math.sin(angle);
  const nx = -Math.sin(angle);
  const ny = Math.cos(angle);

  const pPivot = proj(pivot);
  const pTip = proj({ x: tipX, y: tipY });
  const sb = perspScale(pivot.y);
  const st = perspScale(tipY);
  const pNx = nx;
  const pNy = ny * 0.96;

  ctx.save();
  // Cast drop shadow onto purple starburst beneath flipper
  ctx.beginPath();
  ctx.moveTo(pPivot.x + pNx * baseRadius * sb + 3, pPivot.y + pNy * baseRadius * sb + 5);
  ctx.lineTo(pTip.x + pNx * tipRadius * st + 3, pTip.y + pNy * tipRadius * st + 5);
  ctx.arc(pTip.x + 3, pTip.y + 5, tipRadius * st, angle - Math.PI / 2, angle + Math.PI / 2, false);
  ctx.lineTo(pPivot.x - pNx * baseRadius * sb + 3, pPivot.y - pNy * baseRadius * sb + 5);
  ctx.arc(pPivot.x + 3, pPivot.y + 5, baseRadius * sb, angle + Math.PI / 2, angle + (Math.PI * 3) / 2, false);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fill();

  // Crimson-red 3D rubber skirt
  ctx.beginPath();
  ctx.moveTo(pPivot.x + pNx * baseRadius * sb, pPivot.y + pNy * baseRadius * sb);
  ctx.lineTo(pTip.x + pNx * tipRadius * st, pTip.y + pNy * tipRadius * st);
  ctx.arc(pTip.x, pTip.y, tipRadius * st, angle + Math.PI / 2, angle - Math.PI / 2, true);
  ctx.lineTo(pPivot.x - pNx * baseRadius * sb, pPivot.y - pNy * baseRadius * sb);
  ctx.arc(pPivot.x, pPivot.y, baseRadius * sb, angle - Math.PI / 2, angle + Math.PI / 2, true);
  ctx.closePath();

  const rubGrad = ctx.createLinearGradient(pPivot.x, pPivot.y - 6, pTip.x, pTip.y + 6);
  rubGrad.addColorStop(0, isPressed ? '#ef4444' : '#b91c1c');
  rubGrad.addColorStop(1, isPressed ? '#f87171' : '#7f1d1d');
  ctx.fillStyle = rubGrad;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#fca5a5';
  ctx.stroke();

  // Thick ivory-white Space Cadet plastic top blade
  const inB = baseRadius * 0.62 * sb;
  const inT = tipRadius * 0.6 * st;
  ctx.beginPath();
  ctx.moveTo(pPivot.x + pNx * inB, pPivot.y + pNy * inB);
  ctx.lineTo(pTip.x + pNx * inT, pTip.y + pNy * inT);
  ctx.arc(pTip.x, pTip.y, inT, angle + Math.PI / 2, angle - Math.PI / 2, true);
  ctx.lineTo(pPivot.x - pNx * inB, pPivot.y - pNy * inB);
  ctx.arc(pPivot.x, pPivot.y, inB, angle - Math.PI / 2, angle + Math.PI / 2, true);
  ctx.closePath();
  ctx.fillStyle = isPressed ? '#ffffff' : '#e2e8f0';
  ctx.fill();

  // Metallic pivot cap
  ctx.beginPath();
  ctx.arc(pPivot.x, pPivot.y, 4.2 * sb, 0, Math.PI * 2);
  ctx.fillStyle = '#475569';
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

function drawPinballSphere(ctx: CanvasRenderingContext2D, game: PinballGame): void {
  if (game.phase === 'game-over') return;
  const { x, y, radius, onRamp } = game.ball;
  const p = proj({ x, y });
  const s = perspScale(y) * (onRamp ? 1.1 : 1);
  const drawY = onRamp ? p.y - 7 : p.y;
  const r = radius * s;

  ctx.save();

  const speed = Math.hypot(game.ball.vx, game.ball.vy);
  if (game.phase === 'playing' && !onRamp && speed > 520) {
    ctx.beginPath();
    ctx.moveTo(p.x, drawY);
    ctx.lineTo(p.x - game.ball.vx * 0.016, drawY - game.ball.vy * 0.016);
    ctx.lineWidth = r * 0.9;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
    ctx.stroke();
  }

  // Contact drop shadow
  ctx.beginPath();
  ctx.arc(p.x + 2.5, drawY + (onRamp ? 6 : 3.5), r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
  ctx.fill();

  // Polished steel pinball gradient
  const ballGrad = ctx.createRadialGradient(p.x - r * 0.35, drawY - r * 0.35, 1, p.x, drawY, r);
  ballGrad.addColorStop(0, '#ffffff');
  ballGrad.addColorStop(0.28, '#f8fafc');
  ballGrad.addColorStop(0.65, '#94a3b8');
  ballGrad.addColorStop(1, '#1e293b');

  ctx.beginPath();
  ctx.arc(p.x, drawY, r, 0, Math.PI * 2);
  ctx.fillStyle = ballGrad;
  ctx.fill();
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();
  ctx.restore();
}

export function renderPinballScene(
  ctx: CanvasRenderingContext2D,
  game: PinballGame,
  targetWidth = RENDER_CANVAS_WIDTH,
  targetHeight = TABLE_HEIGHT,
  nowMs = typeof performance !== 'undefined' ? performance.now() : 0,
): void {
  const nowSec = nowMs / 1000;
  ctx.save();
  ctx.clearRect(0, 0, targetWidth, targetHeight);
  ctx.scale(targetWidth / RENDER_CANVAS_WIDTH, targetHeight / TABLE_HEIGHT);

  // 1. Pure black exterior void around trapezoidal 3D Space Cadet cabinet
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, RENDER_CANVAS_WIDTH, TABLE_HEIGHT);

  // 2. Trapezoidal Silver-Gray Outer Cabinet Housing
  const outerCabinet: Vec2[] = [
    { x: 4, y: 4 },
    { x: TABLE_WIDTH - 4, y: 4 },
    { x: TABLE_WIDTH - 2, y: TABLE_HEIGHT - 2 },
    { x: 2, y: TABLE_HEIGHT - 2 },
  ].map(proj);
  drawPolygon(ctx, outerCabinet);
  const cabGrad = ctx.createLinearGradient(0, 0, RENDER_CANVAS_WIDTH, 0);
  cabGrad.addColorStop(0, '#52525b');
  cabGrad.addColorStop(0.05, '#a1a1aa');
  cabGrad.addColorStop(0.95, '#a1a1aa');
  cabGrad.addColorStop(1, '#3f3f46');
  ctx.fillStyle = cabGrad;
  ctx.fill();
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 3. Deep Navy Illustrated Playfield Envelope (clipped to inner cabinet bounds)
  const playfieldPoly: Vec2[] = [
    { x: PLAYFIELD_LEFT - 2, y: 14 },
    { x: PLAYFIELD_RIGHT + 2, y: 14 },
    { x: PLAYFIELD_RIGHT + 2, y: TABLE_HEIGHT - 6 },
    { x: PLAYFIELD_LEFT - 2, y: TABLE_HEIGHT - 6 },
  ].map(proj);
  ctx.save();
  drawPolygon(ctx, playfieldPoly);
  ctx.clip();

  const surfaceGrad = ctx.createRadialGradient(
    px(PLAYFIELD_CENTER_X, 280),
    py(280),
    20,
    px(PLAYFIELD_CENTER_X, 340),
    py(340),
    420,
  );
  surfaceGrad.addColorStop(0, '#18286b');
  surfaceGrad.addColorStop(0.55, '#0e1742');
  surfaceGrad.addColorStop(1, '#070b22');
  ctx.fillStyle = surfaceGrad;
  ctx.fillRect(0, 0, RENDER_CANVAS_WIDTH, TABLE_HEIGHT);

  // Electric lightning veins, rocks, thruster flame, purple starburst crown
  drawLightningNetwork(ctx);
  drawSurfaceArt(ctx, game);

  // Bronze/copper right shooter chute background
  const shooterPoly: Vec2[] = [
    { x: SHOOTER_DIVIDER_X, y: 146 },
    { x: PLAYFIELD_RIGHT + 2, y: 146 },
    { x: PLAYFIELD_RIGHT + 2, y: 660 },
    { x: SHOOTER_DIVIDER_X, y: 660 },
  ].map(proj);
  drawPolygon(ctx, shooterPoly);
  const shGrad = ctx.createLinearGradient(px(SHOOTER_DIVIDER_X, 400), 0, px(PLAYFIELD_RIGHT, 400), 0);
  shGrad.addColorStop(0, '#451a03');
  shGrad.addColorStop(0.5, '#78350f');
  shGrad.addColorStop(1, '#451a03');
  ctx.fillStyle = shGrad;
  ctx.fill();

  // 4. Central Circular Illuminated Target Feature
  drawCenterCircularFeature(ctx, game, nowSec);

  // 5. Upper-Right Curved Dark Metallic / Red Striped Orbit Track Hood (aligned cleanly outside inner wire arc 260,194)
  const orbitLit = game.ramps[1]?.flashTimer ? game.ramps[1].flashTimer > 0 : false;
  ctx.save();
  const orbitOuterPts: Vec2[] = [];
  const orbitInnerPts: Vec2[] = [];
  for (let i = 0; i <= 6; i++) {
    const a = -0.62 + (0.76 * i) / 6;
    orbitInnerPts.push({ x: 260 + Math.cos(a) * 70, y: 194 + Math.sin(a) * 74 });
    orbitOuterPts.push({ x: 260 + Math.cos(a) * 95, y: 194 + Math.sin(a) * 96 });
  }
  const orbitHoodPoly = [...orbitOuterPts, ...orbitInnerPts.reverse()].map(proj);
  drawPolygon(ctx, orbitHoodPoly);
  ctx.fillStyle = '#18181b';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#dc2626';
  ctx.stroke();

  // Red structural ribs + glowing blue step inserts inside curved track
  for (let i = 0; i < 4; i++) {
    const a = -0.5 + i * 0.2;
    const tPt = proj({ x: 260 + Math.cos(a) * 82, y: 194 + Math.sin(a) * 84 });
    ctx.save();
    ctx.translate(tPt.x, tPt.y);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-2, -9, 4, 18);
    if (i < 3) {
      ctx.fillStyle = orbitLit ? '#93c5fd' : '#1d4ed8';
      ctx.fillRect(4, -5, 5, 10);
    }
    ctx.restore();
  }
  ctx.restore();

  // 6. Top 3 Rollover Bulbs & Channel Markers
  for (let i = 0; i < game.rollovers.length; i++) {
    const lane = game.rollovers[i];
    if (!lane) continue;
    const lp = proj(lane);
    const s = perspScale(lane.y);
    const isLit = lane.lit || lane.flashTimer > 0;
    ctx.save();
    ctx.beginPath();
    ctx.arc(lp.x, lp.y, 7.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = isLit ? '#fef08a' : '#713f12';
    if (isLit) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 9;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = isLit ? '#ffffff' : '#1e293b';
    ctx.stroke();
    ctx.restore();
  }

  // 7. Left Outlane Re-Entry Shield Kickback Insert
  const kb = game.kickback;
  const kbp = proj(kb);
  const kbs = perspScale(kb.y);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(kbp.x, kbp.y - 8 * kbs);
  ctx.lineTo(kbp.x + 7 * kbs, kbp.y + 6 * kbs);
  ctx.lineTo(kbp.x - 7 * kbs, kbp.y + 6 * kbs);
  ctx.closePath();
  ctx.fillStyle = kb.flashTimer > 0 ? '#fde047' : kb.active ? '#22c55e' : '#334155';
  ctx.fill();
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // 8. Metallic 3D Walls & Side Rails
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const wall of game.walls) {
    const pa = proj(wall.a);
    const pb = proj(wall.b);
    if (wall.oneWayNormal) {
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = '#cbd5e1';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Shadow + gunmetal edge + silver chrome crest
      ctx.beginPath();
      ctx.moveTo(pa.x + 1.5, pa.y + 2);
      ctx.lineTo(pb.x + 1.5, pb.y + 2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 4.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.restore();

  // 9. 3D Extruded Drop Target Housings (yellow/black housing + illuminated colored face)
  for (const target of game.targets) {
    const pa = proj(target.a);
    const pb = proj(target.b);
    const isLit = target.lit || target.flashTimer > 0;
    const dxOut = target.bank === 'left' ? -5 : 5;
    ctx.save();
    // Striped yellow-black target bracket housing
    drawPolygon(ctx, [
      { x: pa.x + dxOut, y: pa.y - 2 },
      { x: pa.x, y: pa.y - 2 },
      { x: pb.x, y: pb.y + 2 },
      { x: pb.x + dxOut, y: pb.y + 2 },
    ]);
    ctx.fillStyle = '#eab308';
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.lineWidth = 5;
    if (isLit) {
      ctx.strokeStyle = target.flashTimer > 0 ? '#ffffff' : '#fef08a';
      ctx.shadowColor = target.color;
      ctx.shadowBlur = 10;
    } else {
      ctx.strokeStyle = target.color;
    }
    ctx.stroke();
    ctx.restore();
  }

  // 10. Black & Electric-Blue Slingshots with Red Trim
  for (const sling of game.slingshots) {
    const [top, outerBottom, innerBottom] = sling.vertices;
    const pTop = proj(top);
    const pOuter = proj(outerBottom);
    const pInner = proj(innerBottom);
    const flash = sling.flashTimer > 0;

    ctx.save();
    // Cast shadow
    drawPolygon(ctx, [
      { x: pTop.x + 2, y: pTop.y + 4 },
      { x: pOuter.x + 2, y: pOuter.y + 4 },
      { x: pInner.x + 2, y: pInner.y + 4 },
    ]);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.fill();

    // Glossy obsidian housing
    drawPolygon(ctx, [pTop, pOuter, pInner]);
    ctx.fillStyle = flash ? '#1e3a8a' : '#090d16';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#dc2626';
    ctx.stroke();

    // Signature electric-blue lightning arc printed inside slingshot housing
    ctx.beginPath();
    const midX = (pTop.x + pOuter.x + pInner.x) / 3;
    ctx.moveTo(pTop.x + (sling.side === 'left' ? 6 : -6), pTop.y + 18);
    ctx.lineTo(midX + (sling.side === 'left' ? 8 : -8), (pTop.y + pOuter.y) * 0.5);
    ctx.lineTo(midX - (sling.side === 'left' ? 2 : -2), pOuter.y - 18);
    ctx.lineTo(pInner.x + (sling.side === 'left' ? -8 : 8), pInner.y - 6);
    ctx.strokeStyle = flash ? '#e0f2fe' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // 11. Traditional 3D Tiered Red-and-White Attack Pop Bumpers
  for (const bumper of game.bumpers) {
    const bp = proj(bumper);
    const s = perspScale(bumper.y);
    const flashing = bumper.flashTimer > 0;
    const r = bumper.radius * (flashing ? 1.08 : 1) * s;

    ctx.save();
    // Cast shadow on board
    ctx.beginPath();
    ctx.ellipse(bp.x + 3, bp.y + 5, r * 1.05, r * 0.96, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fill();

    // 3D white extruded pedestal cylinder skirt
    ctx.beginPath();
    ctx.ellipse(bp.x, bp.y + 2, r, r * 0.92, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.fill();

    // Crimson red outer scalloped/beveled collar
    ctx.beginPath();
    ctx.ellipse(bp.x, bp.y - 3, r * 0.98, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fillStyle = flashing ? '#fde047' : '#dc2626';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // White bullseye inner tier
    ctx.beginPath();
    ctx.ellipse(bp.x, bp.y - 4, r * 0.68, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Center red/green cap + glossy highlight
    ctx.beginPath();
    ctx.ellipse(bp.x, bp.y - 4.5, r * 0.34, r * 0.31, 0, 0, Math.PI * 2);
    ctx.fillStyle = bumper.id === 'bumper-tr' ? '#16a34a' : '#b91c1c';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bp.x - r * 0.28, bp.y - 4.5 - r * 0.28, r * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fill();

    ctx.restore();
  }

  // 12. Plunger & Coiled Spring Assembly (Right Copper Shooter Track)
  const springTopY = 635 + game.plungerCharge * 8;
  const spTop = proj({ x: 387, y: springTopY });
  const spBot = proj({ x: 387, y: 650 });
  ctx.save();
  ctx.strokeStyle = '#d4d4d8';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    const sy = spTop.y + (spBot.y - spTop.y) * t;
    const sx = spTop.x + (i % 2 === 0 ? -7 : 7);
    if (i === 0) ctx.moveTo(spTop.x, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Classic Space Cadet crimson-tipped plunger striker
  ctx.fillStyle = game.plungerHeld ? '#facc15' : '#dc2626';
  ctx.fillRect(spTop.x - 10, spTop.y - 5, 20, 6);
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 1;
  ctx.strokeRect(spTop.x - 10, spTop.y - 5, 20, 6);
  ctx.restore();

  // 13. Flippers (White top bat + Red rubber rim + Chrome pivot)
  drawTaperedFlipper(ctx, game.flippers.left);
  drawTaperedFlipper(ctx, game.flippers.right);

  // 14. Pinball under ramp OR on top of Elevated Purple Ramp
  if (!game.ball.onRamp) {
    drawPinballSphere(ctx, game);
  }
  drawElevatedPurpleRamp(ctx, game);
  if (game.ball.onRamp) {
    drawPinballSphere(ctx, game);
  }

  // 15. Impact Sparks & Crisp Retro Floating Points
  for (const p of game.particles) {
    const pt = proj(p);
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const ft of game.floatingTexts) {
    const pt = proj(ft);
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = 'bold 11px Tahoma, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
    ctx.strokeText(ft.text, pt.x, pt.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, pt.x, pt.y);
    ctx.restore();
  }

  ctx.restore(); // end playfield clip
  ctx.restore();
}
