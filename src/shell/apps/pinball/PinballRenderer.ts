import {
  PLAYFIELD_CENTER_X,
  PLAYFIELD_LEFT,
  PLAYFIELD_RIGHT,
  SHOOTER_DIVIDER_X,
  TABLE_HEIGHT,
  TABLE_WIDTH,
  type PinballGame,
} from './PinballGame';
import type { BumperState, FlipperState, Vec2 } from './types';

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
  // Fine organic branching electric lightning web matching lacquered Space Cadet playfield
  const mainVeins: Vec2[][] = [
    [{ x: 193, y: 398 }, { x: 171, y: 374 }, { x: 158, y: 356 }, { x: 145, y: 332 }, { x: 136, y: 304 }],
    [{ x: 158, y: 356 }, { x: 135, y: 358 }, { x: 118, y: 372 }, { x: 96, y: 392 }, { x: 74, y: 416 }],
    [{ x: 193, y: 398 }, { x: 215, y: 372 }, { x: 238, y: 348 }, { x: 256, y: 324 }, { x: 278, y: 298 }],
    [{ x: 238, y: 348 }, { x: 266, y: 354 }, { x: 292, y: 344 }, { x: 318, y: 360 }, { x: 344, y: 378 }],
    [{ x: 193, y: 398 }, { x: 176, y: 432 }, { x: 164, y: 462 }, { x: 146, y: 492 }, { x: 128, y: 522 }],
    [{ x: 193, y: 398 }, { x: 212, y: 432 }, { x: 226, y: 460 }, { x: 246, y: 490 }, { x: 264, y: 522 }],
    [{ x: 193, y: 398 }, { x: 192, y: 342 }, { x: 186, y: 298 }, { x: 168, y: 268 }, { x: 150, y: 236 }],
    [{ x: 186, y: 298 }, { x: 208, y: 268 }, { x: 228, y: 238 }, { x: 250, y: 204 }, { x: 274, y: 178 }],
    [{ x: 142, y: 186 }, { x: 120, y: 162 }, { x: 102, y: 136 }, { x: 86, y: 114 }],
    [{ x: 218, y: 186 }, { x: 242, y: 158 }, { x: 264, y: 136 }, { x: 288, y: 118 }],
  ];
  const subBranches: Vec2[][] = [
    [{ x: 171, y: 374 }, { x: 184, y: 358 }],
    [{ x: 118, y: 372 }, { x: 108, y: 352 }],
    [{ x: 256, y: 324 }, { x: 244, y: 300 }],
    [{ x: 292, y: 344 }, { x: 304, y: 324 }],
    [{ x: 164, y: 462 }, { x: 180, y: 478 }],
    [{ x: 226, y: 460 }, { x: 210, y: 476 }],
    [{ x: 208, y: 268 }, { x: 226, y: 264 }],
    [{ x: 120, y: 162 }, { x: 138, y: 146 }],
  ];

  for (const pts of mainVeins) {
    drawBoltPolyline(ctx, pts, 2.8, 'rgba(37, 99, 235, 0.28)');
    drawBoltPolyline(ctx, pts, 1.0, 'rgba(96, 165, 250, 0.56)');
  }
  for (const pts of subBranches) {
    drawBoltPolyline(ctx, pts, 0.8, 'rgba(125, 211, 252, 0.36)');
  }
  ctx.restore();
}

