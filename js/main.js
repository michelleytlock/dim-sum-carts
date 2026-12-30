import { levels } from '../config/levels.js';
import { openDay, tick, enqueue, pour } from './game.js';
import { draw, el, overlay, position, setStaff, setUp } from './view.js';

const saveKey = 'fuk-moon:v2';
let game, mode, audio;
let meta = { level: 0, unlocked: 1, hearts: {}, muted: false };
let lastFrame = 0, lastDraw = 0, lastSave = 0;

function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({ game, meta, mode }));
  } catch {
    // Some private browsers disallow storage. The session remains playable.
  }
}

function sound(cue) {
  if (!audio || meta.muted) return;
  const tones = {
    gong: [330, 495, 673], pour: [590, 760, 680, 850],
    stamp: [120, 70], stock: [350, 440], clean: [710, 880], paid: [660, 990],
  };
  tones[cue].forEach((hz, i) => {
    const start = audio.currentTime + (cue === 'gong' ? 0 : i * .07);
    const end = start + (cue === 'gong' ? 1.7 : .18);
    const gain = audio.createGain();
    const tone = audio.createOscillator();
    tone.frequency.value = hz;
    tone.type = cue === 'stamp' ? 'triangle' : 'sine';
    if (cue === 'pour') tone.frequency.exponentialRampToValueAtTime(hz * .65, end);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(.07, start + .009);
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    tone.connect(gain).connect(audio.destination);
    tone.start(start);
    tone.stop(end);
  });
}

function refresh() {
  if (game.effect) {
    sound(game.effect);
    game.effect = null;
  }
  draw(game);
}

function show(next) {
  mode = next;
  el('sound').textContent = meta.muted ? 'Sound: off' : 'Sound: on';
  overlay(mode, game, meta);
  if (!game) return;
  if (mode === 'playing') {
    lastFrame = performance.now();
    refresh();
  }
  save();
}

function pause() {
  if (mode === 'playing') show('paused');
}

function startLevel(index) {
  meta.level = index;
  game = openDay(index, meta.hearts);
  setStaff(game);
  sound('gong');
  show('playing');
}

function animate(now) {
  if (mode === 'playing') {
    const dt = Math.max(0, Math.min((now - lastFrame) / 1000, .1));
    lastFrame = now;
    tick(game, dt);
    if (game.closed) {
      meta.hearts = { ...meta.hearts, ...game.hearts };
      meta.unlocked = Math.max(meta.unlocked, Math.min(levels.length, meta.level + 2));
      refresh();
      show('closed');
    } else if (now - lastDraw >= 80 || game.effect) {
      refresh();
      lastDraw = now;
    } else position(game);
    if (now - lastSave > 1500) {
      save();
      lastSave = now;
    }
  }
  requestAnimationFrame(animate);
}

setUp();
try {
  const previous = JSON.parse(localStorage.getItem(saveKey));
  if (previous?.meta) meta = { ...meta, ...previous.meta };
  game = previous?.game;
} catch {
  game = null;
}
if (game?.steam) {
  setStaff(game);
  draw(game);
  show(game.closed ? 'closed' : 'paused');
} else {
  game = openDay(meta.level, meta.hearts);
  setStaff(game);
  show('opening');
}

el('go').onclick = () => {
  if (window.AudioContext) {
    audio ??= new AudioContext();
    audio.resume();
  }
  if (mode === 'paused') return show('playing');
  if (mode === 'closed' && meta.level < levels.length - 1) return startLevel(meta.level + 1);
  startLevel(meta.level);
};
el('pause').onclick = pause;
el('sound').onclick = () => {
  meta.muted = !meta.muted;
  show('paused');
  sound('paid');
};
el('game').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.level !== undefined && mode !== 'playing') {
    meta.level = Number(button.dataset.level);
    game = openDay(meta.level, meta.hearts);
    setStaff(game);
    show(mode === 'closed' ? 'opening' : mode);
    return;
  }
  if (mode !== 'playing') return;
  if (button.dataset.stop !== undefined) enqueue(game, Number(button.dataset.stop));
  else if (button.dataset.tea !== undefined) pour(game, Number(button.dataset.tea));
  else if (button.id.startsWith('choose-')) {
    game.role = button.id.slice(7);
    game.noticeTime = 0;
  } else return;
  refresh();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('pagehide', pause);
requestAnimationFrame(animate);
