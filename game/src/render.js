// render.js — draws the garden itself: sky, grass, fence, soil plots and the
// crops growing in them at every stage, plus the gardener holding the
// watering can. All art is drawn with canvas paths — no image files.

import { CROP_BY_ID, PLOT_COLS, PLOT_ROWS, SEASONS } from './config.js';

// Garden geometry, shared with input.js (hit testing) and hud.js (layout).
export const GARDEN = { x: 28, y: 92, plot: 118, gap: 10 };
export const GARDEN_W = PLOT_COLS * (GARDEN.plot + GARDEN.gap) + GARDEN.gap;
export const GARDEN_H = PLOT_ROWS * (GARDEN.plot + GARDEN.gap) + GARDEN.gap;

export function plotRect(col, row) {
  return {
    x: GARDEN.x + GARDEN.gap + col * (GARDEN.plot + GARDEN.gap),
    y: GARDEN.y + GARDEN.gap + row * (GARDEN.plot + GARDEN.gap),
    w: GARDEN.plot,
    h: GARDEN.plot,
  };
}

export function plotAtPoint(px, py) {
  if (px < GARDEN.x || py < GARDEN.y) return -1;
  const col = Math.floor((px - GARDEN.x - GARDEN.gap) / (GARDEN.plot + GARDEN.gap));
  const row = Math.floor((py - GARDEN.y - GARDEN.gap) / (GARDEN.plot + GARDEN.gap));
  if (col < 0 || col >= PLOT_COLS || row < 0 || row >= PLOT_ROWS) return -1;
  const r = plotRect(col, row);
  if (px > r.x + r.w || py > r.y + r.h) return -1;
  return row * PLOT_COLS + col;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.55, size * 0.42, size * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop plant, drawn at the centre (cx, cy) of its plot at a given stage.
// Stage 0 seed, 1 sprout, 2 leafy, 3 buds, 4 ripe with fruit.
export function drawCrop(ctx, crop, stage, cx, cy, wilted, t) {
  const s = wilted ? 0.75 : 1;
  ctx.save();
  ctx.translate(cx, cy + 26 * s);
  ctx.scale(s, s);
  const bob = wilted ? 0 : Math.sin(t * 2 + cx) * 1.5;
  ctx.translate(0, bob);
  if (stage === 0) {
    // Three seeds in a row on the soil.
    ctx.fillStyle = '#5a3a22';
    for (const dx of [-14, 0, 14]) ellipse(ctx, dx, 0, 4, 3);
    ctx.restore();
    return;
  }
  // Stem.
  ctx.strokeStyle = wilted ? '#8a7a4a' : crop.stem;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const height = stage === 1 ? 16 : stage === 2 ? 30 : stage === 3 ? 42 : 48;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(wilted ? 14 : 4, -height * 0.5, wilted ? 18 : 0, -height);
  ctx.stroke();
  const topY = -height;
  if (stage === 1) {
    leaf(ctx, -6, -8, 9, -0.7, crop.leaf);
    leaf(ctx, 6, -10, 9, 0.7, crop.leaf);
  } else {
    leaf(ctx, -12, -height * 0.45, 15, -0.9, crop.leaf);
    leaf(ctx, 12, -height * 0.6, 15, 0.9, crop.leaf);
    leaf(ctx, -8, -height * 0.75, 12, -0.5, crop.leaf);
    leaf(ctx, 9, -height * 0.8, 12, 0.5, crop.leaf);
  }
  if (stage >= 3) {
    // Buds: small pale flowers.
    ctx.fillStyle = '#fff8e0';
    for (const [dx, dy] of [[-10, topY + 6], [10, topY + 2], [0, topY - 4]]) {
      ellipse(ctx, dx, dy, 4, 4);
    }
  }
  if (stage >= 4) {
    // Fruit, shaped per crop so each is recognisable at a glance.
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'pumpkin') {
      ellipse(ctx, -8, topY + 14, 16, 13);
      ellipse(ctx, 8, topY + 14, 16, 13);
      ellipse(ctx, 0, topY + 12, 17, 14);
      ctx.strokeStyle = '#c96a00';
      ctx.lineWidth = 2;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(dx, topY + 2);
        ctx.quadraticCurveTo(dx - 3, topY + 14, dx, topY + 26);
        ctx.stroke();
      }
    } else if (crop.id === 'corn') {
      ctx.save();
      ctx.translate(0, topY - 6);
      ctx.fillStyle = '#f7d117';
      roundRect(ctx, -9, -2, 18, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#c9a227';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(-7, 4 + i * 9, 14, 2);
      }
      ctx.fillStyle = '#7fae4e';
      ctx.beginPath();
      ctx.moveTo(-9, 26);
      ctx.quadraticCurveTo(-22, 12, -14, 2);
      ctx.quadraticCurveTo(-8, 12, -9, 26);
      ctx.fill();
      ctx.restore();
    } else if (crop.id === 'sunflower') {
      ctx.save();
      ctx.translate(0, topY - 2);
      ctx.fillStyle = '#f2b705';
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i / 8) * Math.PI * 2);
        ctx.beginPath();
        ctx.ellipse(0, -15, 5, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#6b4423';
      ellipse(ctx, 0, 0, 10, 10);
      ctx.restore();
    } else if (crop.id === 'carrot') {
      // Carrot shoulders: plump orange domes peeking out of the soil.
      ctx.fillStyle = '#ef7d1a';
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.ellipse(dx, 2, 10, 8, 0, Math.PI, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(dx, 2, 10, 8, 0, 0, Math.PI);
        ctx.fill();
      }
      ctx.fillStyle = '#d96a08';
      for (const dx of [-14, 0, 14]) {
        ctx.fillRect(dx - 7, 1, 14, 2);
      }
    } else {
      // Tomato / strawberry: round fruit hanging from the plant.
      for (const [dx, dy, r] of [[-13, topY + 12, 8], [11, topY + 16, 8], [0, topY + 24, 9]]) {
        ellipse(ctx, dx, dy, r, r);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ellipse(ctx, dx - 2.5, dy - 2.5, 2.5, 2.5);
        ctx.fillStyle = crop.fruit;
      }
      if (crop.id === 'strawberry') {
        ctx.fillStyle = '#ffd34d';
        for (const [dx, dy] of [[-13, topY + 12], [11, topY + 16], [0, topY + 24]]) {
          ctx.fillRect(dx - 1, dy - 1, 2, 2);
        }
      }
    }
  }
  ctx.restore();
}

