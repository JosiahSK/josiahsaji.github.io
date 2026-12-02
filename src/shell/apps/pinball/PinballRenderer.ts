import {
  PLAYFIELD_CENTER_X,
  PLAYFIELD_LEFT,
  PLAYFIELD_RIGHT,
  SHOOTER_DIVIDER_X,
  SPACE_CADET_MISSIONS,
  TABLE_HEIGHT,
  TABLE_WIDTH,
  type PinballGame,
} from './PinballGame';
import type { FlipperState } from './types';

interface StarSpec {
  x: number;
  y: number;
  r: number;
  alpha: number;
  tint: string;
}

const SPACE_STARS: StarSpec[] = Array.from({ length: 78 }, (_, idx) => {
  const x = ((idx * 107 + 29) % 344) + 20;
  const y = ((idx * 151 + 43) % 588) + 22;
  const r = idx % 7 === 0 ? 1.85 : idx % 3 === 0 ? 1.3 : 0.85;
  const alpha = idx % 5 === 0 ? 0.85 : 0.45 + (idx % 4) * 0.1;
  const tint = idx % 9 === 0 ? '#bae6fd' : idx % 11 === 0 ? '#fde68a' : '#f8fafc';
  return { x, y, r, alpha, tint };
});

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawChevronArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
): void {
  ctx.beginPath();
  ctx.moveTo(x - width / 2, y + height / 2);
  ctx.lineTo(x, y - height / 2);
  ctx.lineTo(x + width / 2, y + height / 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawTaperedFlipper(ctx: CanvasRenderingContext2D, flipper: FlipperState): void {
  const { pivot, length, baseRadius, tipRadius, angle, isPressed } = flipper;
  const tipX = pivot.x + length * Math.cos(angle);
  const tipY = pivot.y + length * Math.sin(angle);
  const nx = -Math.sin(angle);
  const ny = Math.cos(angle);

  ctx.save();
  // Drop shadow on playfield
  ctx.beginPath();
  ctx.arc(pivot.x + 2, pivot.y + 4, baseRadius, angle + Math.PI / 2, angle + (Math.PI * 3) / 2);
  ctx.arc(tipX + 2, tipY + 4, tipRadius, angle - Math.PI / 2, angle + Math.PI / 2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fill();

  // Classic Space Cadet outer red rubber skirt
  ctx.beginPath();
  ctx.moveTo(pivot.x + nx * baseRadius, pivot.y + ny * baseRadius);
  ctx.lineTo(tipX + nx * tipRadius, tipY + ny * tipRadius);
  ctx.arc(tipX, tipY, tipRadius, angle + Math.PI / 2, angle - Math.PI / 2, true);
  ctx.lineTo(pivot.x - nx * baseRadius, pivot.y - ny * baseRadius);
  ctx.arc(pivot.x, pivot.y, baseRadius, angle - Math.PI / 2, angle + Math.PI / 2, true);
  ctx.closePath();

  const rubberGrad = ctx.createLinearGradient(pivot.x, pivot.y - 10, tipX, tipY + 10);
  rubberGrad.addColorStop(0, isPressed ? '#ef4444' : '#dc2626');
  rubberGrad.addColorStop(1, isPressed ? '#f87171' : '#991b1b');
  ctx.fillStyle = rubberGrad;
  ctx.fill();

  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#fca5a5';
  ctx.stroke();

  // Classic bright silver/ivory top plastic bat core
  const innerBaseR = baseRadius * 0.62;
  const innerTipR = tipRadius * 0.6;
  ctx.beginPath();
  ctx.moveTo(pivot.x + nx * innerBaseR, pivot.y + ny * innerBaseR);
  ctx.lineTo(tipX + nx * innerTipR, tipY + ny * innerTipR);
  ctx.arc(tipX, tipY, innerTipR, angle + Math.PI / 2, angle - Math.PI / 2, true);
  ctx.lineTo(pivot.x - nx * innerBaseR, pivot.y - ny * innerBaseR);
  ctx.arc(pivot.x, pivot.y, innerBaseR, angle - Math.PI / 2, angle + Math.PI / 2, true);
  ctx.closePath();
  ctx.fillStyle = isPressed ? '#ffffff' : '#e2e8f0';
  ctx.fill();

  // Metallic pivot cap
  ctx.beginPath();
  ctx.arc(pivot.x, pivot.y, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = '#475569';
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

function drawSaturnMissionDial(
  ctx: CanvasRenderingContext2D,
  game: PinballGame,
  nowSec: number,
): void {
  const cx = PLAYFIELD_CENTER_X;
  const cy = 434;

  ctx.save();

  // Deep painted emblem plate
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  const dialGrad = ctx.createRadialGradient(cx, cy - 12, 8, cx, cy, 58);
  dialGrad.addColorStop(0, 'rgba(30, 58, 138, 0.58)');
  dialGrad.addColorStop(0.7, 'rgba(15, 23, 66, 0.72)');
  dialGrad.addColorStop(1, 'rgba(7, 13, 38, 0.85)');
  ctx.fillStyle = dialGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = game.missionFlashTimer > 0 ? '#fde047' : '#3b82f6';
  ctx.stroke();

  // Tilted planetary rings (behind + across planet)
  ctx.save();
  ctx.translate(cx, cy - 6);
  ctx.rotate(-0.26);
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 13, 0, Math.PI, Math.PI * 2);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
  ctx.stroke();
  ctx.restore();

  // Cosmic Space Cadet Planet Sphere
  const planetGrad = ctx.createRadialGradient(cx - 8, cy - 14, 3, cx, cy - 6, 22);
  planetGrad.addColorStop(0, '#93c5fd');
  planetGrad.addColorStop(0.45, '#2563eb');
  planetGrad.addColorStop(0.85, '#1e1b4b');
  planetGrad.addColorStop(1, '#090d26');
  ctx.beginPath();
  ctx.arc(cx, cy - 6, 21, 0, Math.PI * 2);
  ctx.fillStyle = planetGrad;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
  ctx.stroke();

  // Foreground ring arc in front of planet
  ctx.save();
  ctx.translate(cx, cy - 6);
  ctx.rotate(-0.26);
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 13, 0, 0, Math.PI);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#facc15';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 38, 10, 0, 0, Math.PI);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#38bdf8';
  ctx.stroke();
  ctx.restore();

  // 6 Classic Mission Status Lamps curving along upper dial arc
  const missionState = game.getMissionState();
  const blinkOn = Math.floor(nowSec * 5) % 2 === 0;
  for (let i = 0; i < SPACE_CADET_MISSIONS.length; i++) {
    const def = SPACE_CADET_MISSIONS[i];
    if (!def) continue;
    const angle = -Math.PI * 0.84 + (i / (SPACE_CADET_MISSIONS.length - 1)) * (Math.PI * 0.68);
    const lx = cx + Math.cos(angle) * 46;
    const ly = cy + Math.sin(angle) * 46;
    const isCompleted = missionState.completedIds.includes(def.id);
    const isActive = missionState.id === def.id;

    ctx.beginPath();
    ctx.arc(lx, ly, 7.5, 0, Math.PI * 2);
    if (isCompleted) {
      ctx.fillStyle = '#22c55e';
    } else if (isActive && blinkOn) {
      ctx.fillStyle = '#facc15';
    } else if (isActive) {
      ctx.fillStyle = '#92400e';
    } else {
      ctx.fillStyle = '#172554';
    }
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = isCompleted || isActive ? '#fef08a' : '#475569';
    ctx.stroke();

    ctx.fillStyle = isCompleted || (isActive && blinkOn) ? '#090d16' : '#93c5fd';
    ctx.font = 'bold 6.5px Tahoma, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(def.shortLabel, lx, ly + 0.5);
  }

  // Multiplier badge centered beneath Saturn
  drawRoundedRectPath(ctx, cx - 34, cy + 25, 68, 18, 4);
  ctx.fillStyle = game.multiplier > 1 ? '#7c2d12' : '#0f172a';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = game.multiplier > 1 ? '#facc15' : '#475569';
  ctx.stroke();

  ctx.fillStyle = game.multiplier > 1 ? '#fde047' : '#cbd5e1';
  ctx.font = 'bold 10px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${game.multiplier}X BONUS`, cx, cy + 34.5);

  ctx.restore();
}

function drawRampsAndBlackHole(
  ctx: CanvasRenderingContext2D,
  game: PinballGame,
  nowSec: number,
): void {
  // 1. Launch Ramp (Upper Left) & Hyperspace Loop (Upper Right) painted lane guides + chevrons
  for (const ramp of game.ramps) {
    const flashing = ramp.flashTimer > 0;
    const laneX = ramp.x;
    ctx.save();

    // Painted track background ribbon
    drawRoundedRectPath(ctx, laneX - 18, 128, 36, 78, 8);
    ctx.fillStyle = flashing ? 'rgba(250, 204, 21, 0.28)' : 'rgba(15, 23, 66, 0.55)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = flashing ? '#fde047' : `${ramp.color}88`;
    ctx.stroke();

    // 3 classic backlit lane chevrons
    for (let c = 0; c < 3; c++) {
      const cy = 190 - c * 18;
      const pulse = Math.floor(nowSec * 4 - c) % 3 === 0;
      const color = flashing ? '#ffffff' : pulse ? ramp.color : `${ramp.color}55`;
      drawChevronArrow(ctx, laneX, cy, 16, 8, color);
    }

    // Ramp gate nameplate
    ctx.fillStyle = flashing ? '#ffffff' : ramp.color;
    ctx.font = 'bold 7.5px Tahoma, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ramp.id === 'launch-ramp' ? 'LAUNCH' : 'HYPER', laneX, 138);
    ctx.restore();
  }

  // 2. Mid-Left Black Hole Vortex
  const bh = game.blackHole;
  ctx.save();
  const bhPulse = bh.captureTimer > 0 || bh.flashTimer > 0;
  const outerGrad = ctx.createRadialGradient(bh.x, bh.y, 2, bh.x, bh.y, bh.radius + 9);
  outerGrad.addColorStop(0, '#020617');
  outerGrad.addColorStop(0.55, bhPulse ? '#a855f7' : '#4c1d95');
  outerGrad.addColorStop(0.85, bhPulse ? '#f0abfc' : '#2e1065');
  outerGrad.addColorStop(1, 'rgba(30, 27, 75, 0)');
  ctx.beginPath();
  ctx.arc(bh.x, bh.y, bh.radius + 9, 0, Math.PI * 2);
  ctx.fillStyle = outerGrad;
  ctx.fill();

  // Swirl ring arcs
  for (let ring = 0; ring < 2; ring++) {
    const start = nowSec * (2.6 + ring * 1.4) + ring * Math.PI;
    ctx.beginPath();
    ctx.arc(bh.x, bh.y, bh.radius - 2 + ring * 4, start, start + Math.PI * 1.15);
    ctx.strokeStyle = bhPulse ? '#fae8ff' : '#c084fc';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(bh.x, bh.y, bh.radius * 0.56, 0, Math.PI * 2);
  ctx.fillStyle = '#030712';
  ctx.fill();
  ctx.strokeStyle = bhPulse ? '#fde047' : '#8b5cf6';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#ddd6fe';
  ctx.font = 'bold 7px Tahoma, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WORMHOLE', bh.x, bh.y + bh.radius + 11);
  ctx.restore();

  // 3. Left Outlane Re-Entry Shield Kickback Insert
  const kb = game.kickback;
  ctx.save();
  ctx.beginPath();
  ctx.arc(kb.x, kb.y, kb.radius - 2, 0, Math.PI * 2);
  if (kb.flashTimer > 0) {
    ctx.fillStyle = '#fde047';
  } else if (kb.active) {
    ctx.fillStyle = Math.floor(nowSec * 3) % 2 === 0 ? '#22c55e' : '#16a34a';
  } else {
    ctx.fillStyle = '#1e293b';
  }
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = kb.active ? '#bbf7d0' : '#475569';
  ctx.stroke();

  drawChevronArrow(ctx, kb.x, kb.y, 11, 7, kb.active ? '#052e16' : '#64748b');

  ctx.fillStyle = kb.active ? '#86efac' : '#64748b';
  ctx.font = 'bold 6.5px Tahoma, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHIELD', kb.x, kb.y - kb.radius - 3);
  ctx.restore();
}

export function renderPinballScene(
  ctx: CanvasRenderingContext2D,
  game: PinballGame,
  targetWidth = TABLE_WIDTH,
  targetHeight = TABLE_HEIGHT,
  nowMs = typeof performance !== 'undefined' ? performance.now() : 0,
): void {
  const nowSec = nowMs / 1000;
  ctx.save();
  ctx.clearRect(0, 0, targetWidth, targetHeight);
  ctx.scale(targetWidth / TABLE_WIDTH, targetHeight / TABLE_HEIGHT);

  // 1. Classic Space Cadet Deep Space Playfield Backdrop
  const bgGrad = ctx.createRadialGradient(PLAYFIELD_CENTER_X, 240, 24, PLAYFIELD_CENTER_X, 340, 460);
  bgGrad.addColorStop(0, '#17256b');
  bgGrad.addColorStop(0.55, '#0b1544');
  bgGrad.addColorStop(1, '#04081d');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);

  // Subtle Space Nebula clouds
  ctx.save();
  const neb1 = ctx.createRadialGradient(118, 220, 8, 118, 220, 125);
  neb1.addColorStop(0, 'rgba(99, 102, 241, 0.24)');
  neb1.addColorStop(1, 'rgba(30, 58, 138, 0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(16, 80, 260, 260);

  const neb2 = ctx.createRadialGradient(272, 340, 8, 272, 340, 110);
  neb2.addColorStop(0, 'rgba(236, 72, 153, 0.14)');
  neb2.addColorStop(1, 'rgba(30, 27, 75, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(130, 210, 240, 250);
  ctx.restore();

  // Twinkling cosmic starfield
  for (let i = 0; i < SPACE_STARS.length; i++) {
    const s = SPACE_STARS[i];
    if (!s) continue;
    const twinkle = 0.72 + 0.28 * Math.sin(nowSec * 1.9 + i * 0.9);
    ctx.fillStyle = s.tint;
    ctx.globalAlpha = s.alpha * twinkle;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Classic Metallic Cabinet Apron & Shooter Housing
  ctx.save();
  const shooterBg = ctx.createLinearGradient(SHOOTER_DIVIDER_X, 0, PLAYFIELD_RIGHT, 0);
  shooterBg.addColorStop(0, '#1e293b');
  shooterBg.addColorStop(0.5, '#0f172a');
  shooterBg.addColorStop(1, '#334155');
  ctx.fillStyle = shooterBg;
  ctx.fillRect(SHOOTER_DIVIDER_X, 156, PLAYFIELD_RIGHT - SHOOTER_DIVIDER_X, TABLE_HEIGHT - 156);

  // Left & Right Brushed Steel Lower Drain Aprons
  ctx.beginPath();
  ctx.moveTo(PLAYFIELD_LEFT, 540);
  ctx.lineTo(132, 656);
  ctx.lineTo(132, TABLE_HEIGHT);
  ctx.lineTo(0, TABLE_HEIGHT);
  ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fillStyle = '#1e293b';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(SHOOTER_DIVIDER_X, 540);
  ctx.lineTo(254, 656);
  ctx.lineTo(254, TABLE_HEIGHT);
  ctx.lineTo(SHOOTER_DIVIDER_X, TABLE_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = '#1e293b';
  ctx.fill();

  // Space Cadet nameplate printed onto left/right apron metal
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 9px Tahoma, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPACE', 58, 634);
  ctx.fillText('CADET', 58, 646);
  ctx.fillText('XP', 316, 634);
  ctx.fillText('PINBALL', 316, 646);
  ctx.restore();

  // Outer silver/indigo cabinet border frame
  drawRoundedRectPath(ctx, 4, 4, TABLE_WIDTH - 8, TABLE_HEIGHT - 8, 12);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 2. Classic Saturn Mission Dial & Ramps & Black Hole Inserts
  drawSaturnMissionDial(ctx, game, nowSec);
  drawRampsAndBlackHole(ctx, game, nowSec);

  // 3. Shooter Spring & Plunger Assembly
  const springTopY = 635 + game.plungerCharge * 8;
  const springBottomY = 650;
  ctx.save();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  const coils = 7;
  for (let i = 0; i <= coils; i++) {
    const t = i / coils;
    const sy = springTopY + (springBottomY - springTopY) * t;
    const sx = i % 2 === 0 ? 378 : 396;
    if (i === 0) ctx.moveTo(387, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Plunger chrome striker plate
  drawRoundedRectPath(ctx, 375, springTopY - 4, 24, 6, 2);
  ctx.fillStyle = game.plungerHeld ? '#facc15' : '#e2e8f0';
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Vertical spring charge gauge
  if (game.phase === 'launching') {
    const barHeight = 68;
    const fillHeight = barHeight * game.plungerCharge;
    ctx.fillStyle = '#020617';
    ctx.fillRect(397, 572, 5, barHeight);
    ctx.fillStyle = game.plungerCharge > 0.72 ? '#22c55e' : '#eab308';
    ctx.fillRect(397, 572 + (barHeight - fillHeight), 5, fillHeight);
  }
  ctx.restore();

  // 4. Top A - B - C Re-Entry Rollover Lanes
  const laneColors = ['#ef4444', '#facc15', '#3b82f6'];
  for (let i = 0; i < game.rollovers.length; i++) {
    const lane = game.rollovers[i];
    if (!lane) continue;
    const baseColor = laneColors[i % laneColors.length] ?? '#3b82f6';
    const isLit = lane.lit || lane.flashTimer > 0;
    ctx.save();
    ctx.beginPath();
    ctx.arc(lane.x, lane.y, lane.radius, 0, Math.PI * 2);
    if (isLit) {
      ctx.fillStyle = lane.flashTimer > 0 ? '#fef08a' : baseColor;
      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 10;
    } else {
      ctx.fillStyle = '#0f172a';
    }
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isLit ? '#fef9c3' : '#64748b';
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = isLit ? '#090d16' : baseColor;
    ctx.font = 'bold 12px Tahoma, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lane.label, lane.x, lane.y + 0.5);
    ctx.restore();
  }

  // 5. Classic Metallic Chrome Playfield Rails & Posts
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const wall of game.walls) {
    ctx.beginPath();
    ctx.moveTo(wall.a.x, wall.a.y);
    ctx.lineTo(wall.b.x, wall.b.y);
    if (wall.oneWayNormal) {
      ctx.strokeStyle = '#facc15';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else {
      ctx.setLineDash([]);
      // Dark steel under-bevel + bright silver chrome highlight
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  ctx.restore();

  // 6. Red / Yellow / Green / Blue Illuminated Spot Targets
  for (const target of game.targets) {
    ctx.save();
    const isLit = target.lit || target.flashTimer > 0;
    ctx.beginPath();
    ctx.moveTo(target.a.x, target.a.y);
    ctx.lineTo(target.b.x, target.b.y);
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    ctx.lineWidth = 5;
    if (isLit) {
      ctx.strokeStyle = target.flashTimer > 0 ? '#ffffff' : '#fde047';
      ctx.shadowColor = target.color;
      ctx.shadowBlur = 11;
    } else {
      ctx.strokeStyle = target.color;
    }
    ctx.stroke();
    ctx.restore();
  }

  // 7. Traditional Space Cadet Red / Gold Slingshots
  for (const sling of game.slingshots) {
    const [top, outerBottom, innerBottom] = sling.vertices;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(outerBottom.x, outerBottom.y);
    ctx.lineTo(innerBottom.x, innerBottom.y);
    ctx.closePath();

    const flash = sling.flashTimer > 0;
    ctx.fillStyle = flash ? '#f59e0b' : '#7f1d1d';
    if (flash) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 12;
    }
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = flash ? '#fef08a' : '#ef4444';
    ctx.stroke();

    // Classic cream/yellow rubber kicker band on active hypotenuse
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(innerBottom.x, innerBottom.y);
    ctx.lineWidth = 4;
    ctx.strokeStyle = flash ? '#ffffff' : '#fde047';
    ctx.stroke();
    ctx.restore();
  }

  // 8. Traditional Space Cadet Attack Pop Bumpers
  for (const bumper of game.bumpers) {
    ctx.save();
    const flashing = bumper.flashTimer > 0;
    const pulseScale = flashing ? 1.1 : 1;
    const r = bumper.radius * pulseScale;

    if (flashing) {
      ctx.beginPath();
      ctx.arc(bumper.x, bumper.y, r + 8, 0, Math.PI * 2);
      ctx.fillStyle = `${bumper.glowColor}55`;
      ctx.fill();
    }

    // Outer metallic bumper skirt ring
    ctx.beginPath();
    ctx.arc(bumper.x, bumper.y, r + 1.5, 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();

    // Glossy translucent dome
    const bGrad = ctx.createRadialGradient(
      bumper.x - r * 0.3,
      bumper.y - r * 0.3,
      2,
      bumper.x,
      bumper.y,
      r,
    );
    bGrad.addColorStop(0, '#ffffff');
    bGrad.addColorStop(0.32, flashing ? '#fef08a' : bumper.glowColor);
    bGrad.addColorStop(1, bumper.color);

    ctx.beginPath();
    ctx.arc(bumper.x, bumper.y, r, 0, Math.PI * 2);
    ctx.fillStyle = bGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = flashing ? '#ffffff' : bumper.rimColor;
    ctx.stroke();

    // Inner score cap emblem
    ctx.beginPath();
    ctx.arc(bumper.x, bumper.y, r * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = '#090d16';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = bumper.rimColor;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 9.5px Tahoma, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bumper.label, bumper.x, bumper.y + 0.5);
    ctx.restore();
  }

  // 9. Drain trough guide
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(154, 656);
  ctx.lineTo(232, 656);
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 10. Classic Red & Silver Tapered Flippers
  drawTaperedFlipper(ctx, game.flippers.left);
  drawTaperedFlipper(ctx, game.flippers.right);

  // 11. Polished Chrome Steel Ball
  if (game.phase !== 'game-over') {
    ctx.save();
    const { x, y, radius } = game.ball;

    const speed = Math.hypot(game.ball.vx, game.ball.vy);
    if (game.phase === 'playing' && speed > 520) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - game.ball.vx * 0.018, y - game.ball.vy * 0.018);
      ctx.lineWidth = radius * 0.95;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
      ctx.stroke();
    }

    // Drop shadow
    ctx.beginPath();
    ctx.arc(x + 2, y + 3, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fill();

    // Brushed steel sphere gradient
    const ballGrad = ctx.createRadialGradient(x - 3.5, y - 3.5, 1.2, x, y, radius);
    ballGrad.addColorStop(0, '#ffffff');
    ballGrad.addColorStop(0.28, '#f1f5f9');
    ballGrad.addColorStop(0.68, '#94a3b8');
    ballGrad.addColorStop(1, '#334155');

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = ballGrad;
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();
    ctx.restore();
  }

  // 12. Impact Sparks
  for (const p of game.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 13. Floating Arcade Score Popups
  for (const ft of game.floatingTexts) {
    const alpha = Math.max(0, ft.life / ft.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 11px Tahoma, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();
}
