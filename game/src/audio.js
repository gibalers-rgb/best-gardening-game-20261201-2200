// audio.js — tiny synthesized sound effects with WebAudio. No audio files:
// every blip is an oscillator shaped in code, so the game loads nothing over
// the network and stays silent until the player first interacts.

let ctx = null;

function audioContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function unlockAudio() {
  const ac = audioContext();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

// One short tone: frequency slides from `from` to `to` over `seconds`.
function tone(from, to, seconds, type, gainValue, when = 0) {
  const ac = audioContext();
  if (!ac) return;
  const start = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export const sfx = {
  plant(muted) {
    if (muted) return;
    tone(520, 340, 0.12, 'triangle', 0.12);
  },
  water(muted) {
    if (muted) return;
    tone(900, 300, 0.28, 'sine', 0.1);
    tone(1200, 500, 0.2, 'sine', 0.05, 0.06);
  },
  hoe(muted) {
    if (muted) return;
    tone(180, 90, 0.14, 'square', 0.07);
  },
  harvest(muted) {
    if (muted) return;
    tone(660, 660, 0.09, 'triangle', 0.12);
    tone(880, 880, 0.12, 'triangle', 0.12, 0.09);
  },
  coin(muted) {
    if (muted) return;
    tone(988, 988, 0.1, 'sine', 0.12);
    tone(1319, 1319, 0.16, 'sine', 0.12, 0.09);
  },
  error(muted) {
    if (muted) return;
    tone(160, 120, 0.16, 'sawtooth', 0.06);
  },
  day(muted) {
    if (muted) return;
    tone(392, 392, 0.12, 'triangle', 0.1);
    tone(523, 523, 0.12, 'triangle', 0.1, 0.12);
    tone(659, 659, 0.2, 'triangle', 0.1, 0.24);
  },
  rain(muted) {
    if (muted) return;
    tone(500, 240, 0.4, 'sine', 0.05);
  },
};
