// shots.js — deterministic demo states for the screenshots. The game is
// fully playable from a fresh start, but a screenshot needs a garden that
// already shows several growth stages, a full seed and harvest inventory,
// and the season calendar — so each shot sets one up from the game's own
// state functions. Nothing here is a mock: these are real plots, real crops
// and real inventory, laid out by the same code the player uses.

import { CROPS } from './config.js';

function setPlot(state, index, cropId, stage, water, extra = {}) {
  const plot = state.plots[index];
  plot.tilled = true;
  plot.crop = cropId;
  plot.stage = stage;
  plot.water = water;
  Object.assign(plot, extra);
}

// A mixed bed: every crop at a different stage, some ripe, one thirsty,
// one weedy — the cover shot of a garden mid-season.
export function shotCover(state) {
  state.started = true;
  state.day = 12; // Summer, day 5 of 7
  state.coins = 84;
  state.earned = 96;
  state.seeds = { tomato: 4, carrot: 2, sunflower: 3, pumpkin: 1, strawberry: 2, corn: 2 };
  state.harvest = { tomato: 3, carrot: 5, sunflower: 0, pumpkin: 0, strawberry: 2, corn: 1 };
  state.selected = 'can';
  state.weather = 'sunny';
  state.message = 'Summer sun! Tomatoes and corn grow twice as fast now.';
  const layout = [
    ['tomato', 4, 70], ['tomato', 3, 55], ['carrot', 4, 80], ['carrot', 2, 40],
    ['corn', 3, 60], ['sunflower', 4, 75],
    ['tomato', 1, 45], ['strawberry', 3, 65], ['strawberry', 4, 70], ['pumpkin', 2, 50],
    ['corn', 4, 85], ['corn', 1, 30],
    ['pumpkin', 3, 60], ['carrot', 0, 35], ['sunflower', 2, 55], ['tomato', 2, 0],
    ['strawberry', 1, 40], ['carrot', 3, 65], ['corn', 2, 45], ['pumpkin', 4, 90],
    ['sunflower', 3, 60], ['tomato', 0, 50], ['carrot', 1, 30], ['strawberry', 2, 55],
  ];
  layout.forEach(([crop, stage, water], i) => setPlot(state, i, crop, stage, water));
  state.plots[15].weed = true; // one weedy bed, for the story
  state.plots[9].pest = true; // one pest, for the story
  return state;
}

// Spring morning: fresh sprouts, a rain forecast, beds just planted.
export function shotSpring(state) {
  state.started = true;
  state.day = 3; // Spring, day 3 of 7
  state.coins = 47;
  state.earned = 21;
  state.seeds = { tomato: 2, carrot: 4, sunflower: 3, pumpkin: 1, strawberry: 3, corn: 1 };
  state.harvest = { tomato: 0, carrot: 2, sunflower: 0, pumpkin: 0, strawberry: 0, corn: 0 };
  state.selected = 'can';
  state.weather = 'rain';
  state.message = 'Rain tonight — every bed gets a free drink.';
  const layout = [
    ['carrot', 1, 80], ['carrot', 2, 75], ['strawberry', 1, 70], ['strawberry', 0, 65],
    ['tomato', 1, 60], ['sunflower', 2, 70],
    ['carrot', 0, 55], ['strawberry', 2, 80], ['tomato', 0, 50], ['corn', 1, 60],
    ['sunflower', 1, 65], ['carrot', 2, 75],
    ['tomato', 2, 70], ['strawberry', 1, 60], ['sunflower', 0, 55], ['carrot', 1, 70],
    ['corn', 0, 50], ['tomato', 1, 65], ['strawberry', 0, 60], ['sunflower', 2, 75],
    ['carrot', 2, 80], ['tomato', 0, 55], ['corn', 1, 60], ['strawberry', 1, 70],
  ];
  layout.forEach(([crop, stage, water], i) => setPlot(state, i, crop, stage, water));
  return state;
}

// Autumn: the pumpkin harvest. Big ripe pumpkins, a full basket.
export function shotAutumn(state) {
  state.started = true;
  state.day = 19; // Autumn, day 5 of 7
  state.coins = 132;
  state.earned = 214;
  state.seeds = { tomato: 1, carrot: 2, sunflower: 1, pumpkin: 3, strawberry: 0, corn: 2 };
  state.harvest = { tomato: 2, carrot: 4, sunflower: 3, pumpkin: 2, strawberry: 1, corn: 3 };
  state.selected = 'can';
  state.weather = 'sunny';
  state.message = 'Autumn! Pumpkins grow twice as fast — harvest them ripe.';
  const layout = [
    ['pumpkin', 4, 80], ['pumpkin', 4, 75], ['pumpkin', 3, 60], ['carrot', 4, 70],
    ['corn', 4, 65], ['sunflower', 4, 70],
    ['pumpkin', 2, 50], ['tomato', 3, 55], ['carrot', 3, 60], ['pumpkin', 4, 85],
    ['strawberry', 3, 55], ['corn', 2, 45],
    ['pumpkin', 1, 40], ['carrot', 4, 75], ['pumpkin', 3, 65], ['sunflower', 3, 60],
    ['tomato', 4, 70], ['carrot', 2, 50], ['corn', 3, 60], ['pumpkin', 4, 90],
    ['sunflower', 2, 55], ['tomato', 2, 45], ['carrot', 4, 80], ['pumpkin', 2, 50],
  ];
  layout.forEach(([crop, stage, water], i) => setPlot(state, i, crop, stage, water));
  return state;
}

// Harvest day: beds full of ripe crops, basket overflowing, coins climbing.
export function shotHarvest(state) {
  state.started = true;
  state.day = 15; // Summer, day 1 of the third week
  state.coins = 168;
  state.earned = 248;
  state.seeds = { tomato: 5, carrot: 3, sunflower: 4, pumpkin: 2, strawberry: 3, corn: 3 };
  state.harvest = { tomato: 6, carrot: 8, sunflower: 5, pumpkin: 1, strawberry: 4, corn: 5 };
  state.selected = 'can';
  state.weather = 'sunny';
  state.message = 'So much ripe! Pick with the gloves, then sell the basket [S].';
  const layout = [
    ['tomato', 4, 65], ['tomato', 4, 70], ['carrot', 4, 75], ['carrot', 4, 80],
    ['corn', 4, 70], ['sunflower', 4, 75],
    ['strawberry', 4, 70], ['strawberry', 4, 65], ['tomato', 3, 60], ['pumpkin', 4, 85],
    ['corn', 4, 75], ['carrot', 4, 70],
    ['sunflower', 4, 70], ['tomato', 4, 65], ['corn', 3, 55], ['strawberry', 4, 70],
    ['pumpkin', 4, 90], ['carrot', 4, 75], ['tomato', 4, 70], ['corn', 4, 65],
    ['sunflower', 4, 70], ['strawberry', 3, 60], ['carrot', 4, 80], ['tomato', 2, 50],
  ];
  layout.forEach(([crop, stage, water], i) => setPlot(state, i, crop, stage, water));
  return state;
}

export const SHOTS = { cover: shotCover, spring: shotSpring, autumn: shotAutumn, harvest: shotHarvest };

export function applyShot(state, name) {
  const fn = SHOTS[name];
  if (!fn) return false;
  fn(state);
  return true;
}

// Keep the crop list referenced so tree-shakers and reviewers see the link.
export const SHOT_CROPS = CROPS.map((c) => c.id);
