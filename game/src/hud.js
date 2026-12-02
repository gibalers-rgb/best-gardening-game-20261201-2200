// hud.js — everything around the garden: the top bar, the season calendar,
// the seed and harvest inventories, the tool toolbar, and the title, help and
// year-end screens. Pure canvas drawing, driven by the same state.

import {
  CROPS,
  CROP_BY_ID,
  DAYS_PER_SEASON,
  GOAL_COINS,
  SEASONS,
  TOOLS,
  YEAR_DAYS,
  seasonOfDay,
  dayInSeason,
} from './config.js';
import { harvestCount, ripeCount, seedCount } from './state.js';

export const PANEL = { x: 824, y: 92, w: 432 };
export const TOOLBAR = { x: 28, y: 664, h: 112 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(255,251,240,0.96)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#d8c9a8';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#5a4632';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 14, y + 22);
  }
}

// --- Top bar -------------------------------------------------------------

export function drawTopBar(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = '#3d6b35';
  ctx.fillRect(0, 0, 1280, 76);
  ctx.fillStyle = '#2c4f27';
  ctx.fillRect(0, 68, 1280, 8);

  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Kebun Empat Musim', 24, 34);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#cfe8b8';
  ctx.fillText('A four-season garden — plant, water, harvest, repeat.', 24, 56);

  // Coins.
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, 560, 14, 150, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#7a5a00';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`🪙 $${state.coins}`, 635, 46);

  // Day + season.
  ctx.fillStyle = season.accent;
  roundRect(ctx, 722, 14, 250, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`${season.icon} Day ${state.day} · ${season.name} ${dayInSeason(state.day)}/7`, 847, 36);
  ctx.font = '12px sans-serif';
  ctx.fillText(state.weather === 'rain' ? '🌧 Rain tonight — free water!' : '☀️ Sunny tonight', 847, 53);

  // Goal progress.
  const pct = Math.min(1, state.earned / GOAL_COINS);
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, 984, 14, 180, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Goal $${GOAL_COINS}: $${state.earned}`, 996, 32);
  ctx.fillStyle = '#e0d4b8';
  roundRect(ctx, 996, 38, 156, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  roundRect(ctx, 996, 38, 156 * pct, 10, 5);
  ctx.fill();

  // Sound toggle.
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, 1176, 14, 48, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = '20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? '🔇' : '🔊', 1200, 46);
}

// --- Right panel ---------------------------------------------------------

// The season calendar: four rows (one per season), seven day cells each.
// The current day is filled in; past days are checked off.
export function drawCalendar(ctx, state) {
  const x = PANEL.x;
  const y = PANEL.y;
  panel(ctx, x, y, PANEL.w, 168, '🗓️ Season Calendar — 28 days');
  SEASONS.forEach((season, si) => {
    const rowY = y + 36 + si * 30;
    ctx.fillStyle = '#5a4632';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${season.icon} ${season.name}`, x + 14, rowY + 13);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNum = si * DAYS_PER_SEASON + d + 1;
      const cx = x + 108 + d * 44;
      const isToday = dayNum === state.day;
      const isPast = dayNum < state.day;
      ctx.fillStyle = isToday ? season.accent : isPast ? '#c9bda0' : '#fff';
      roundRect(ctx, cx, rowY, 38, 22, 6);
      ctx.fill();
      ctx.strokeStyle = isToday ? '#fff' : '#d8c9a8';
      ctx.lineWidth = isToday ? 2.5 : 1;
      ctx.stroke();
      ctx.fillStyle = isToday ? '#fff' : '#5a4632';
      ctx.font = (isToday ? 'bold ' : '') + '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isPast ? '✓' : String(dayNum), cx + 19, rowY + 15);
    }
  });
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  const season = seasonOfDay(state.day);
  const best = CROPS.filter((c) => c.bestSeason === season.id).map((c) => c.name).join(', ');
  ctx.fillText(`In season now: ${best} grow twice as fast.`, x + 14, y + 158);
}

