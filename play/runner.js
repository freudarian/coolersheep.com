// Distances are in world pixels. Every device sees the same approach to a jump.
export const HZ = 120;
export const VIEW = 384;
export const PLAYER = 70;
export const LEVELS = [
  // Name, seconds, speed, min/max spacing, hoof trail and local obstacles.
  ['Barnyard',       20, 112, 2.15, 2.90, 'dust',     'pail rail eggs'],
  ['Hayfield',       22, 118, 1.95, 2.65, 'straw',    'bale sheaf roll wheel'],
  ['Kitchen Garden', 24, 123, 1.78, 2.50, 'leaves',   'pumpkin pots wateringCan hedge'],
  ['Apple Orchard',  26, 128, 1.53, 2.35, 'blossom',  'appleCrate log windfalls hive'],
  ['Mill Brook',     28, 132, 1.55, 2.30, 'foam',     'brook barrel log mooring'],
  ['Windmill Hill',  30, 138, 1.45, 2.15, 'wind',     'millstone flour sheaf grainCart'],
  ['Paddock',        30, 143, 1.33, 2.00, 'splash',   'gate trough mud rail'],
  ['Stone Bridge',   32, 148, 1.28, 1.88, 'chips',    'brokenArch rubble column wall'],
  ['Lantern Lane',   34, 153, 1.19, 1.76, 'embers',   'lantern marketCart basket bollard'],
  ['Moonlit Moor',   36, 159, 1.16, 1.67, 'fireflies','rune bog heather stump'],
  ['Foxglove Ridge', 38, 164, 1.10, 1.60, 'foxglove', 'ravine boulder rubble foxgloves'],
  ['The Last Fence', 40, 170, 1.08, 1.55, 'seeds',    'stile hedge brook rail gate']
].map(([name, seconds, speed, min, max, trail, pool], index) => ({
  name, index, ticks: seconds * HZ, speed, min, max, trail, pool: pool.split(' ')
}));

// Width and height of the solid silhouette. The sheep's wool and ears can brush past.
const sizes = {
  pail: [14, 12], rail: [18, 12], eggs: [18, 12],
  bale: [26, 27], sheaf: [18, 12], roll: [28, 27], wheel: [16, 14],
  pumpkin: [19, 13], pots: [21, 24], wateringCan: [26, 20], hedge: [31, 33],
  appleCrate: [27, 24], log: [20, 12], windfalls: [22, 13], hive: [23, 28],
  brook: [56, 0], barrel: [22, 26], mooring: [18, 14],
  millstone: [27, 27], flour: [23, 27], grainCart: [33, 26],
  gate: [27, 35], trough: [32, 19], mud: [52, 0],
  brokenArch: [78, 0], rubble: [24, 13], column: [20, 29], wall: [32, 28],
  lantern: [18, 26], marketCart: [33, 27], basket: [21, 14], bollard: [17, 26],
  rune: [22, 35], bog: [72, 0], heather: [22, 13], stump: [24, 21],
  ravine: [78, 0], boulder: [29, 32], foxgloves: [24, 28],
  stile: [30, 30], fence: [36, 39]
};

function flight(body, held) {
  // Brief lift while held gives a continuous range between a hop and a leap.
  const lift = held && body.air < 26 ? 430 : 0;
  body.v += (lift - 540) / HZ;
  body.y += body.v / HZ;
  body.air++;
  if (body.y <= 0) body.air = body.y = body.v = 0;
}

function trajectory(hold) {
  const body = { air: 0, v: 170, y: 0 };
  const path = [0];
  do {
    flight(body, body.air < hold);
    path.push(body.y);
  } while (body.air);
  return path;
}

const hop = trajectory(0);
const tap = trajectory(10);
const leap = trajectory(26);
const margin = 9; // at least 75 ms on either side of the suggested takeoff

export function jumpPlan(obstacle) {
  const short = obstacle.height > 0 && obstacle.height <= 15;
  const path = short ? hop : leap;
  const apex = Math.floor(path.length / 2) + (short ? -1 : 2);
  return { start: obstacle.tick - apex, short };
}

function obstacleAt(type, tick, level) {
  const [width, height] = sizes[type];
  const radius = width / 2 + (height ? 7 : 3);
  const reach = Math.floor(radius * HZ / level.speed);
  return { type, tick, width, height, first: tick - reach, last: tick + reach };
}

function contact(obstacle, tick, y) {
  return tick >= obstacle.first && tick <= obstacle.last && y <= obstacle.height;
}

export function fairRoute(level, obstacles) {
  // Demonstrate a complete sequence of independent jumps with time to land.
  // Each arc is concave, so its lowest points over an obstacle are at the edges.
  let ready = HZ;
  for (const obstacle of obstacles) {
    const { start, short } = jumpPlan(obstacle);
    const path = short ? hop : leap;
    if (start - margin < ready) return false;
    for (const edge of [obstacle.first, obstacle.last]) {
      for (const shift of [-margin, margin]) {
        if (contact(obstacle, edge, path[edge - start + shift] ?? 0)) return false;
      }
    }
    // A real tap can last several frames. Allow the longer flight to finish.
    ready = start + (short ? tap : leap).length + margin;
  }
  return ready < level.ticks;
}

function layout(level, random) {
  const { pool, index, ticks, min, max } = level;
  const result = [];
  let tick = Math.round(HZ * (2.65 + random() * 0.65));
  // Draw every local prop once before refilling, with no repeat at the boundary.
  let remaining = [];
  function put() {
    if (!remaining.length) remaining = pool.slice();
    const last = result.at(-1)?.type;
    const choices = remaining.filter(type => type !== last);
    const type = choices[Math.floor(random() * choices.length)];
    remaining.splice(remaining.indexOf(type), 1);
    result.push(obstacleAt(type, tick, level));
  }
  while (tick < ticks - HZ * 2.65) {
    const pair = index >= 3 && tick < ticks - HZ * 4.2 &&
      (result.length === 3 || random() < 0.22);
    put();
    if (pair) {
      const extra = index === 8 ? 2 : 1;
      for (let i = 0; i < extra; i++) {
        tick += Math.round(HZ * (1.36 - (index - 3) * 0.032 + random() * 0.1));
        put();
      }
    }
    tick += Math.round(HZ * (min + random() * (max - min)));
  }
  if (index === LEVELS.length - 1) {
    tick = ticks - Math.round(HZ * 1.05);
    result.push(obstacleAt('fence', tick, level));
  }
  return result;
}

export function fallback(level) {
  return layout(level, () => 0.75);
}

export function makeRoute(level, random = Math.random) {
  for (let i = 0; i < 6; i++) {
    const obstacles = layout(level, random);
    if (fairRoute(level, obstacles)) return obstacles;
  }
  return fallback(level);
}

export function newRun(level, obstacles = makeRoute(level)) {
  return { level, obstacles, tick: 0, next: 0, air: 0, y: 0, v: 0, buffer: 0 };
}

export function press(run) {
  run.buffer = 11;
}

export function step(run, held) {
  run.tick++;
  if (run.buffer && !run.air) {
    run.buffer = 0;
    run.v = 170;
  }
  if (run.buffer) run.buffer--;
  if (run.air || run.v) flight(run, held);
  const obstacle = run.obstacles[run.next];
  if (obstacle) {
    if (contact(obstacle, run.tick, run.y)) return 'hit';
    if (run.tick > obstacle.last) run.next++;
  }
  if (run.tick >= run.level.ticks) return 'clear';
}
