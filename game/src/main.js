// main.js — the game loop and the wiring. It owns the canvas, the clock and
// the screens: title, garden, help overlay and year-end. The rules live in
// state.js, the garden art in render.js, the panels in hud.js.

import { CANVAS_W, CANVAS_H, SEASONS, seasonOfDay } from './config.js';
import { newGame, tickFloats } from './state.js';
import { drawGarden, drawGardener } from './render.js';
import {
  drawCalendar,
  drawCursorCan,
  drawHarvestInventory,
  drawHelp,
  drawSeedInventory,
  drawToolbar,
  drawTopBar,
  drawTitle,
  drawYearEnd,
} from './hud.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// JavaScript is running, so the no-JS fallback line goes away and the page
// fits the 1280x800 canvas exactly (no scrollbar shifting the game).
document.getElementById('fallback')?.remove();

let state = newGame();
let helpOpen = false;
let lastTime = performance.now();

// A screenshot URL such as ?shot=cover&seed=1 opens the game straight into
// a staged garden, so the maker can capture it without playing first.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  applyShot(state, shotName);
  state.started = true;
}

const input = createInput(canvas, state, {
  get helpOpen() {
    return helpOpen;
  },
  toggleHelp() {
    helpOpen = !helpOpen;
  },
  closeHelp() {
    helpOpen = false;
  },
  onStart() {
    state.message = 'Till some soil with the hoe [1], then plant a seed!';
  },
  onDayEnd() {
    // Nothing extra: endDay already wrote the night's events to the message.
  },
  onRestart() {
    // Mutate the same object: input.js holds this exact reference.
    Object.assign(state, newGame());
    state.started = true;
    helpOpen = false;
  },
});

function draw(now) {
  const t = now / 1000;
  const season = seasonOfDay(state.day);
  // Sky washes the whole canvas; the garden paints its own grass over it.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawTopBar(ctx, state);
  drawGarden(ctx, state, input.hoverPlot, t);
  drawCalendar(ctx, state);
  drawSeedInventory(ctx, state);
  drawHarvestInventory(ctx, state);
  // The gardener stands on the grass below the harvest basket, can in hand,
  // drawn after the panels so she stands in front of them.
  drawGardener(ctx, 1090, 690, state.selected, t);
  ctx.fillStyle = '#3d4a2e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Mira, your gardener', 1090, 712);
  drawToolbar(ctx, state, input.hoverPlot);

  // The watering can follows the cursor while it is the active tool.
  if (input.mouseX >= 0 && state.started && !state.over && !helpOpen) {
    drawCursorCan(ctx, input.mouseX, input.mouseY, state.selected);
  }

  if (!state.started) drawTitle(ctx, state);
  if (helpOpen) drawHelp(ctx);
  if (state.over) drawYearEnd(ctx, state);
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  state.messageAge += dt;
  if (state.messageAge > 9) {
    state.message = 'Keep watering — crops only grow on wet soil.';
    state.messageAge = 0;
  }
  tickFloats(state, dt);
  draw(now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
