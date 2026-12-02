// config.js — every tunable fact about Kebun Empat Musim: the crops, the
// seasons, the prices and the pacing. Nothing here touches the canvas; it is
// the game's data, so balancing it never means hunting through drawing code.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// The garden is a 6 by 4 field of plots. Each plot is one square of soil.
export const PLOT_COLS = 6;
export const PLOT_ROWS = 4;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;

// A year is 28 days: four seasons of seven days each.
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASON_COUNT;
export const GOAL_COINS = 300;

export const SEASONS = [
  {
    id: 'spring',
    name: 'Spring',
    indonesian: 'Semi',
    icon: '🌸',
    sky: '#bfe8c9',
    grass: '#7cc46a',
    grassDark: '#5da84f',
    soil: '#8a5a33',
    accent: '#e58bb1',
  },
  {
    id: 'summer',
    name: 'Summer',
    indonesian: 'Panas',
    icon: '☀️',
    sky: '#ffe9a8',
    grass: '#8fce5a',
    grassDark: '#6db33f',
    soil: '#9a6a38',
    accent: '#f2b705',
  },
  {
    id: 'autumn',
    name: 'Autumn',
    indonesian: 'Gugur',
    icon: '🍂',
    sky: '#f6cf9a',
    grass: '#c98f4e',
    grassDark: '#a9743a',
    soil: '#7d5230',
    accent: '#d97b29',
  },
  {
    id: 'winter',
    name: 'Winter',
    indonesian: 'Dingin',
    icon: '❄️',
    sky: '#cfe0ea',
    grass: '#9db98a',
    grassDark: '#7fa06e',
    soil: '#6f4a2c',
    accent: '#7fb3d5',
  },
];

// Every crop grows through stages 0..4 (seed, sprout, leaves, buds, ripe).
// growDays is how many watered nights it needs to ripen in a neutral season.
// bestSeason grows one extra stage a night; worstSeason may stall a night.
export const CROPS = [
  {
    id: 'tomato',
    name: 'Tomato',
    plural: 'Tomatoes',
    seedPrice: 4,
    sellPrice: 12,
    growDays: 4,
    bestSeason: 'summer',
    worstSeason: 'winter',
    fruit: '#e23b2e',
    leaf: '#2f7d32',
    stem: '#3d7a37',
    blurb: 'Fast and thirsty. Loves the summer sun.',
  },
  {
    id: 'carrot',
    name: 'Carrot',
    plural: 'Carrots',
    seedPrice: 3,
    sellPrice: 9,
    growDays: 3,
    bestSeason: 'spring',
    worstSeason: 'autumn',
    fruit: '#ef7d1a',
    leaf: '#3f9e4d',
    stem: '#3d7a37',
    blurb: 'Quick to the table. Best sown in spring.',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    plural: 'Pumpkins',
    seedPrice: 6,
    sellPrice: 22,
    growDays: 6,
    bestSeason: 'autumn',
    worstSeason: 'spring',
    fruit: '#f08c0a',
    leaf: '#2f7d32',
    stem: '#4c8a3f',
    blurb: 'Slow, heavy, worth it. The autumn prize.',
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    plural: 'Strawberries',
    seedPrice: 5,
    sellPrice: 16,
    growDays: 5,
    bestSeason: 'spring',
    worstSeason: 'winter',
    fruit: '#e51e5a',
    leaf: '#2f8f3a',
    stem: '#3d7a37',
    blurb: 'Sweet and fussy. Hates the cold.',
  },
  {
    id: 'corn',
    name: 'Corn',
    plural: 'Corn',
    seedPrice: 4,
    sellPrice: 13,
    growDays: 4,
    bestSeason: 'summer',
    worstSeason: 'autumn',
    fruit: '#f7d117',
    leaf: '#4c9a3f',
    stem: '#5a8f3c',
    blurb: 'Grows tall, pays steady. A summer staple.',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    plural: 'Sunflowers',
    seedPrice: 2,
    sellPrice: 7,
    growDays: 3,
    bestSeason: 'summer',
    worstSeason: 'winter',
    fruit: '#f2b705',
    leaf: '#3f8f3a',
    stem: '#4c8a3f',
    blurb: 'Cheap, cheerful, grows almost anywhere.',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Tools on the bottom toolbar, in order, with their keyboard shortcuts.
export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', hint: 'Till dry soil so seeds can go in' },
  { id: 'can', name: 'Watering Can', key: '2', hint: 'Water a plot — crops only grow on wet soil' },
  { id: 'gloves', name: 'Harvest Gloves', key: '3', hint: 'Pick ripe crops, pull weeds, shoo pests' },
];

export const START_COINS = 60;
export const START_SEEDS = { tomato: 3, carrot: 3, sunflower: 2, pumpkin: 0, strawberry: 0, corn: 0 };

export const WATER_PER_POUR = 100; // one pour soaks a plot fully
export const WATER_DECAY_PER_DAY = 45; // moisture lost overnight
export const RAIN_CHANCE = 0.25; // chance a night brings rain
export const RAIN_WATER = 40;
export const WEED_CHANCE = 0.18; // chance a plot sprouts a weed overnight
export const PEST_CHANCE = 0.12; // chance a growing plot gets a pest overnight
export const DRY_WILT_DAYS = 2; // nights without water before a crop wilts

// The shop sells one seed packet at a time; prices are the crop seedPrice.
export function seasonOfDay(day) {
  return SEASONS[Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