function drawWeed(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy + 20);
  ctx.strokeStyle = '#4a7a2e';
  ctx.lineWidth = 3;
  for (const a of [-0.8, -0.3, 0.2, 0.7]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.sin(a) * 12, -16, Math.sin(a) * 22, -26 - Math.sin(t + cx) * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPest(ctx, cx, cy, t) {
  const x = cx + Math.sin(t * 3 + cy) * 10;
  ctx.save();
  ctx.translate(x, cy + 8);
  ctx.fillStyle = '#5b3a8c';
  ellipse(ctx, 0, 0, 9, 7);
  ctx.fillStyle = '#fff';
  ellipse(ctx, -3, -2, 2, 2);
  ellipse(ctx, 3, -2, 2, 2);
  ctx.fillStyle = '#222';
  ctx.fillRect(-4, -3, 2, 2);
  ctx.fillRect(2, -3, 2, 2);
  ctx.strokeStyle = '#5b3a8c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(-13, -11);
  ctx.moveTo(8, -6);
  ctx.lineTo(13, -11);
  ctx.stroke();
  ctx.restore();
}

// The gardener stands at the foot of the beds, watering can in hand.
export function drawGardener(ctx, x, y, selected, t) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(t * 1.4) * 2;
  // Legs.
  ctx.fillStyle = '#4a5d8a';
  ctx.fillRect(-12, -34, 9, 34);
  ctx.fillRect(3, -34, 9, 34);
  // Body: apron over shirt.
  ctx.fillStyle = '#3f7d4e';
  roundRect(ctx, -20, -78, 40, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#f4e3c2';
  roundRect(ctx, -20, -78, 40, 14, 8);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c79b';
  ellipse(ctx, 0, -88, 13, 13);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(0, -96, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -112, 24, 16);
  ctx.fillStyle = '#c98a2e';
  ctx.fillRect(-12, -100, 24, 4);
  // Arm + watering can, tilted as if mid-pour.
  ctx.save();
  ctx.translate(16, -66 + sway * 0.4);
  ctx.rotate(0.25 + Math.sin(t * 1.4) * 0.04);
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 6);
  ctx.stroke();
  // Can body.
  ctx.fillStyle = '#5b8fd6';
  roundRect(ctx, 10, -8, 30, 26, 7);
  ctx.fill();
  ctx.fillStyle = '#3f6fb0';
  ctx.fillRect(10, 12, 30, 6);
  // Spout with rose head.
  ctx.fillStyle = '#5b8fd6';
  ctx.beginPath();
  ctx.moveTo(38, 2);
  ctx.lineTo(56, -8);
  ctx.lineTo(56, 2);
  ctx.lineTo(38, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fb3e8';
  ellipse(ctx, 57, -6, 5, 7);
  // Water drops falling from the rose when the can is the active tool.
  if (selected === 'can') {
    ctx.fillStyle = '#7cc4f0';
    const dropY = ((t * 60) % 26) + 4;
    for (const [dx, dy] of [[0, dropY], [6, dropY + 12], [-4, dropY + 22]]) {
      ctx.beginPath();
      ctx.ellipse(57 + dx, dy, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.restore();
}

export function drawGarden(ctx, state, hoverPlot, t) {
  const season = SEASONS[state.day <= 28 ? Math.min(3, Math.floor((state.day - 1) / 7)) : 3];
  // Grass field.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 76, 800, 560);
  ctx.fillStyle = season.grassDark;
  for (let i = 0; i < 24; i++) {
    const gx = (i * 137) % 780;
    const gy = 90 + Math.floor(i / 6) * 88;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 8, gy - 12);
    ctx.lineTo(gx + 16, gy);
    ctx.closePath();
    ctx.fill();
  }
  // Fence around the beds.
  ctx.fillStyle = '#a97c50';
  ctx.fillRect(GARDEN.x - 8, GARDEN.y - 8, GARDEN_W + 16, 8);
  ctx.fillRect(GARDEN.x - 8, GARDEN.y + GARDEN_H, GARDEN_W + 16, 8);
  ctx.fillRect(GARDEN.x - 8, GARDEN.y - 8, 8, GARDEN_H + 16);
  ctx.fillRect(GARDEN.x + GARDEN_W, GARDEN.y - 8, 8, GARDEN_H + 16);
  ctx.fillStyle = '#c49a6c';
  for (let x = GARDEN.x + 40; x < GARDEN.x + GARDEN_W; x += 90) {
    ctx.fillRect(x, GARDEN.y - 14, 10, 20);
    ctx.fillRect(x, GARDEN.y + GARDEN_H - 6, 10, 20);
  }

  state.plots.forEach((plot, i) => {
    const col = i % PLOT_COLS;
    const row = Math.floor(i / PLOT_COLS);
    const r = plotRect(col, row);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    // Soil: darker when wet, pale when dry.
    const wet = plot.water / 100;
    ctx.fillStyle = plot.tilled
      ? `rgb(${Math.round(138 - wet * 52)},${Math.round(90 - wet * 34)},${Math.round(51 - wet * 18)})`
      : '#6f8f4f';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    if (plot.tilled) {
      // Furrow lines.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3;
      for (let fy = r.y + 22; fy < r.y + r.h - 8; fy += 18) {
        ctx.beginPath();
        ctx.moveTo(r.x + 10, fy);
        ctx.lineTo(r.x + r.w - 10, fy);
        ctx.stroke();
      }
      // Water sheen when soaked.
      if (wet > 0.55) {
        ctx.fillStyle = 'rgba(124,196,240,0.25)';
        roundRect(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 10);
        ctx.fill();
      }
    } else {
      // Untilled grass tufts.
      ctx.strokeStyle = '#557f3a';
      ctx.lineWidth = 2;
      for (const [dx, dy] of [[-30, -20], [20, -28], [34, 18], [-24, 26]]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx, cy + dy);
        ctx.lineTo(cx + dx - 3, cy + dy - 10);
        ctx.moveTo(cx + dx, cy + dy);
        ctx.lineTo(cx + dx + 3, cy + dy - 10);
        ctx.stroke();
      }
    }
    if (plot.crop) {
      drawCrop(ctx, CROP_BY_ID[plot.crop], plot.stage, cx, cy - 6, plot.wilted, t);
    }
    if (plot.weed) drawWeed(ctx, cx + 26, cy + 6, t);
    if (plot.pest) drawPest(ctx, cx - 20, cy - 10, t);
    // Dry-soil warning droplet.
    if (plot.crop && plot.water <= 0 && !plot.wilted) {
      ctx.fillStyle = '#ff5a3c';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💧', cx + 44, cy - 38);
    }
    if (plot.wilted) {
      ctx.fillStyle = 'rgba(120,60,20,0.85)';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WILTED', cx, cy - 44);
    }
    if (plot.crop && plot.stage >= 4) {
      // Ripe glow so ready crops are obvious.
      ctx.strokeStyle = `rgba(255,215,0,${0.5 + Math.sin(t * 4) * 0.3})`;
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
      ctx.stroke();
    }
    // Hover highlight.
    if (hoverPlot === i) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
      ctx.stroke();
    }
  });

  // Floating "+1 Tomato" popups.
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    const r = plotRect(f.col, f.row);
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(f.text, r.x + r.w / 2, r.y + 20 - (1 - f.life) * 30);
    ctx.globalAlpha = 1;
  }
}
