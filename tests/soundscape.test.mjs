import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as flush } from 'node:timers/promises';
import { createSoundscape } from '../play/soundscape.js';
import { LEVELS, HZ } from '../play/runner.js';
import { fields, hooves } from '../play/audio-clips.js';

function setup(decode = name => name) {
  const sources = [];
  const requests = [];
  const sounds = createSoundscape({
    currentTime: 0, state: 'running',
    decodeAudioData(bytes) {
      const data = Buffer.from(bytes).toString('base64');
      const name = data === hooves ? 'hooves' : data === fields ? 'fields' : 'unknown';
      requests.push(name);
      return decode(name);
    },
    createGain: () => ({ gain: { setTargetAtTime() {} }, connect() {} }),
    createBufferSource: () => ({
      playbackRate: {},
      connect: dest => dest,
      start(time, offset) {
        this.offset = offset;
        sources.push(this);
      },
      stop() { this.stopped = true; }
    })
  });
  const loops = () => sources.filter(s => s.loop && !s.stopped);
  const hits = () => sources.filter(s => !s.loop && !s.stopped);
  return { sounds, requests, loops, hits };
}

test('Each surface has a distinct mix, running contacts and a heavier landing', async () => {
  const { sounds, requests, loops, hits } = setup();
  const mixes = new Set(), surfaces = new Set();
  for (const level of LEVELS) {
    const run = { level, air: 0 };
    sounds.start(level);
    sounds.start(level);
    await flush();
    assert.equal(loops().length, 2);
    mixes.add(JSON.stringify(loops().map(s => [s.loopStart, s.playbackRate.value])));
    for (run.tick = 1; run.tick <= HZ; run.tick++) sounds.step(run, false);
    assert.equal(hits().length, 7);
    const slots = hits().map(s => Math.round(s.offset / .24));
    const surface = Math.floor(slots[0] / 6);
    surfaces.add(surface);
    assert.deepEqual(new Set(slots.map(slot => slot - 6 * surface)), new Set([0,1,2,3]));
    sounds.quietSteps();
    run.air = 1;
    for (; run.tick < 205; run.tick++) sounds.step(run, false);
    assert.equal(hits().length, 0);
    assert.equal(loops().length, 2);
    run.air = 0;
    sounds.step(run, true);
    for (run.tick++; run.tick < 214; run.tick++) sounds.step(run, false);
    assert.equal(hits().length, 1, 'no second tap just after landing');
    assert.ok([4,5].includes(Math.round(hits()[0].offset / .24) - 6 * surface));
    sounds.stop();
    assert.equal(hits().length + loops().length, 0);
  }
  assert.deepEqual(requests.sort(), ['fields', 'hooves']);
  assert.equal(mixes.size, LEVELS.length);
  assert.equal(surfaces.size, LEVELS.length);
});

test('Muting or leaving a level during download cannot start stale ambience', async () => {
  let finish;
  const wait = new Promise(resolve => { finish = resolve; });
  const { sounds, loops } = setup(() => wait);
  sounds.start(LEVELS[1]);
  sounds.stop();
  finish({});
  await flush();
  assert.equal(loops().length, 0);
  sounds.start(LEVELS[1]);
  sounds.stop();
  sounds.start(LEVELS[6]);
  await flush();
  const active = loops().map(s => s.loopStart);
  assert.equal(active.length, 2);
  sounds.stop();
  sounds.start(LEVELS[6]);
  await flush();
  assert.deepEqual(loops().map(s => s.loopStart), active);
});

test('Failed ambience leaves footsteps available and can recover on resume', async () => {
  let offline = true;
  const { sounds, hits, loops } = setup(name => {
    if (offline && name === 'fields') throw Error('unavailable');
    return name;
  });
  sounds.start(LEVELS[0]);
  await flush();
  sounds.step({ level: LEVELS[0], tick: HZ }, false);
  assert.equal(hits().length, 1);
  assert.equal(loops().length, 0);
  sounds.stop();
  offline = false;
  sounds.start(LEVELS[0]);
  await flush();
  assert.equal(loops().length, 2);
});