function drawSurfaceArt(ctx: CanvasRenderingContext2D, game: PinballGame): void {
  // 1. Cratered space rocks beside upper-right attack zone
  const rocks = [
    { x: 240, y: 260, rx: 13, ry: 10 },
    { x: 264, y: 278, rx: 10, ry: 8 },
    { x: 228, y: 288, rx: 8, ry: 6 },
  ];
  for (const rock of rocks) {
    const p = proj(rock);
    const s = perspScale(rock.y);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rock.rx * s, rock.ry * s * 0.86, 0.25, 0, Math.PI * 2);
    const rGrad = ctx.createRadialGradient(p.x - 2.5, p.y - 2.5, 1, p.x, p.y, rock.rx * s);
    rGrad.addColorStop(0, '#94a3b8');
    rGrad.addColorStop(0.55, '#475569');
    rGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = rGrad;
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }

  // 2. Smooth organic red-orange thruster exhaust plume below upper-right orbit mouth
  ctx.save();
  const fBase = proj({ x: 260, y: 362 });
  const fTip = proj({ x: 326, y: 266 });
  ctx.beginPath();
  ctx.moveTo(fBase.x, fBase.y);
  ctx.bezierCurveTo(px(278, 336), py(336), px(294, 304), py(304), fTip.x, fTip.y);
  ctx.bezierCurveTo(px(334, 294), py(294), px(312, 332), py(332), px(286, 372), py(372));
  ctx.closePath();
  const fGrad = ctx.createLinearGradient(fBase.x, fBase.y, fTip.x, fTip.y);
  fGrad.addColorStop(0, '#7f1d1d');
  fGrad.addColorStop(0.5, '#dc2626');
  fGrad.addColorStop(1, '#fb923c');
  ctx.fillStyle = fGrad;
  ctx.fill();
  ctx.strokeStyle = '#450a0a';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // 3. Purple ramp entrance insert plate + 3 yellow arrow inserts
  ctx.save();
  const rampLightPts: Vec2[] = [
    { x: 146, y: 348 },
    { x: 124, y: 304 },
    { x: 142, y: 296 },
    { x: 162, y: 340 },
  ].map(proj);
  drawPolygon(ctx, rampLightPts);
  ctx.fillStyle = 'rgba(192, 38, 211, 0.72)';
  ctx.fill();
  ctx.strokeStyle = '#e879f9';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  const arrows: Vec2[] = [
    { x: 152, y: 356 },
    { x: 144, y: 334 },
    { x: 136, y: 312 },
  ];
  const rampLit = game.ramps[0]?.flashTimer ? game.ramps[0].flashTimer > 0 : false;
  for (const a of arrows) {
    const p = proj(a);
    const s = perspScale(a.y);
    ctx.beginPath();
    ctx.moveTo(p.x - 4 * s, p.y - 8 * s);
    ctx.lineTo(p.x + 6.5 * s, p.y + 3 * s);
    ctx.lineTo(p.x - 6.5 * s, p.y + 5.5 * s);
    ctx.closePath();
    ctx.fillStyle = rampLit ? '#fef08a' : '#eab308';
    ctx.fill();
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.restore();

  // 4. Lower Playfield Artwork (Authentic subtle low-profile violet starburst between flippers + copper conduits + dark steel aprons)
  ctx.save();

  // Subtle violet starburst glow hugging the flipper gap (y = 548..664, NO oversized crown!)
  const splashPts: Vec2[] = [
    { x: 124, y: 664 },
    { x: 112, y: 602 },
    { x: 138, y: 606 },
    { x: 148, y: 564 },
    { x: 168, y: 584 },
    { x: 178, y: 548 },
    { x: 193, y: 576 },
    { x: 208, y: 548 },
    { x: 218, y: 584 },
    { x: 238, y: 564 },
    { x: 248, y: 606 },
    { x: 274, y: 602 },
    { x: 262, y: 664 },
  ].map(proj);
  drawPolygon(ctx, splashPts);
  const spGrad = ctx.createRadialGradient(px(193, 620), py(620), 6, px(193, 600), py(600), 96);
  spGrad.addColorStop(0, 'rgba(139, 92, 246, 0.72)');
  spGrad.addColorStop(0.6, 'rgba(91, 33, 182, 0.65)');
  spGrad.addColorStop(1, 'rgba(46, 16, 101, 0.45)');
  ctx.fillStyle = spGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Tapered brushed-copper flipper actuator housings behind left & right flippers
  const leftConduit: Vec2[] = [
    { x: 38, y: 536 },
    { x: 116, y: 574 },
    { x: 106, y: 600 },
    { x: 28, y: 558 },
  ].map(proj);
  const rightConduit: Vec2[] = [
    { x: 348, y: 536 },
    { x: 270, y: 574 },
    { x: 280, y: 600 },
    { x: 358, y: 558 },
  ].map(proj);
  for (const cPts of [leftConduit, rightConduit]) {
    drawPolygon(ctx, cPts);
    const cGrad = ctx.createLinearGradient(cPts[0]!.x, cPts[0]!.y, cPts[2]!.x, cPts[2]!.y);
    cGrad.addColorStop(0, '#5c3a28');
    cGrad.addColorStop(0.5, '#8c5a3e');
    cGrad.addColorStop(1, '#45281a');
    ctx.fillStyle = cGrad;
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Dark gunmetal lower-left & lower-right apron plates
  const leftApron: Vec2[] = [
    { x: PLAYFIELD_LEFT - 2, y: 552 },
    { x: 132, y: 660 },
    { x: 132, y: TABLE_HEIGHT },
    { x: PLAYFIELD_LEFT - 2, y: TABLE_HEIGHT },
  ].map(proj);
  const rightApron: Vec2[] = [
    { x: SHOOTER_DIVIDER_X + 2, y: 552 },
    { x: 254, y: 660 },
    { x: 254, y: TABLE_HEIGHT },
    { x: SHOOTER_DIVIDER_X + 2, y: TABLE_HEIGHT },
  ].map(proj);
  for (const aPts of [leftApron, rightApron]) {
    drawPolygon(ctx, aPts);
    ctx.fillStyle = '#18181b';
    ctx.fill();
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Subtle muted crimson corner stencils + down outlane warning triangles
  ctx.fillStyle = 'rgba(153, 27, 27, 0.72)';
  ctx.font = 'bold 8.5px Tahoma, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPACE', px(54, 646), py(646));
  ctx.fillText('CADET', px(326, 646), py(646));

  // Drain center vertical 3-bulb indicator stack
  const spineDots = [
    { y: 598, color: '#22c55e', rim: '#14532d' },
    { y: 616, color: '#eab308', rim: '#713f12' },
    { y: 634, color: '#dc2626', rim: '#450a0a' },
  ];
  for (const d of spineDots) {
    const p = proj({ x: 193, y: d.y });
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = d.color;
    ctx.fill();
    ctx.strokeStyle = d.rim;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  ctx.restore();
}

function drawUpperLeftTargetHousing(ctx: CanvasRenderingContext2D): void {
  // Striped yellow/black 3-target angled mechanical housing flanking the inner-left divider
  ctx.save();
  const pts: Vec2[] = [
    { x: 122, y: 108 },
    { x: 130, y: 104 },
    { x: 152, y: 126 },
    { x: 144, y: 134 },
  ].map(proj);
  drawPolygon(ctx, pts);
  ctx.fillStyle = '#eab308';
  ctx.fill();
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Three crisp dark/red indicator faceplates along angled block
  for (let i = 0; i < 3; i++) {
    const t = 0.2 + i * 0.3;
    const tx = 124 + 22 * t;
    const ty = 109 + 22 * t;
    const tp = proj({ x: tx, y: ty });
    ctx.fillStyle = i === 1 ? '#dc2626' : '#18181b';
    ctx.fillRect(tp.x - 2.5, tp.y - 2.5, 5, 5);
  }
  ctx.restore();
}

function drawCenterCircularFeature(ctx: CanvasRenderingContext2D, game: PinballGame, nowSec: number): void {
  const cx = PLAYFIELD_CENTER_X;
  const cy = 398;
  const p = proj({ x: cx, y: cy });
  const s = perspScale(cy);
  const outerBezelR = 52 * s;
  const innerGlassR = 46 * s;

  ctx.save();

  // Outer recessed dark gunmetal bezel flange
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, outerBezelR, outerBezelR * 0.94, 0, 0, Math.PI * 2);
  const bezelGrad = ctx.createLinearGradient(p.x, p.y - outerBezelR, p.x, p.y + outerBezelR);
  bezelGrad.addColorStop(0, '#090d16');
  bezelGrad.addColorStop(0.5, '#1e293b');
  bezelGrad.addColorStop(1, '#475569');
  ctx.fillStyle = bezelGrad;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#020617';
  ctx.stroke();

  // Translucent illuminated icy-blue center glass disc
  const cGrad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, innerGlassR);
  cGrad.addColorStop(0, '#7dd3fc');
  cGrad.addColorStop(0.38, '#0284c7');
  cGrad.addColorStop(0.8, '#1e3a8a');
  cGrad.addColorStop(1, '#09112b');
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, innerGlassR, innerGlassR * 0.94, 0, 0, Math.PI * 2);
  ctx.fillStyle = cGrad;
  ctx.fill();

  // Subtle interior crackle veins across blue glass lens
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x - 16 * s, p.y - 20 * s);
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x + 18 * s, p.y + 15 * s);
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x - 14 * s, p.y + 18 * s);
  ctx.stroke();

  // Inner concentric ring (8 orange/amber jewel bulbs with recessed sockets)
  const innerLampCount = 8;
  const litInner = Math.min(innerLampCount, game.multiplier);
  for (let i = 0; i < innerLampCount; i++) {
    const ang = -Math.PI / 2 + (Math.PI * 2 * i) / innerLampCount;
    const lx = p.x + Math.cos(ang) * (22.5 * s);
    const ly = p.y + Math.sin(ang) * (22.5 * s * 0.94);
    const active = i < litInner;
    ctx.beginPath();
    ctx.arc(lx, ly, 4.1 * s, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#fbbf24' : '#7c2d12';
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Jewel glint
    ctx.beginPath();
    ctx.arc(lx - 1 * s, ly - 1 * s, 1.1 * s, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#ffffff' : 'rgba(255,255,255,0.28)';
    ctx.fill();
  }

  // Outer concentric ring (16 deep sapphire & ice-white circular jewel bulbs)
  const outerLampCount = 16;
  const missionState = game.getMissionState();
  const progressRatio = missionState.target > 0 ? missionState.progress / missionState.target : 0;
  const litOuter = Math.max(1, Math.round(progressRatio * outerLampCount));
  for (let i = 0; i < outerLampCount; i++) {
    const ang = -Math.PI / 2 + (Math.PI * 2 * i) / outerLampCount;
    const lx = p.x + Math.cos(ang) * (39.5 * s);
    const ly = p.y + Math.sin(ang) * (39.5 * s * 0.94);
    const isStep = i === game.centerRingStep % outerLampCount;
    const isProgress = i < litOuter && game.phase === 'playing';
    const isPulse = game.missionFlashTimer > 0 && Math.floor(nowSec * 10) % 2 === 0;

    ctx.beginPath();
    ctx.arc(lx, ly, 4.2 * s, 0, Math.PI * 2);
    if (isPulse || isStep) {
      ctx.fillStyle = '#e0f2fe';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 5;
    } else if (isProgress) {
      ctx.fillStyle = '#60a5fa';
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = '#1e3a8a';
      ctx.shadowBlur = 0;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Center crimson ruby jewel lens
  ctx.beginPath();
  ctx.arc(p.x, p.y, 5 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#dc2626';
  ctx.fill();
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x - 1.3 * s, p.y - 1.3 * s, 1.4 * s, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fill();

  ctx.restore();
}

function drawPhysicalBumper(ctx: CanvasRenderingContext2D, bumper: BumperState): void {
  const bp = proj(bumper);
  const s = perspScale(bumper.y);
  const flashing = bumper.flashTimer > 0;
  const r = bumper.radius * (flashing ? 1.07 : 1) * s;

  ctx.save();

  // 1. Soft multi-layer contact drop shadow on playfield
  ctx.beginPath();
  ctx.ellipse(bp.x + 3.5, bp.y + 5.5, r * 1.08, r * 0.96, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
  ctx.fill();

  // 2. Raised cylindrical white fluted pedestal skirt
  const baseGrad = ctx.createLinearGradient(bp.x - r, bp.y, bp.x + r, bp.y);
  baseGrad.addColorStop(0, '#f8fafc');
  baseGrad.addColorStop(0.45, '#cbd5e1');
  baseGrad.addColorStop(1, '#475569');
  ctx.beginPath();
  ctx.ellipse(bp.x, bp.y + 2.5, r, r * 0.9, 0, 0, Math.PI * 2);
  ctx.fillStyle = baseGrad;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#1e293b';
  ctx.stroke();

  // 3. Stepped crimson plastic collar (3D thickness top layer)
  const redGrad = ctx.createRadialGradient(bp.x - r * 0.3, bp.y - 5, 2, bp.x, bp.y - 3, r);
  redGrad.addColorStop(0, flashing ? '#fef08a' : '#f87171');
  redGrad.addColorStop(0.55, flashing ? '#facc15' : '#dc2626');
  redGrad.addColorStop(1, '#7f1d1d');
  ctx.beginPath();
  ctx.ellipse(bp.x, bp.y - 3.2, r * 0.96, r * 0.88, 0, 0, Math.PI * 2);
  ctx.fillStyle = redGrad;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#f8fafc';
  ctx.stroke();

  // 4. White glossy inner plateau ring + center crimson/emerald raised dome cap
  ctx.beginPath();
  ctx.ellipse(bp.x, bp.y - 4.2, r * 0.67, r * 0.61, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = '#991b1b';
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(bp.x, bp.y - 4.8, r * 0.35, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fillStyle = bumper.id === 'bumper-tr' ? '#16a34a' : '#b91c1c';
  ctx.fill();
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Directional top-left glossy specular crescent
  ctx.beginPath();
  ctx.ellipse(bp.x - r * 0.22, bp.y - 6.2 - r * 0.14, r * 0.22, r * 0.12, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fill();

  ctx.restore();
}

function drawSmoothPurpleRamp(ctx: CanvasRenderingContext2D, game: PinballGame): void {
  const flashing = game.ramps[0]?.flashTimer ? game.ramps[0].flashTimer > 0 : false;
  ctx.save();

  // Smooth cubic Bezier path defining outer and inner elevated ramp walls matching PURPLE_RAMP_SPINE
  const traceOuter = (offsetX = 0, offsetY = 0) => {
    const p0 = proj({ x: 138, y: 294 });
    ctx.moveTo(p0.x + offsetX, p0.y + offsetY);
    ctx.bezierCurveTo(
      px(128, 224) + offsetX,
      py(224) + offsetY,
      px(64, 200) + offsetX,
      py(200) + offsetY,
      px(32, 238) + offsetX,
      py(238) + offsetY,
    );
    ctx.bezierCurveTo(
      px(18, 258) + offsetX,
      py(258) + offsetY,
      px(22, 344) + offsetX,
      py(344) + offsetY,
      px(26, 404) + offsetX,
      py(404) + offsetY,
    );
    ctx.lineTo(px(46, 448) + offsetX, py(448) + offsetY);
    ctx.lineTo(px(64, 448) + offsetX, py(448) + offsetY);
    ctx.lineTo(px(76, 404) + offsetX, py(404) + offsetY);
    ctx.bezierCurveTo(
      px(78, 342) + offsetX,
      py(342) + offsetY,
      px(72, 274) + offsetX,
      py(274) + offsetY,
      px(68, 262) + offsetX,
      py(262) + offsetY,
    );
    ctx.bezierCurveTo(
      px(78, 254) + offsetX,
      py(254) + offsetY,
      px(98, 274) + offsetX,
      py(274) + offsetY,
      px(108, 304) + offsetX,
      py(304) + offsetY,
    );
    ctx.closePath();
  };

  // 1. Soft elevated drop shadow onto navy lightning surface beneath
  ctx.beginPath();
  traceOuter(7, 10);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.fill();

  // 2. 3D Extruded vertical purple ramp sidewall (y + 6 thickness)
  ctx.beginPath();
  traceOuter(0, 6);
  ctx.fillStyle = '#3b0764';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#1e1b4b';
  ctx.stroke();

  // 3. Smooth translucent purple plastic ramp surface
  ctx.beginPath();
  traceOuter(0, 0);
  const deckGrad = ctx.createLinearGradient(px(22, 214), py(214), px(138, 448), py(448));
  deckGrad.addColorStop(0, flashing ? 'rgba(216, 180, 254, 0.96)' : 'rgba(167, 139, 250, 0.92)');
  deckGrad.addColorStop(0.45, 'rgba(124, 58, 237, 0.92)');
  deckGrad.addColorStop(1, 'rgba(91, 33, 182, 0.95)');
  ctx.fillStyle = deckGrad;
  ctx.fill();

  // Clip smooth curved chevron speed ribs strictly inside smooth purple surface
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 4; i++) {
    const t = -0.95 + i * 0.42;
    const cx = px(82 + Math.cos(t) * 28, 248);
    const cy = py(248 + Math.sin(t) * 26);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t);
    ctx.fillStyle = 'rgba(233, 213, 255, 0.25)';
    ctx.fillRect(-20, -4, 40, 8);
    ctx.restore();
  }
  ctx.restore();

  // 4. Metallic chrome edge guardrails along smooth curved perimeter
  ctx.beginPath();
  traceOuter(0, 0);
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  // 5. Metallic support strut & chrome wire return guide feeding Left Inlane
  ctx.beginPath();
  ctx.moveTo(px(55, 448), py(448));
  ctx.quadraticCurveTo(px(58, 470), py(470), px(64, 492), py(492));
  ctx.strokeStyle = '#52525b';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#e4e4e7';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // 6. Three raised physical mini white-and-cobalt bumper pods + two red relay switches on purple deck
  const miniCaps = [
    { x: 40, y: 344 },
    { x: 65, y: 332 },
    { x: 52, y: 374 },
  ];
  for (const cap of miniCaps) {
    const cp = proj(cap);
    const s = perspScale(cap.y);
    // Cast pod shadow
    ctx.beginPath();
    ctx.arc(cp.x + 2, cp.y + 3, 9.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    // White pod body
    ctx.beginPath();
    ctx.arc(cp.x, cp.y, 9.2 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    // Cobalt cap
    ctx.beginPath();
    ctx.arc(cp.x, cp.y - 1, 5.2 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#1d4ed8';
    ctx.fill();
    // Specular highlight
    ctx.beginPath();
    ctx.arc(cp.x - 1.5, cp.y - 2.5, 1.8 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // Tiny red/silver relay posts at upper purple deck
  for (const rPos of [{ x: 45, y: 304 }, { x: 64, y: 298 }]) {
    const rp = proj(rPos);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(rp.x - 2, rp.y - 4, 4, 8);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(rp.x - 2, rp.y - 4, 4, 8);
  }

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
  // Soft cast drop shadow
  ctx.beginPath();
  ctx.moveTo(pPivot.x + pNx * baseRadius * sb + 3, pPivot.y + pNy * baseRadius * sb + 6);
  ctx.lineTo(pTip.x + pNx * tipRadius * st + 3, pTip.y + pNy * tipRadius * st + 6);
  ctx.arc(pTip.x + 3, pTip.y + 6, tipRadius * st, angle - Math.PI / 2, angle + Math.PI / 2, false);
  ctx.lineTo(pPivot.x - pNx * baseRadius * sb + 3, pPivot.y - pNy * baseRadius * sb + 6);
  ctx.arc(pPivot.x + 3, pPivot.y + 6, baseRadius * sb, angle + Math.PI / 2, angle + (Math.PI * 3) / 2, false);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.fill();

  // Molded crimson-red/purple 3D rubber side skirt
  ctx.beginPath();
  ctx.moveTo(pPivot.x + pNx * baseRadius * sb, pPivot.y + pNy * baseRadius * sb);
  ctx.lineTo(pTip.x + pNx * tipRadius * st, pTip.y + pNy * tipRadius * st);
  ctx.arc(pTip.x, pTip.y, tipRadius * st, angle + Math.PI / 2, angle - Math.PI / 2, true);
  ctx.lineTo(pPivot.x - pNx * baseRadius * sb, pPivot.y - pNy * baseRadius * sb);
  ctx.arc(pPivot.x, pPivot.y, baseRadius * sb, angle - Math.PI / 2, angle + Math.PI / 2, true);
  ctx.closePath();

  const rubGrad = ctx.createLinearGradient(pPivot.x, pPivot.y - 6, pTip.x, pTip.y + 6);
  rubGrad.addColorStop(0, isPressed ? '#ef4444' : '#be123c');
  rubGrad.addColorStop(1, isPressed ? '#f87171' : '#881337');
  ctx.fillStyle = rubGrad;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#fda4af';
  ctx.stroke();

  // Raised ivory/white sculpted plastic top face
  const inB = baseRadius * 0.62 * sb;
  const inT = tipRadius * 0.6 * st;
  ctx.beginPath();
  ctx.moveTo(pPivot.x + pNx * inB, pPivot.y + pNy * inB);
  ctx.lineTo(pTip.x + pNx * inT, pTip.y + pNy * inT);
  ctx.arc(pTip.x, pTip.y, inT, angle + Math.PI / 2, angle - Math.PI / 2, true);
  ctx.lineTo(pPivot.x - pNx * inB, pPivot.y - pNy * inB);
  ctx.arc(pPivot.x, pPivot.y, inB, angle - Math.PI / 2, angle + Math.PI / 2, true);
  ctx.closePath();
  const topGrad = ctx.createLinearGradient(pPivot.x, pPivot.y - 4, pTip.x, pTip.y + 4);
  topGrad.addColorStop(0, '#ffffff');
  topGrad.addColorStop(1, isPressed ? '#f1f5f9' : '#cbd5e1');
  ctx.fillStyle = topGrad;
  ctx.fill();

  // Brushed chrome pivot cap + center screw dot
  ctx.beginPath();
  ctx.arc(pPivot.x, pPivot.y, 4.4 * sb, 0, Math.PI * 2);
  ctx.fillStyle = '#52525b';
  ctx.fill();
  ctx.strokeStyle = '#e4e4e7';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(pPivot.x, pPivot.y, 1.4 * sb, 0, Math.PI * 2);
  ctx.fillStyle = '#18181b';
  ctx.fill();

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

  ctx.beginPath();
  ctx.arc(p.x + 2.5, drawY + (onRamp ? 6 : 3.5), r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
  ctx.fill();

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

  // 1. Solid #000000 black background exterior
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, RENDER_CANVAS_WIDTH, TABLE_HEIGHT);

  // 2. Trapezoidal Brushed-Metallic Outer Cabinet Housing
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

  // 3. Deep Navy Lacquered Playfield Surface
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
    px(PLAYFIELD_CENTER_X, 290),
    py(290),
    24,
    px(PLAYFIELD_CENTER_X, 340),
    py(340),
    420,
  );
  surfaceGrad.addColorStop(0, '#192a70');
  surfaceGrad.addColorStop(0.55, '#0e1845');
  surfaceGrad.addColorStop(1, '#070b22');
  ctx.fillStyle = surfaceGrad;
  ctx.fillRect(0, 0, RENDER_CANVAS_WIDTH, TABLE_HEIGHT);

  // Subtle table glass diagonal sheen
  const glassSheen = ctx.createLinearGradient(px(40, 80), py(80), px(340, 560), py(560));
  glassSheen.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
  glassSheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  glassSheen.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
  ctx.fillStyle = glassSheen;
  ctx.fillRect(0, 0, RENDER_CANVAS_WIDTH, TABLE_HEIGHT);

  // Lightning web, rocks, flames, lower starburst & conduits, aprons
  drawLightningNetwork(ctx);
  drawSurfaceArt(ctx, game);

  // Bronze/copper right shooter chute + notched power strip
  const shooterPoly: Vec2[] = [
    { x: SHOOTER_DIVIDER_X, y: 146 },
    { x: PLAYFIELD_RIGHT + 2, y: 146 },
    { x: PLAYFIELD_RIGHT + 2, y: 660 },
    { x: SHOOTER_DIVIDER_X, y: 660 },
  ].map(proj);
  drawPolygon(ctx, shooterPoly);
  const shGrad = ctx.createLinearGradient(px(SHOOTER_DIVIDER_X, 400), 0, px(PLAYFIELD_RIGHT, 400), 0);
  shGrad.addColorStop(0, '#3f1604');
  shGrad.addColorStop(0.5, '#7c3411');
  shGrad.addColorStop(1, '#361203');
  ctx.fillStyle = shGrad;
  ctx.fill();

  // Calibrated red/amber shooter lane launch groove notches
  for (let n = 0; n < 7; n++) {
    const ny = 588 + n * 7;
    const np = proj({ x: 374, y: ny });
    ctx.fillStyle = game.plungerCharge * 7 > n ? '#facc15' : '#991b1b';
    ctx.fillRect(np.x, np.y, 4, 3);
  }

  // 4. Central Recessed Circular Illuminated Feature
  drawCenterCircularFeature(ctx, game, nowSec);

  // 5. Upper-Right Curved Dark Metallic / Red-Striped Orbit Tunnel Hood
  const orbitLit = game.ramps[1]?.flashTimer ? game.ramps[1].flashTimer > 0 : false;
  ctx.save();
  const orbitOuterPts: Vec2[] = [];
  const orbitInnerPts: Vec2[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = -0.62 + (0.84 * i) / 10;
    orbitInnerPts.push({ x: 260 + Math.cos(a) * 70, y: 194 + Math.sin(a) * 74 });
    orbitOuterPts.push({ x: 260 + Math.cos(a) * 96, y: 194 + Math.sin(a) * 98 });
  }
  const orbitHoodPoly = [...orbitOuterPts, ...orbitInnerPts.reverse()].map(proj);
  // Cast shadow beneath orbit tunnel
  drawPolygon(ctx, orbitHoodPoly.map((p) => ({ x: p.x + 3, y: p.y + 4 })));
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fill();

  drawPolygon(ctx, orbitHoodPoly);
  const hoodGrad = ctx.createLinearGradient(px(280, 120), py(120), px(345, 220), py(220));
  hoodGrad.addColorStop(0, '#27272a');
  hoodGrad.addColorStop(0.5, '#090d16');
  hoodGrad.addColorStop(1, '#3f3f46');
  ctx.fillStyle = hoodGrad;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#dc2626';
  ctx.stroke();

  // Crimson cross-braces + sapphire/amber step lenses along orbit tunnel
  for (let i = 0; i < 4; i++) {
    const a = -0.48 + i * 0.22;
    const tPt = proj({ x: 260 + Math.cos(a) * 83, y: 194 + Math.sin(a) * 86 });
    ctx.save();
    ctx.translate(tPt.x, tPt.y);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-2, -10, 4, 20);
    if (i < 3) {
      ctx.fillStyle = orbitLit ? '#93c5fd' : '#1d4ed8';
      ctx.fillRect(4, -5, 5, 10);
    }
    ctx.restore();
  }
  ctx.restore();

  // 6. Top 3 Rollover Bulbs & Molded Red/Silver Fin Channels
  for (let i = 0; i < game.rollovers.length; i++) {
    const lane = game.rollovers[i];
    if (!lane) continue;
    const lp = proj(lane);
    const s = perspScale(lane.y);
    const isLit = lane.lit || lane.flashTimer > 0;
    ctx.save();
    ctx.beginPath();
    ctx.arc(lp.x, lp.y, 7 * s, 0, Math.PI * 2);
    ctx.fillStyle = isLit ? '#fef08a' : '#713f12';
    if (isLit) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 9;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = isLit ? '#ffffff' : '#090d16';
    ctx.stroke();
    ctx.restore();
  }

  // 7. Outlane Slot Indicators + Left Outlane Re-Entry Shield Triangle
  const kb = game.kickback;
  const kbp = proj(kb);
  const kbs = perspScale(kb.y);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(kbp.x, kbp.y - 8 * kbs);
  ctx.lineTo(kbp.x + 6.5 * kbs, kbp.y + 6 * kbs);
  ctx.lineTo(kbp.x - 6.5 * kbs, kbp.y + 6 * kbs);
  ctx.closePath();
  ctx.fillStyle = kb.flashTimer > 0 ? '#fde047' : kb.active ? '#22c55e' : '#334155';
  ctx.fill();
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Right outlane warning bulb
  const rOutP = proj({ x: 353, y: 506 });
  ctx.beginPath();
  ctx.moveTo(rOutP.x, rOutP.y - 7 * kbs);
  ctx.lineTo(rOutP.x + 6 * kbs, rOutP.y + 5 * kbs);
  ctx.lineTo(rOutP.x - 6 * kbs, rOutP.y + 5 * kbs);
  ctx.closePath();
  ctx.fillStyle = '#eab308';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 8. 3D Layered Brushed-Chrome Metallic Walls & Rails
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
      ctx.beginPath();
      ctx.moveTo(pa.x + 1.8, pa.y + 2.5);
      ctx.lineTo(pb.x + 1.8, pb.y + 2.5);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.58)';
      ctx.lineWidth = 5.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 4.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pa.x - 0.5, pa.y - 0.5);
      ctx.lineTo(pb.x - 0.5, pb.y - 0.5);
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 1.9;
      ctx.stroke();
    }
  }
  ctx.restore();

  // Upper-Left Angled Drop-Target Physical Housing
  drawUpperLeftTargetHousing(ctx);

  // 9. Layered Striped Drop-Target Banks
  for (const target of game.targets) {
    const pa = proj(target.a);
    const pb = proj(target.b);
    const isLit = target.lit || target.flashTimer > 0;
    const dxOut = target.bank === 'left' ? -5.5 : 5.5;
    ctx.save();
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
    ctx.lineWidth = 4.8;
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

  // 10. Layered Physical Slingshot Assemblies (shadow, red rubber ring, chrome frame, electric-blue core, 3 steel posts)
  for (const sling of game.slingshots) {
    const [top, outerBottom, innerBottom] = sling.vertices;
    const pTop = proj(top);
    const pOuter = proj(outerBottom);
    const pInner = proj(innerBottom);
    const flash = sling.flashTimer > 0;

    ctx.save();
    // Cast contact shadow
    drawPolygon(ctx, [
      { x: pTop.x + 2.5, y: pTop.y + 4.5 },
      { x: pOuter.x + 2.5, y: pOuter.y + 4.5 },
      { x: pInner.x + 2.5, y: pInner.y + 4.5 },
    ]);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
    ctx.fill();

    // Thick crimson outer rubber band
    drawPolygon(ctx, [pTop, pOuter, pInner]);
    ctx.fillStyle = flash ? '#1e3a8a' : '#090d16';
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4.8;
    ctx.strokeStyle = '#b91c1c';
    ctx.stroke();

    // Brushed metallic inner trim bezel
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();

    // Signature electric cyan-white lightning bolt inside glossy dark housing
    ctx.beginPath();
    const midX = (pTop.x + pOuter.x + pInner.x) / 3;
    ctx.moveTo(pTop.x + (sling.side === 'left' ? 5 : -5), pTop.y + 20);
    ctx.lineTo(midX + (sling.side === 'left' ? 7 : -7), (pTop.y + pOuter.y) * 0.5);
    ctx.lineTo(midX - (sling.side === 'left' ? 2 : -2), pOuter.y - 18);
    ctx.lineTo(pInner.x + (sling.side === 'left' ? -8 : 8), pInner.y - 7);
    ctx.strokeStyle = flash ? '#e0f2fe' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Reflective steel mounting corner posts
    for (const post of [pTop, pOuter, pInner]) {
      ctx.beginPath();
      ctx.arc(post.x, post.y, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  // 11. Physical 3D Tiered Pop Bumpers (aligned strictly to bumper physics coordinates)
  for (const bumper of game.bumpers) {
    drawPhysicalBumper(ctx, bumper);
  }

  // 12. Plunger Rod, Helical Spring & Crimson Striker Cap
  const springTopY = 635 + game.plungerCharge * 8;
  const spTop = proj({ x: 387, y: springTopY });
  const spBot = proj({ x: 387, y: 652 });
  ctx.save();
  // Vertical plunger steel rod
  ctx.strokeStyle = '#71717a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(spTop.x, spTop.y);
  ctx.lineTo(spBot.x, spBot.y + 6);
  ctx.stroke();

  // Tightly coiled chrome helical spring
  ctx.strokeStyle = '#e4e4e7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const sy = spTop.y + (spBot.y - spTop.y) * t;
    const sx = spTop.x + (i % 2 === 0 ? -7.5 : 7.5);
    if (i === 0) ctx.moveTo(spTop.x, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Beveled crimson & chrome striker plate
  ctx.fillStyle = game.plungerHeld ? '#facc15' : '#dc2626';
  ctx.fillRect(spTop.x - 10, spTop.y - 5, 20, 6);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.strokeRect(spTop.x - 10, spTop.y - 5, 20, 6);
  ctx.restore();

  // 13. Flippers
  drawTaperedFlipper(ctx, game.flippers.left);
  drawTaperedFlipper(ctx, game.flippers.right);

  // 14. Pinball & Elevated Bezier Purple Ramp
  if (!game.ball.onRamp) {
    drawPinballSphere(ctx, game);
  }
  drawSmoothPurpleRamp(ctx, game);
  if (game.ball.onRamp) {
    drawPinballSphere(ctx, game);
  }

  // 15. Impact Sparks & Crisp Score Popups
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
