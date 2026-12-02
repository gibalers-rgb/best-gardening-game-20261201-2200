// input.js — mouse and keyboard. It translates clicks and keys into game
// actions (tool use, shop buys, End Day) and reports hover state for the
// renderer. It knows the layout: plot rectangles from render.js, panel and
// toolbar rectangles from hud.js.

import { CROPS, TOOLS } from './config.js';
import { plotAtPoint } from './render.js';
import { PANEL, TOOLBAR } from './hud.js';
import { buySeed, endDay, sellAllHarvest, useToolOnPlot } from './state.js';
import { sfx, unlockAudio } from './audio.js';

export function createInput(canvas, state, hooks) {
  const input = { mouseX: -1, mouseY: -1, hoverPlot: -1 };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function setMessage(note, ok) {
    state.message = note;
    state.messageAge = 0;
    if (ok) sfx.coin(state.muted);
    else sfx.error(state.muted);
  }

  function applyTool(plotIndex) {
    const result = useToolOnPlot(state, plotIndex, state.selected);
    state.message = result.note;
    state.messageAge = 0;
    if (!result.ok) {
      sfx.error(state.muted);
      return;
    }
    if (state.selected === 'hoe') sfx.hoe(state.muted);
    else if (state.selected === 'can') sfx.water(state.muted);
    else if (state.selected === 'gloves') sfx.harvest(state.muted);
    else sfx.plant(state.muted);
  }

  function doEndDay() {
    const events = endDay(state);
    sfx.day(state.muted);
    if (state.rainedLastNight) sfx.rain(state.muted);
    hooks.onDayEnd?.(events);
  }

  function inRect(px, py, x, y, w, h) {
    return px >= x && px <= x + w && py >= y && py <= y + h;
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPos(event);
    input.mouseX = x;
    input.mouseY = y;
    input.hoverPlot = state.started && !state.over ? plotAtPoint(x, y) : -1;
  });

  canvas.addEventListener('mouseleave', () => {
    input.mouseX = -1;
    input.mouseY = -1;
    input.hoverPlot = -1;
  });

  canvas.addEventListener('click', (event) => {
    unlockAudio();
    const { x, y } = canvasPos(event);
    if (!state.started) {
      // Title screen: any click starts the game.
      state.started = true;
      hooks.onStart?.();
      return;
    }
    if (state.over) {
      // Year-end screen: any click restarts.
      hooks.onRestart?.();
      return;
    }
    if (hooks.helpOpen) {
      hooks.closeHelp?.();
      return;
    }
    // Sound toggle (top-right of the top bar).
    if (inRect(x, y, 1176, 14, 48, 48)) {
      state.muted = !state.muted;
      state.message = state.muted ? 'Sound off.' : 'Sound on.';
      return;
    }
    // End Day button.
    if (inRect(x, y, TOOLBAR.x + 790, TOOLBAR.y, 150, TOOLBAR.h)) {
      doEndDay();
      return;
    }
    // Toolbar tools.
    for (let i = 0; i < TOOLS.length; i++) {
      if (inRect(x, y, TOOLBAR.x + 14 + i * 118, TOOLBAR.y + 12, 108, 88)) {
        state.selected = TOOLS[i].id;
        state.message = `${TOOLS[i].name} selected. ${TOOLS[i].hint}`;
        return;
      }
    }
    // Toolbar seed quick-pick.
    for (let i = 0; i < CROPS.length; i++) {
      if (inRect(x, y, TOOLBAR.x + 380 + i * 62, TOOLBAR.y + 12, 54, 88)) {
        state.selected = `seed:${CROPS[i].id}`;
        state.message = `${CROPS[i].name} seeds selected — click a tilled plot.`;
        return;
      }
    }
    // Seed inventory panel: click a packet to select it, shift-click to buy.
    for (let i = 0; i < CROPS.length; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const px = PANEL.x + 14 + col * 142;
      const py = PANEL.y + 180 + 36 + row * 58;
      if (inRect(x, y, px, py, 132, 50)) {
        if (event.shiftKey) {
          const result = buySeed(state, CROPS[i].id);
          setMessage(result.note, result.ok);
          if (result.ok) sfx.coin(state.muted);
        } else {
          state.selected = `seed:${CROPS[i].id}`;
          state.message = `${CROPS[i].name} seeds selected — click a tilled plot. (Shift-click to buy more.)`;
        }
        return;
      }
    }
    // Harvest basket: click the Sell button.
    if (inRect(x, y, PANEL.x + 14, PANEL.y + 352 + 92, PANEL.w - 28, 28)) {
      const result = sellAllHarvest(state);
      setMessage(result.note, result.ok);
      return;
    }
    // A garden plot.
    const plotIndex = plotAtPoint(x, y);
    if (plotIndex >= 0) {
      applyTool(plotIndex);
      return;
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'h') {
      hooks.toggleHelp?.();
      return;
    }
    if (!state.started || state.over) {
      if (key === 'enter' || key === ' ') {
        if (!state.started) {
          state.started = true;
          hooks.onStart?.();
        } else {
          hooks.onRestart?.();
        }
      } else if (key === 'r' && state.over) {
        hooks.onRestart?.();
      }
      return;
    }
    if (hooks.helpOpen) return;
    if (key === 'e') {
      doEndDay();
      return;
    }
    if (key === 's') {
      const result = sellAllHarvest(state);
      setMessage(result.note, result.ok);
      return;
    }
    if (key === 'm') {
      state.muted = !state.muted;
      state.message = state.muted ? 'Sound off.' : 'Sound on.';
      return;
    }
    const toolIndex = ['1', '2', '3'].indexOf(key);
    if (toolIndex >= 0) {
      state.selected = TOOLS[toolIndex].id;
      state.message = `${TOOLS[toolIndex].name} selected. ${TOOLS[toolIndex].hint}`;
      return;
    }
    const seedIndex = ['4', '5', '6', '7', '8', '9'].indexOf(key);
    if (seedIndex >= 0 && CROPS[seedIndex]) {
      state.selected = `seed:${CROPS[seedIndex].id}`;
      state.message = `${CROPS[seedIndex].name} seeds selected — click a tilled plot.`;
    }
  });

  return input;
}
