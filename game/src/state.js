// state.js — the whole game state and the rules that change it. No drawing
// here: every function takes a state object and returns what happened, so the
// day cycle, the shop and the tools can all be tested from the same rules.

import {
  CROPS,
  CROP_BY_ID,
  DAYS_PER_SEASON,
  GOAL_COINS,
  PLOT_COUNT,
  RAIN_CHANCE,
  RAIN_WATER,
  SEASON_COUNT,
  START_COINS,
  START_SEEDS,
  WATER_DECAY_PER_DAY,
  WEED_CHANCE,
  PEST_CHANCE,
  DRY_WILT_DAYS,
  WATER_PER_POUR,
  YEAR_DAYS,
  dayInSeason,
  seasonOfDay,
} from './config.js';

export function newPlot() {
  return {
    tilled: false,
    crop: null, // crop id, or null for bare soil
    stage: 0, // 0 seed .. 4 ripe
    water: 0, // 0..100 soil moisture
    weed: false,
    pest: false,
    dryNights: 0, // consecutive nights with no water
    wilted: false,
  };
}

export function newGame() {
  return {
    day: 1,
    coins: START_COINS,
    earned: 0, // coins earned in total (the goal counts this)
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    plots: Array.from({ length: PLOT_COUNT }, () => newPlot()),
    selected: 'can', // active tool id, or 'seed:<cropId>'
    muted: false,
    weather: 'sunny', // sunny | rain — tonight's forecast, set at dawn
    rainedLastNight: false,
    message: 'Welcome to your garden! Till soil, plant seeds, water them.',
    messageAge: 0,
    floats: [], // transient "+$12" popups over plots
    started: false, // title screen until the player presses Start
    over: false, // year-end screen
    won: false,
    dayLog: [], // one line per finished day, shown on the year-end screen
    stats: { planted: 0, watered: 0, harvested: 0, weedsPulled: 0, pestsShooed: 0 },
  };
}

export function currentSeason(state) {
  return seasonOfDay(state.day);
}

export function seasonProgress(state) {
  return dayInSeason(state.day);
}

// Growth for one night on one plot. Returns a short note for the day log.
export function growPlot(plot, season, rng) {
  if (!plot.crop || plot.wilted) return null;
  if (plot.weed || plot.pest) return null; // blocked until cleared
  if (plot.water <= 0) {
    plot.dryNights += 1;
    if (plot.dryNights >= DRY_WILT_DAYS) {
      plot.wilted = true;
      return 'wilted';
    }
    return 'thirsty';
  }
  plot.dryNights = 0;
  const crop = CROP_BY_ID[plot.crop];
  let steps = 1;
  if (season.id === crop.bestSeason) steps = 2;
  if (season.id === crop.worstSeason && rng() < 0.5) steps = 0;
  const before = plot.stage;
  plot.stage = Math.min(4, plot.stage + steps);
  return plot.stage > before ? 'grew' : 'stalled';
}

// Advance to the next morning. Waters decay, crops grow, rain/weeds/pests
// arrive, and the forecast for the next night is drawn. Returns the events
// of the night so the UI can report them.
export function endDay(state, rng = Math.random) {
  if (state.over) return [];
  const season = currentSeason(state);
  const events = [];
  const rain = rng() < RAIN_CHANCE;
  state.rainedLastNight = rain;
  state.weather = rain ? 'rain' : 'sunny';
  let grew = 0;
  let wilted = 0;
  let thirsty = 0;

  for (const plot of state.plots) {
    if (rain) plot.water = Math.min(100, plot.water + RAIN_WATER);
    const note = growPlot(plot, season, rng);
    if (note === 'grew') grew += 1;
    if (note === 'wilted') wilted += 1;
    if (note === 'thirsty') thirsty += 1;
    plot.water = Math.max(0, plot.water - WATER_DECAY_PER_DAY);
    if (!plot.crop && !plot.weed && rng() < WEED_CHANCE) plot.weed = true;
    if (plot.crop && plot.stage < 4 && !plot.pest && rng() < PEST_CHANCE) plot.pest = true;
  }

  state.day += 1;
  if (rain) events.push('Rain fell overnight — every bed got a drink.');
  if (grew > 0) events.push(`${grew} crop${grew > 1 ? 's' : ''} grew a stage.`);
  if (thirsty > 0) events.push(`${thirsty} crop${thirsty > 1 ? 's' : ''} went thirsty.`);
  if (wilted > 0) events.push(`${wilted} crop${wilted > 1 ? 's' : ''} wilted! Water daily.`);
  const weeds = state.plots.filter((p) => p.weed).length;
  if (weeds > 0) events.push(`${weeds} weed${weeds > 1 ? 's' : ''} sprouted — hoe them out.`);
  const pests = state.plots.filter((p) => p.pest).length;
  if (pests > 0) events.push(`${pests} pest${pests > 1 ? 's' : ''} moved in — shoo them with gloves.`);

  const seasonNow = seasonOfDay(state.day);
  if (seasonNow.id !== season.id && state.day <= YEAR_DAYS) {
    events.push(`A new season begins: ${seasonNow.name}!`);
  }
  state.dayLog.push(`Day ${state.day - 1}: ${events.join(' ') || 'A quiet night.'}`);
  if (state.day > YEAR_DAYS) {
    state.over = true;
    state.won = state.earned >= GOAL_COINS;
  }
  state.message = events.join(' ') || 'A quiet night in the garden.';
  state.messageAge = 0;
  return events;
}

