import { HZ, LEVELS, newRun, press, step } from './runner.js?v=20261226.4';
import { renderer } from './scene.js?v=20261226.4';
import { title } from './title.js?v=20261226.2';
import { createSoundscape } from './soundscape.js?v=20261226.6';

const $ = id => document.getElementById(id);
const farm = $('farm');
const muteKey = 'cs-muted';
const progressKey = 'cs-escape-level';
const number = n => String(n).padStart(2, '0');
let mode = 'home';
let run = null;
let unlocked = 1;
let muted = false;
let ready = false;
let clock = 0, ending = 0, retry = 0, previous = 0, accumulated = 0;
const inputs = new Set();
const speedInputs = new Map();
let pace = 1, targetPace = 1;

function changeSpeed(input, direction) {
  if (input === undefined) speedInputs.clear();
  else if (direction) speedInputs.set(input, direction);
  else speedInputs.delete(input);
  const directions = new Set(speedInputs.values());
  const slow = directions.has(-1), fast = directions.has(1);
  targetPace = slow === fast ? 1 : slow ? 0.75 : 1.5;
  $('slower').classList.toggle('active', slow);
  $('faster').classList.toggle('active', fast);
  $('pace').hidden = slow === fast;
  $('pace').textContent = slow === fast ? '' : slow ? '← ' + targetPace + '×' : targetPace + '× →';
}

function read(key) {
  try { return localStorage.getItem(key); } catch { return undefined; }
}

function save(key, value) {
  try { localStorage.setItem(key, String(value)); } catch { /* Still playable in memory. */ }
}

function readUnlocked() {
  const value = Number(read(progressKey));
  return Number.isInteger(value) && value >= 1 && value <= LEVELS.length ? value : 1;
}

function refreshPreferences() {
  unlocked = Math.max(unlocked, readUnlocked());
  const savedSound = read(muteKey);
  if (savedSound !== undefined) muted = savedSound === '1';
  if (muted) quiet();
  else if (mode === 'running') enableAudio();
  $('sound').setAttribute('aria-pressed', String(!muted));
  $('start').querySelector('span').textContent = unlocked === 1 ? 'Start game' : 'Continue · Level ' + unlocked;
  $('over').hidden = unlocked === 1;
}

let audio, soundscape;
function quiet() {
  $('bleat').pause();
  soundscape?.stop();
}

function enableAudio() {
  if (muted || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    soundscape ??= createSoundscape(audio);
    if (mode === 'running') soundscape.start(run.level);
  } catch { /* Browser audio can be disabled. */ }
}

// Two short effects for takeoff and impact. Keep the familiar bleat for a clear.
function effect(hit) {
  if (muted || audio?.state !== 'running') return;
  const source = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
  source.type = hit ? 'triangle' : 'sine';
  source.frequency.setValueAtTime(hit ? 172 : 290, now);
  source.frequency.exponentialRampToValueAtTime(hit ? 42 : 730, now + .13);
  gain.gain.setValueAtTime(.0001, now);
  gain.gain.exponentialRampToValueAtTime(hit ? .21 : .064, now + .014);
  gain.gain.exponentialRampToValueAtTime(.0001, now + .18);
  source.connect(gain).connect(audio.destination);
  source.start(now);
  source.stop(now + .19);
}

function bleat() {
  if (muted) return;
  $('bleat').currentTime = 0;
  $('bleat').play().catch(() => {});
}

function setMode(next) {
  if (next !== 'running') soundscape?.stop();
  inputs.clear();
  changeSpeed();
  pace = 1;
  accumulated = 0;
  previous = 0;
  mode = document.body.dataset.mode = next;
  const modal = ['paused', 'clear', 'levels', 'won'].includes(mode);
  $('overlay').hidden = !modal;
  $('welcome').hidden = mode !== 'home';
  $('hint').hidden = !['home', 'running'].includes(mode);
  $('hud').hidden = $('jump').hidden = $('pause').hidden = mode !== 'running';
  $('slower').hidden = $('faster').hidden = mode !== 'running';
  $('notice').textContent = '';
  for (const element of [farm, document.querySelector('nav')]) element.inert = modal;
  if (mode === 'running') {
    enableAudio();
    farm.focus({preventScroll:true});
  }
  if (mode === 'home') {
    refreshPreferences();
    $('start').focus({preventScroll:true});
  }
}

function option(label, action, style = '', parent = $('options')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.className = style;
  button.addEventListener('click', action);
  parent.append(button);
  return button;
}

