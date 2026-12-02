import {
  PLAYFIELD_CENTER_X,
  PLAYFIELD_LEFT,
  PLAYFIELD_RIGHT,
  SHOOTER_DIVIDER_X,
  TABLE_HEIGHT,
  TABLE_WIDTH,
  type PinballGame,
} from './PinballGame';
import type { FlipperState } from './types';

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawTaperedFlipper(ctx: CanvasRenderingContext2D, flipper: FlipperState): void {
  const tipX = flipper.pivot.x + flipper.length * Math.cos(flipper.angle);
  const tipY = flipper.pivot.y + flipper.length * Math.sin(flipper.angle);
  const dx = tipX - flipper.pivot.x;
  const dy = tipY - flipper.pivot.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const r1 = flipper.baseRadius;
  const r2 = flipper.tipRadius;

  ctx.save();
  // Drop shadow
  ctx.beginPath();
  ctx.moveTo(flipper.pivot.x + nx * r1, flipper.pivot.y + ny * r1 + 3);
  ctx.lineTo(tipX + nx * r2, tipY + ny * r2 + 3);
  ctx.arc(tipX, tipY + 3, r2, flipper.angle + Math.PI / 2, flipper.angle - Math.PI / 2, true);
  ctx.lineTo(flipper.pivot.x - nx * r1, flipper.pivot.y - ny * r1 + 3);
  ctx.arc(flipper.pivot.x, flipper.pivot.y + 3, r1, flipper.angle - Math.PI / 2, flipper.angle + Math.PI / 2, true);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fill();

  // Outer rubber bumper jacket
  const bodyGrad = ctx.createLinearGradient(
    flipper.pivot.x,
    flipper.pivot.y - r1,
    tipX,
    tipY + r2,
  );
  bodyGrad.addColorStop(0, '#f8fafc');
  bodyGrad.addColorStop(0.55, '#cbd5e1');
  bodyGrad.addColorStop(1, '#94a3b8');

  ctx.beginPath();
  ctx.moveTo(flipper.pivot.x + nx * r1, flipper.pivot.y + ny * r1);
  ctx.lineTo(tipX + nx * r2, tipY + ny * r2);
  ctx.arc(tipX, tipY, r2, flipper.angle + Math.PI / 2, flipper.angle - Math.PI / 2, true);
  ctx.lineTo(flipper.pivot.x - nx * r1, flipper.pivot.y - ny * r1);
  ctx.arc(flipper.pivot.x, flipper.pivot.y, r1, flipper.angle - Math.PI / 2, flipper.angle + Math.PI / 2, true);
  ctx.closePath();
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = flipper.isPressed ? '#38bdf8' : '#dc2626';
  ctx.stroke();

  // Inner metallic spine
  ctx.beginPath();
  ctx.moveTo(flipper.pivot.x, flipper.pivot.y);
  ctx.lineTo(tipX, tipY);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = flipper.isPressed ? '#0284c7' : '#ef4444';
  ctx.lineCap = 'round';
  ctx.stroke();

  // Pivot screw cap
  ctx.beginPath();
  ctx.arc(flipper.pivot.x, flipper.pivot.y, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

export function renderPinballScene(
  ctx: CanvasRenderingContext2D,
  game: PinballGame,
  canvasWidthPx: number,
  canvasHeightPx: number,
): void {
  const scaleX = canvasWidthPx / TABLE_WIDTH;
  const scaleY = canvasHeightPx / TABLE_HEIGHT;

  ctx.save();
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  // 1. Playfield background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, TABLE_HEIGHT);
  bgGrad.addColorStop(0, '#091436');
  bgGrad.addColorStop(0.5, '#0d1b4a');
  bgGrad.addColorStop(1, '#070f2b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);

  // Playfield subtle cosmic / circuit grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 40; gx < SHOOTER_DIVIDER_X; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 40);
    ctx.lineTo(gx, 620);
    ctx.stroke();
  }
  for (let gy = 80; gy < 620; gy += 45) {
    ctx.beginPath();
    ctx.moveTo(PLAYFIELD_LEFT, gy);
    ctx.lineTo(SHOOTER_DIVIDER_X, gy);
    ctx.stroke();
  }

  // Decorative central XP Pinball crest ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(PLAYFIELD_CENTER_X, 420, 72, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.16)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(PLAYFIELD_CENTER_X, 420, 52, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = 'rgba(147, 197, 253, 0.25)';
  ctx.font = 'bold 13px Tahoma, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPACE CADET XP', PLAYFIELD_CENTER_X, 412);
  ctx.font = 'bold 11px Tahoma, Verdana, sans-serif';
  ctx.fillStyle = 'rgba(251, 191, 36, 0.38)';
  ctx.fillText(`${game.multiplier}X BONUS`, PLAYFIELD_CENTER_X, 430);
  ctx.restore();

  // 2. Shooter lane channel highlight
  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.fillRect(SHOOTER_DIVIDER_X, 156, PLAYFIELD_RIGHT - SHOOTER_DIVIDER_X, 494);

  // Shooter plunger spring assembly at bottom of lane
  const springTopY = 644 + game.plungerCharge * 12;
  const springBottomY = 668;
  ctx.strokeStyle = game.plungerHeld ? '#fde047' : '#94a3b8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  const coils = 5;
  for (let i = 0; i <= coils; i++) {
    const sy = springTopY + ((springBottomY - springTopY) * i) / coils;
    const sx = 387 + (i % 2 === 0 ? -7 : 7);
    if (i === 0) ctx.moveTo(387, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Plunger head plate
  drawRoundedRectPath(ctx, 375, springTopY - 4, 24, 6, 2);
  ctx.fillStyle = game.plungerHeld ? '#facc15' : '#e2e8f0';
  ctx.fill();

  // Charge power bar beside shooter lane
  if (game.phase === 'launching') {
    const barHeight = 68;
    const fillHeight = barHeight * game.plungerCharge;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(398, 572, 5, barHeight);
    ctx.fillStyle = game.plungerCharge > 0.75 ? '#4ade80' : '#facc15';
    ctx.fillRect(398, 572 + (barHeight - fillHeight), 5, fillHeight);
  }

  // 3. Top Rollover Lanes (X, P, ★)
  for (const lane of game.rollovers) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(lane.x, lane.y, lane.radius, 0, Math.PI * 2);
    if (lane.lit || lane.flashTimer > 0) {
      ctx.fillStyle = lane.flashTimer > 0 ? '#fef08a' : '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
    } else {
      ctx.fillStyle = 'rgba(30, 58, 138, 0.7)';
    }
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = lane.lit ? '#bae6fd' : '#475569';
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = lane.lit ? '#0f172a' : '#93c5fd';
    ctx.font = 'bold 12px Tahoma, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lane.label, lane.x, lane.y + 0.5);
    ctx.restore();
  }

  // 4. Static Chrome / Metallic Cabinet Walls
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const wall of game.walls) {
    ctx.beginPath();
    ctx.moveTo(wall.a.x, wall.a.y);
    ctx.lineTo(wall.b.x, wall.b.y);
    if (wall.oneWayNormal) {
      ctx.strokeStyle = '#fbbf24';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2.5;
    } else {
      ctx.strokeStyle = '#60a5fa';
      ctx.setLineDash([]);
      ctx.lineWidth = 4;
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // 5. Spot Target Banks (left 3 + right 2)
  for (const target of game.targets) {
    ctx.save();
    const isLit = target.lit || target.flashTimer > 0;
    ctx.beginPath();
    ctx.moveTo(target.a.x, target.a.y);
    ctx.lineTo(target.b.x, target.b.y);
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    if (isLit) {
      ctx.strokeStyle = target.flashTimer > 0 ? '#fef08a' : '#22d3ee';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
    } else {
      ctx.strokeStyle = target.bank === 'left' ? '#3b82f6' : '#f97316';
    }
    ctx.stroke();
    ctx.restore();
  }

  // 6. Left & Right Slingshots
  for (const sling of game.slingshots) {
    const [top, outerBottom, innerBottom] = sling.vertices;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(outerBottom.x, outerBottom.y);
    ctx.lineTo(innerBottom.x, innerBottom.y);
    ctx.closePath();

    const flash = sling.flashTimer > 0;
    ctx.fillStyle = flash ? '#fb923c' : '#1e3a8a';
    if (flash) {
      ctx.shadowColor = '#fb923c';
      ctx.shadowBlur = 14;
    }
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = flash ? '#fef08a' : '#f97316';
    ctx.stroke();

    // Accent rubber band line along active face
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(innerBottom.x, innerBottom.y);
    ctx.lineWidth = 4;
    ctx.strokeStyle = flash ? '#ffffff' : '#fdba74';
    ctx.stroke();
    ctx.restore();
  }

  // 7. 4 Pop Bumpers with Flash Halo
  for (const bumper of game.bumpers) {
    ctx.save();
    const flashing = bumper.flashTimer > 0;
    const pulseScale = flashing ? 1.1 : 1;
    const r = bumper.radius * pulseScale;

    if (flashing) {
      ctx.beginPath();
      ctx.arc(bumper.x, bumper.y, r + 9, 0, Math.PI * 2);
      ctx.fillStyle = `${bumper.glowColor}55`;
      ctx.fill();
    }

    const bGrad = ctx.createRadialGradient(
      bumper.x - r * 0.3,
      bumper.y - r * 0.3,
      2,
      bumper.x,
      bumper.y,
      r,
    );
    bGrad.addColorStop(0, '#ffffff');
    bGrad.addColorStop(0.35, flashing ? '#fef08a' : bumper.glowColor);
    bGrad.addColorStop(1, bumper.color);

    ctx.beginPath();
    ctx.arc(bumper.x, bumper.y, r, 0, Math.PI * 2);
    ctx.fillStyle = bGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = flashing ? '#ffffff' : '#e2e8f0';
    ctx.stroke();

    // Inner score cap
    ctx.beginPath();
    ctx.arc(bumper.x, bumper.y, r * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px Tahoma, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bumper.label, bumper.x, bumper.y + 0.5);
    ctx.restore();
  }

  // 8. Drain indicator warning line between apron ends
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(154, 656);
  ctx.lineTo(232, 656);
  ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 9. Tapered Flippers
  drawTaperedFlipper(ctx, game.flippers.left);
  drawTaperedFlipper(ctx, game.flippers.right);

  // 10. Steel Pinball (visible in all non-over states, dimmed briefly on ball-lost)
  if (game.phase !== 'game-over') {
    ctx.save();
    const { x, y, radius } = game.ball;

    // Speed motion glint when moving rapidly
    const speed = Math.hypot(game.ball.vx, game.ball.vy);
    if (game.phase === 'playing' && speed > 500) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - game.ball.vx * 0.022, y - game.ball.vy * 0.022);
      ctx.lineWidth = radius * 1.1;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.28)';
      ctx.stroke();
    }

    // Contact drop shadow
    ctx.beginPath();
    ctx.arc(x + 2, y + 3, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fill();

    // Chrome radial shading
    const ballGrad = ctx.createRadialGradient(
      x - radius * 0.35,
      y - radius * 0.35,
      1.5,
      x,
      y,
      radius,
    );
    ballGrad.addColorStop(0, '#ffffff');
    ballGrad.addColorStop(0.35, '#e2e8f0');
    ballGrad.addColorStop(0.8, '#64748b');
    ballGrad.addColorStop(1, '#1e293b');

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = ballGrad;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();
    ctx.restore();
  }

  // 11. Impact Particles & Floating Score Popups
  for (const p of game.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const ft of game.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = '#020617';
    ctx.font = 'bold 12px Tahoma, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();
}