// --- Tools ---------------------------------------------------------------

// Apply the selected tool to one plot. Returns {ok, note} for feedback.
export function useToolOnPlot(state, plotIndex, tool) {
  const plot = state.plots[plotIndex];
  if (!plot) return { ok: false, note: 'No plot there.' };

  if (tool === 'hoe') {
    if (plot.crop) return { ok: false, note: 'A crop grows here — no hoeing.' };
    if (plot.weed) {
      plot.weed = false;
      plot.tilled = true;
      state.stats.weedsPulled += 1;
      return { ok: true, note: 'Weed pulled and soil tilled.' };
    }
    if (plot.tilled) return { ok: false, note: 'Already tilled.' };
    plot.tilled = true;
    return { ok: true, note: 'Soil tilled. Ready for seeds.' };
  }

  if (tool === 'can') {
    if (plot.water >= 100) return { ok: false, note: 'That soil is soaked already.' };
    plot.water = Math.min(100, plot.water + WATER_PER_POUR);
    if (plot.wilted) {
      plot.wilted = false;
      plot.dryNights = 0;
      state.stats.watered += 1;
      return { ok: true, note: 'Watered — the wilted crop revives!' };
    }
    state.stats.watered += 1;
    return { ok: true, note: 'Watered. The soil drinks it in.' };
  }

  if (tool === 'gloves') {
    if (plot.pest) {
      plot.pest = false;
      state.stats.pestsShooed += 1;
      return { ok: true, note: 'Pest shooed away!' };
    }
    if (plot.weed) {
      plot.weed = false;
      state.stats.weedsPulled += 1;
      return { ok: true, note: 'Weed pulled.' };
    }
    if (plot.crop && plot.stage >= 4) {
      const crop = CROP_BY_ID[plot.crop];
      state.harvest[plot.crop] += 1;
      state.stats.harvested += 1;
      const id = plot.crop;
      plot.crop = null;
      plot.stage = 0;
      plot.tilled = true;
      addFloat(state, plotIndex, `+1 ${crop.name}`);
      return { ok: true, note: `${crop.name} harvested! Sell it from the basket.` };
    }
    if (plot.crop) return { ok: false, note: 'Not ripe yet — keep watering.' };
    return { ok: false, note: 'Nothing to pick here.' };
  }

  if (tool.startsWith('seed:')) {
    const cropId = tool.slice(5);
    const crop = CROP_BY_ID[cropId];
    if (!crop) return { ok: false, note: 'Unknown seed.' };
    if (!plot.tilled) return { ok: false, note: 'Till the soil with the hoe first.' };
    if (plot.crop) return { ok: false, note: 'Something already grows here.' };
    if (plot.weed) return { ok: false, note: 'Pull the weed first.' };
    if ((state.seeds[cropId] ?? 0) <= 0) return { ok: false, note: `No ${crop.name} seeds left — buy more.` };
    state.seeds[cropId] -= 1;
    plot.crop = cropId;
    plot.stage = 0;
    plot.dryNights = 0;
    plot.wilted = false;
    state.stats.planted += 1;
    return { ok: true, note: `${crop.name} planted.` };
  }

  return { ok: false, note: 'Nothing selected.' };
}

// --- Shop and basket -----------------------------------------------------

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return { ok: false, note: 'Unknown seed.' };
  if (state.coins < crop.seedPrice) {
    return { ok: false, note: `Need $${crop.seedPrice} for ${crop.name} seeds.` };
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  return { ok: true, note: `Bought 1 ${crop.name} seed ($${crop.seedPrice}).` };
}

export function sellAllHarvest(state) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] ?? 0;
    total += n * crop.sellPrice;
    count += n;
    state.harvest[crop.id] = 0;
  }
  if (count === 0) return { ok: false, note: 'The basket is empty — harvest something first.' };
  state.coins += total;
  state.earned += total;
  return { ok: true, note: `Sold ${count} crop${count > 1 ? 's' : ''} for $${total}!` };
}

export function harvestCount(state) {
  return CROPS.reduce((sum, c) => sum + (state.harvest[c.id] ?? 0), 0);
}

export function seedCount(state) {
  return CROPS.reduce((sum, c) => sum + (state.seeds[c.id] ?? 0), 0);
}

export function ripeCount(state) {
  return state.plots.filter((p) => p.crop && p.stage >= 4).length;
}

// --- Floating feedback ---------------------------------------------------

export function addFloat(state, plotIndex, text) {
  const col = plotIndex % 6;
  const row = Math.floor(plotIndex / 6);
  state.floats.push({ col, row, text, life: 1 });
}

export function tickFloats(state, dt) {
  for (const f of state.floats) f.life -= dt * 0.7;
  state.floats = state.floats.filter((f) => f.life > 0);
}

export { GOAL_COINS, SEASON_COUNT, YEAR_DAYS };
