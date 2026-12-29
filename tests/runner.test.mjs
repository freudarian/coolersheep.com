import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LEVELS, makeRoute, fallback, fairRoute, newRun, jumpPlan, press, step
} from '../play/runner.js';

function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function play(level, obstacles, shift) {
  const run = newRun(level, obstacles);
  const jumps = obstacles.map(jumpPlan);
  let i = 0, release = 0;
  while (run.tick < level.ticks) {
    if (i < jumps.length && run.tick === jumps[i].start + shift * (i % 2 ? 1 : -1)) {
      press(run);
      release = run.tick + (jumps[i].short ? (shift > 0 ? 10 : 0) : 32);
      i++;
    }
    const result = step(run, run.tick < release);
    if (result) return result;
  }
}

for (const level of LEVELS) {
  test(level.name + ' can be cleared on 2,000 routes and the fallback', () => {
    const fixed = fallback(level);
    assert.ok(fairRoute(level, fixed));
    for (const shift of [9, -9]) assert.equal(play(level, fixed, shift), 'clear');
    const seen = new Set();
    for (let seed = 1; seed <= 2000; seed++) {
      const obstacles = makeRoute(level, seedRandom(seed * 7129));
      assert.ok(fairRoute(level, obstacles));
      seen.add(obstacles.map(o => o.type + o.tick).join(','));
      assert.equal(play(level, obstacles, seed % 2 ? 9 : -9), 'clear', 'failed seed ' + seed);
      if (level.index === 11) assert.equal(obstacles.at(-1).type, 'fence');
    }
    assert.ok(seen.size > 1990, 'too many layouts repeat');
  });
}

test('Each level has its own trail and cycles through its local obstacles without repeats', () => {
  assert.equal(new Set(LEVELS.map(level => level.trail)).size, LEVELS.length);
  for (const level of LEVELS) {
    const kinds = new Set(level.pool);
    assert.ok(kinds.size >= 3);
    assert.equal(kinds.size, level.pool.length);
    for (let seed = 0; seed <= 30; seed++) {
      const route = seed ? makeRoute(level, seedRandom(seed)) : fallback(level);
      if (level === LEVELS.at(-1)) assert.equal(route.pop().type, 'fence');
      assert.ok(route.length >= kinds.size);
      let previous, unused = new Set(kinds);
      for (const { type } of route) {
        if (!unused.size) unused = new Set(kinds);
        assert.ok(unused.delete(type), level.name + ' unexpected or repeated ' + type);
        assert.notEqual(type, previous);
        previous = type;
      }
    }
  }
});

test('A missed obstacle hits on the first contact and a fresh run resets input', () => {
  for (const level of LEVELS) {
    const run = newRun(level);
    let status;
    do { status = step(run, false); } while (!status);
    assert.equal(status, 'hit');
    assert.equal(run.tick, run.obstacles[0].first);
    const retry = newRun(level);
    assert.equal(retry.level, level);
    assert.deepEqual([retry.tick, retry.buffer, retry.y, retry.air], [0, 0, 0, 0]);
  }
});

test('Holding increases jump height and never auto-jumps on landing', () => {
  function height(heldTicks) {
    const run = newRun(LEVELS[0], []);
    press(run);
    let top = 0;
    for (let i = 0; i < 160; i++) {
      step(run, i < heldTicks);
      top = Math.max(run.y, top);
    }
    assert.equal(run.air, 0);
    return top;
  }
  assert.ok(height(0) < height(13) && height(13) < height(160));
});

test('Unsafe layouts are rejected', () => {
  const level = LEVELS[3];
  const obstacles = fallback(level);
  assert.equal(fairRoute(level, [obstacles[0], obstacles[0]]), false);
  assert.equal(fairRoute(level, [{ ...obstacles[0], height: 100 }]), false);
});
