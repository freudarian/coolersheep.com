import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pixels } from '../play/pixels.js';
import { LEVELS } from '../play/runner.js';
import { hoofTrail } from '../play/trails.js';

// Simulate the horizontal bounds of a canvas for one row of pixels.
function strip(width, wrapX) {
  const row = Array(width).fill('.');
  const positions = [];
  let origin = 0;
  const ctx = {
    save() { positions.push(origin); },
    restore() { origin = positions.pop(); },
    translate(x) { origin += x; },
    fillRect(x, y, w) {
      for (let i = origin+x; i < origin+x+w; i++) {
        if (i >= 0 && i < width) row[i] = this.fillStyle;
      }
    }
  };
  return { row, brush: pixels({width, getContext: () => ctx}, {wrapX}) };
}

test('A canopy continues across the right seam, behind later scenery', () => {
  const {row, brush} = strip(12, true);
  brush.oval(10, 0, 4, 0, 'T');
  assert.equal(row.join(''), 'TTT...TTTTTT');
  brush.rect(1, 0, 1, 1, 'F');
  assert.equal(row.join(''), 'TFT...TTTTTT');
});

test('Wrap in strip coordinates, including nested landmark offsets', () => {
  const {row, brush} = strip(12, true);
  brush.at(8, 0, () => brush.at(3, 0, () => brush.rect(0, 0, 3, 1, 'A')));
  brush.rect(-2, 0, 3, 1, 'B');
  assert.equal(row.join(''), 'BA........BB');
});

test('The game viewport does not wrap the sheep or obstacles', () => {
  const {row, brush} = strip(12, false);
  brush.rect(10, 0, 6, 1, 'S');
  assert.equal(row.join(''), '..........SS');
});

test('Every trail is visible, distinct and extends farther at higher speeds', () => {
  const palettes = new Set();
  for (const level of LEVELS) {
    const colors = new Set();
    const lengths = [.75, 1, 1.5].map(pace => {
      let left = Infinity;
      const ctx = {
        save() {}, restore() {},
        fillRect(x, y, w, h) {
          if (w && h) {
            left = Math.min(left, x);
            colors.add(this.fillStyle);
          }
        }
      };
      hoofTrail(pixels({ getContext: () => ctx }), 105, 240, 100, 1.5, level, pace);
      return 105 - left;
    });
    const [slow, normal, fast] = lengths;
    assert.ok(0 < slow && slow < normal && normal < fast, level.name + ' ' + lengths);
    palettes.add([...colors].sort().join(','));
  }
  assert.equal(palettes.size, LEVELS.length);
});