export function drawSeedInventory(ctx, state) {
  const x = PANEL.x;
  const y = PANEL.y + 180;
  panel(ctx, x, y, PANEL.w, 158, `🌱 Seed Inventory — ${seedCount(state)} packets`);
  CROPS.forEach((crop, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = x + 14 + col * 142;
    const cy = y + 36 + row * 58;
    const selected = state.selected === `seed:${crop.id}`;
    ctx.fillStyle = selected ? '#fff3c4' : '#f7efdc';
    roundRect(ctx, cx, cy, 132, 50, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2b705' : '#d8c9a8';
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx + 18, cy + 25, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, cx + 34, cy + 20);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#8a7a5a';
    ctx.fillText(`x${state.seeds[crop.id] ?? 0} · $${crop.seedPrice}`, cx + 34, cy + 37);
    ctx.fillStyle = '#2f7d32';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`[${4 + i}]`, cx + 124, cy + 14);
  });
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a packet, then a tilled plot — or press its number key.', x + 14, y + 148);
}

export function drawHarvestInventory(ctx, state) {
  const x = PANEL.x;
  const y = PANEL.y + 352;
  panel(ctx, x, y, PANEL.w, 128, `🧺 Harvest Basket — ${harvestCount(state)} crops`);
  const held = CROPS.filter((c) => (state.harvest[c.id] ?? 0) > 0);
  if (held.length === 0) {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Nothing harvested yet. Ripe crops glow gold —', x + 14, y + 52);
    ctx.fillText('pick them with the Harvest Gloves [3].', x + 14, y + 72);
  } else {
    held.forEach((crop, i) => {
      const cx = x + 14 + (i % 3) * 142;
      const cy = y + 36 + Math.floor(i / 3) * 34;
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(cx + 10, cy + 8, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5a4632';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${crop.plural} x${state.harvest[crop.id]}`, cx + 24, cy + 13);
    });
  }
  // Sell button.
  const total = CROPS.reduce((s, c) => s + (state.harvest[c.id] ?? 0) * c.sellPrice, 0);
  ctx.fillStyle = total > 0 ? '#2f7d32' : '#b8ab8e';
  roundRect(ctx, x + 14, y + 92, PANEL.w - 28, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(total > 0 ? `Sell all for $${total}  [S]` : 'Sell all  [S]', x + PANEL.w / 2, y + 111);
}

// --- Bottom toolbar ------------------------------------------------------

export function drawToolbar(ctx, state, hoverTool) {
  const { x, y, h } = TOOLBAR;
  panel(ctx, x, y, 776, h, null);
  // Tools.
  TOOLS.forEach((tool, i) => {
    const bx = x + 14 + i * 118;
    const selected = state.selected === tool.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#f7efdc';
    roundRect(ctx, bx, y + 12, 108, 88, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2b705' : '#d8c9a8';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    ctx.font = '30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.id === 'hoe' ? '⛏️' : tool.id === 'can' ? '🚰' : '🧤', bx + 54, y + 50);
    ctx.fillStyle = '#5a4632';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(tool.name, bx + 54, y + 74);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '11px sans-serif';
    ctx.fillText(`[${tool.key}]`, bx + 54, y + 90);
  });
  // Seed quick-pick row (same packets as the panel, for mouse speed).
  CROPS.forEach((crop, i) => {
    const bx = x + 380 + i * 62;
    const selected = state.selected === `seed:${crop.id}`;
    ctx.fillStyle = selected ? '#fff3c4' : '#f7efdc';
    roundRect(ctx, bx, y + 12, 54, 88, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2b705' : '#d8c9a8';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(bx + 27, y + 40, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.name, bx + 27, y + 66);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '11px sans-serif';
    ctx.fillText(`x${state.seeds[crop.id] ?? 0}`, bx + 27, y + 82);
  });
  // (The gardener stands on the grass beside the beds — drawn in main.js.)

  // End Day button, right of the toolbar.
  const ex = x + 790;
  ctx.fillStyle = '#b3541e';
  roundRect(ctx, ex, y, 150, h, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day', ex + 75, y + 46);
  ctx.font = '13px sans-serif';
  ctx.fillText('[E] grow the crops', ex + 75, y + 68);
  ctx.fillText(`${ripeCount(state)} ripe now`, ex + 75, y + 88);

  // Message line under the toolbar.
  ctx.fillStyle = '#3d6b35';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`💬 ${state.message}`, 28, 796);
  const hint = toolHint(state);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(hint, 1256, 796);
}

function toolHint(state) {
  if (state.selected === 'hoe') return 'Hoe: click dry soil to till it · weeds too';
  if (state.selected === 'can') return 'Watering Can: click a plot to soak it [2]';
  if (state.selected === 'gloves') return 'Gloves: click ripe crops to harvest · weeds & pests too';
  if (state.selected.startsWith('seed:')) {
    const crop = CROP_BY_ID[state.selected.slice(5)];
    return `${crop.name} seeds: click a tilled plot to plant · ${crop.blurb}`;
  }
  return 'Click a tool or seed packet, then click a plot';
}

// --- Cursor --------------------------------------------------------------

// The watering can follows the mouse while it is the active tool.
export function drawCursorCan(ctx, mx, my, selected) {
  if (selected !== 'can') return;
  ctx.save();
  ctx.translate(mx, my);
  ctx.fillStyle = '#5b8fd6';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f6fb0';
  ctx.fillRect(-14, 6, 28, 4);
  ctx.fillStyle = '#5b8fd6';
  ctx.beginPath();
  ctx.moveTo(12, -2);
  ctx.lineTo(26, -10);
  ctx.lineTo(26, -2);
  ctx.lineTo(12, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7cc4f0';
  for (const [dx, dy] of [[26, 2], [30, 8], [24, 12]]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, 2, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// --- Screens -------------------------------------------------------------

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(30,50,25,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, 290, 170, 700, 440, 20);
  ctx.fill();
  ctx.fillStyle = '#3d6b35';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌻 Kebun Empat Musim', 640, 240);
  ctx.fillStyle = '#5a4632';
  ctx.font = '20px sans-serif';
  ctx.fillText('A four-season gardening game', 640, 276);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#6a5a42';
  const lines = [
    'Till the soil, plant seeds, and water them every day.',
    'Crops ripen on different schedules — and each season',
    'rewards its own favourites. Harvest, sell, and earn',
    `$${GOAL_COINS} before the 28-day year ends.`,
    '',
    '🖱️ Click a tool, then a plot · ⌨️ 1-9 pick tools & seeds',
    '🌙 [E] ends the day · [S] sells the basket · [H] help',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 316 + i * 24));
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, 520, 520, 240, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('▶  Start Gardening', 640, 556);
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(30,50,25,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, 340, 130, 600, 520, 20);
  ctx.fill();
  ctx.fillStyle = '#3d6b35';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to play', 640, 180);
  ctx.fillStyle = '#5a4632';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    '⛏️ Hoe [1] — till dry soil. Seeds only grow in tilled beds.',
    '🌱 Seeds [4-9] — click a packet, then a tilled plot to plant.',
    '🚰 Watering Can [2] — crops grow only on wet soil. Water daily!',
    '🧤 Gloves [3] — harvest ripe crops, pull weeds, shoo pests.',
    '🗓️ Seasons — each lasts 7 days. In-season crops grow twice',
    '   as fast; out-of-season ones may stall. Watch the calendar.',
    '🌧️ Rain — some nights it rains and waters every bed for free.',
    '💧 Dry soil — a red droplet warns a crop is thirsty. Two dry',
    '   nights and it wilts (water it to revive).',
    '🧺 Basket — harvests wait here. Press [S] to sell them all.',
    `🏆 Goal — earn $${GOAL_COINS} in 28 days to win the year.`,
    '',
    'Press [H] or click anywhere to close this help.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 380, 220 + i * 28));
}

export function drawYearEnd(ctx, state) {
  ctx.fillStyle = 'rgba(30,50,25,0.78)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff8e6';
  roundRect(ctx, 290, 140, 700, 500, 20);
  ctx.fill();
  ctx.fillStyle = state.won ? '#2f7d32' : '#b3541e';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.won ? '🏆 Harvest Champion!' : '🌾 The year is over', 640, 210);
  ctx.fillStyle = '#5a4632';
  ctx.font = '18px sans-serif';
  ctx.fillText(
    state.won
      ? `You earned $${state.earned} — past the $${GOAL_COINS} goal!`
      : `You earned $${state.earned} of the $${GOAL_COINS} goal.`,
    640,
    248,
  );
  ctx.font = '15px sans-serif';
  ctx.fillText(
    `Planted ${state.stats.planted} · Watered ${state.stats.watered} · Harvested ${state.stats.harvested} · Weeds ${state.stats.weedsPulled} · Pests ${state.stats.pestsShooed}`,
    640,
    282,
  );
  ctx.fillStyle = '#6a5a42';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  state.dayLog.slice(-12).forEach((line, i) => ctx.fillText(line, 340, 322 + i * 22));
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, 520, 560, 240, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('↻  Play again [R]', 640, 596);
}