function dialog(next, kicker, heading) {
  setMode(next);
  $('kicker').textContent = kicker;
  $('heading').textContent = heading;
  $('options').replaceChildren();
  $('overlay').scrollTop = 0;
}

function home() { setMode('home'); }

// Reuse the actual scenery, drawing previews just once and only on the level menu.
const previews = new Map();
function showPreviews(grid, index = 0) {
  if (!grid.isConnected || mode !== 'levels') return;
  const level = LEVELS[index];
  if (!previews.has(level)) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    renderer(canvas)('preview', { level, tick: 0 }, 0, 0, 0);
    previews.set(level, canvas);
  }
  grid.children[index].prepend(previews.get(level));
  if (index + 1 === LEVELS.length) return;
  if (previews.has(LEVELS[index+1])) showPreviews(grid, index+1);
  else requestAnimationFrame(() => showPreviews(grid, index+1));
}

function chooseLevel() {
  dialog('levels', unlocked + ' of ' + LEVELS.length + ' unlocked', 'Choose a level');
  const grid = document.createElement('div');
  grid.className = 'level-grid';
  $('options').append(grid);
  for (const level of LEVELS) {
    const n = level.index + 1;
    const button = option('', () => start(level), '', grid);
    const name = document.createElement('span');
    name.textContent = level.name;
    button.append(name);
    const label = document.createElement('strong');
    label.textContent = number(n);
    button.prepend(label);
    if (n > unlocked) {
      button.disabled = true;
      button.setAttribute('aria-label', 'Locked. Level ' + n + ' · ' + level.name);
      label.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 10 12" aria-hidden="true"><path fill-rule="evenodd" d="M0 5h1V2h1V1h1V0h4v1h1v1h1v3h1v7H0zm3 0h4V2H3zm1 2v3h2V7z"/></svg>');
    }
  }
  showPreviews(grid);
  option('Back', home, 'plain');
  grid.children[unlocked-1].focus({preventScroll:true});
}

function start(level) {
  $('bleat').pause();
  ending = retry = 0;
  run = newRun(level);
  $('level').textContent = 'LV ' + number(level.index + 1) + ' / 12';
  $('place').textContent = level.name;
  $('progress').value = 0;
  setMode('running');
}

function pause() {
  if (mode !== 'running') return;
  run.buffer = 0;
  dialog('paused', 'Level ' + number(run.level.index+1) + ' · ' + run.level.name, 'Paused');
  option('Resume', resume, 'primary').focus({preventScroll:true});
  option('Restart level', () => start(run.level));
  option('Main menu', home, 'plain');
}

function resume() {
  setMode('running');
}

function finish() {
  const next = LEVELS[run.level.index+1];
  bleat();
  if (!next) {
    setMode('ending');
    return;
  }
  unlocked = Math.max(unlocked, next.index+1, readUnlocked());
  save(progressKey, unlocked);
  dialog('clear', run.level.name + ' cleared', 'Level ' + number(next.index+1));
  option('Next · ' + next.name, () => start(next), 'primary').focus({preventScroll:true});
  option('Main menu', home, 'plain');
}

function win() {
  dialog('won', 'All 12 levels cleared', 'You escaped!');
  option('Play again', () => start(LEVELS[0]), 'primary').focus({preventScroll:true});
  option('Back to Cooler Sheep', () => location.assign('../'), 'plain');
}

function jump(input) {
  if (mode !== 'running' || inputs.has(input)) return;
  if (!inputs.size) press(run);
  inputs.add(input);
}

function tick() {
  const grounded = !run.air;
  const result = step(run, inputs.size > 0);
  if (result === 'hit') {
    soundscape?.quietSteps();
    effect(true);
    inputs.clear();
    run = newRun(run.level);
    retry = 0.36;
    $('notice').textContent = 'Try again!';
  } else if (result === 'clear') {
    finish();
  } else {
    if (grounded && run.air) {
      soundscape?.quietSteps();
      effect(false);
    } else if (!muted && !run.air) {
      soundscape?.step(run, !grounded);
    }
    if (run.tick === HZ) $('notice').textContent = '';
    retry = Math.max(0, retry-1/HZ);
  }
}

const sprites = ['../images/sheep.png','sheep-model-A-up.png'].map(src => {
  const sprite = new Image();
  sprite.src = src;
  return sprite;
});
const render = renderer(farm, sprites);
function frame(now) {
  const dt = previous ? Math.min((now-previous)/1000, .1) : 0;
  previous = now;
  if (mode === 'running') {
    // Scale the run clock, including takeoff and landing. A change of pace
    // mid-jump cannot make a gap wider than the validated jump distance.
    pace += Math.sign(targetPace-pace) * Math.min(Math.abs(targetPace-pace), dt*2);
    accumulated += dt * pace;
    while (accumulated >= 1/HZ && mode === 'running') {
      accumulated -= 1/HZ;
      tick();
    }
    $('progress').value = run.tick / run.level.ticks;
  } else if (mode === 'ending') {
    ending += dt;
    if (ending >= 2.45) win();
  }
  if (mode !== 'paused' && mode !== 'levels') clock += dt;
  render(mode, run, clock, ending, retry, pace);
  requestAnimationFrame(frame);
}

$('start').onclick = () => start(LEVELS[unlocked-1]);
$('over').onclick = () => start(LEVELS[0]);
$('levels').onclick = chooseLevel;
$('pause').onclick = pause;
$('sound').onclick = () => {
  muted = !muted;
  save(muteKey, muted ? 1 : 0);
  $('sound').setAttribute('aria-pressed', String(!muted));
  if (muted) quiet();
  else {
    enableAudio();
    bleat();
  }
  if (mode === 'running') farm.focus();
};

if (document.fullscreenEnabled) {
  $('expand').hidden = false;
  $('expand').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { $('expand').hidden = true; }
    if (mode === 'running') farm.focus();
  };
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    $('expand').setAttribute('aria-label', label);
    $('expand').title = label;
  });
}

for (const target of [farm, $('jump'), $('slower'), $('faster')]) {
  const direction = target.id === 'slower' ? -1 : target.id === 'faster' ? 1 : 0;
  target.addEventListener('pointerdown', e => {
    if (e.button !== 0 || mode !== 'running') return;
    e.preventDefault();
    target.setPointerCapture(e.pointerId);
    farm.focus({preventScroll:true});
    if (direction) changeSpeed(e.pointerId, direction);
    else jump(e.pointerId);
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) {
    target.addEventListener(name, e => {
      if (speedInputs.has(e.pointerId)) changeSpeed(e.pointerId, 0);
      inputs.delete(e.pointerId);
    });
  }
  target.addEventListener('contextmenu', e => e.preventDefault());
}
$('jump').onclick = e => {
  if (!e.detail && mode === 'running') press(run);
};

const jumpKeys = ['Space', 'ArrowUp', 'KeyW'];
window.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || !ready) return;
  if (e.code === 'Tab' && !$('overlay').hidden) {
    const buttons = $('options').querySelectorAll('button:enabled');
    const first = buttons[0], last = buttons[buttons.length-1];
    if (e.shiftKey && document.activeElement===first || !e.shiftKey && document.activeElement===last) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (e.repeat) return;
    if (mode === 'running') pause();
    else if (mode === 'paused') resume();
    else if (mode === 'levels') home();
  }
  if (mode === 'running' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
    e.preventDefault();
    if (!e.repeat) changeSpeed(e.code, e.code === 'ArrowLeft' ? -1 : 1);
    return;
  }
  if (!jumpKeys.includes(e.code)) return;
  if (e.code === 'Space' && e.target.closest?.('button,a')) {
    if (e.repeat) e.preventDefault();
    return;
  }
  if (mode === 'running' || mode === 'home') {
    e.preventDefault();
    if (e.repeat) return;
    if (mode === 'home') $('start').click();
    else jump(e.code);
  }
});
window.addEventListener('keyup', e => {
  if (speedInputs.has(e.code)) changeSpeed(e.code, 0);
  inputs.delete(e.code);
});
window.addEventListener('blur', pause);
window.addEventListener('pagehide', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('storage', refreshPreferences);
window.addEventListener('pageshow', () => { if (ready) refreshPreferences(); });
const portrait = matchMedia('(max-aspect-ratio: 1/1)');
portrait.addEventListener('change', () => {
  pause();
  title($('title'), portrait.matches);
});
screen.orientation?.addEventListener('change', pause);
title($('title'), portrait.matches);
Promise.all(sprites.map(sprite => sprite.decode())).then(() => {
  refreshPreferences();
  ready = true;
  $('start').disabled = $('levels').disabled = false;
  requestAnimationFrame(frame);
}).catch(() => {
  $('notice').textContent = 'Sheep missing. Reload to try again.';
});
