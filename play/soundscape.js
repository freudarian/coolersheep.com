import { HZ } from './runner.js?v=20261226.4';

// Each row pairs two ambiences with six matching 240 ms hoof clips
// (four running contacts and two heavier landings).
const [birds, drops, brook, rain, wind, insects, orchard] = [0, 1, 2, 3, 4, 5, 6];
const surfaces = {
  //             slot   ambience, gain, rate      ambience, gain, rate
  dust:       [ 0, [birds,   .026, 1.00], [wind,    .012, .94]],
  straw:      [ 1, [wind,    .019, 1.27], [birds,   .013, .91]],
  leaves:     [ 2, [orchard, .023, 1.15], [birds,   .014, 1.12]],
  blossom:    [ 3, [birds,   .019,  .87], [orchard, .018, .93]],
  foam:       [ 4, [brook,   .033, 1.02], [birds,   .009, .95]],
  wind:       [ 5, [wind,    .033,  .89], [orchard, .009, 1.13]],
  splash:     [ 6, [rain,    .029, 1.00], [drops,   .023, 1.13]],
  chips:      [ 7, [brook,   .021,  .76], [wind,    .019, 1.16]],
  embers:     [ 8, [orchard, .016,  .77], [insects, .009, .78]],
  fireflies:  [ 9, [insects, .014,  .63], [wind,    .019, .74]],
  foxglove:   [10, [wind,    .027, 1.05], [insects, .008, .85]],
  seeds:      [11, [birds,   .022, 1.07], [wind,    .016, .79]]
};
const contacts = 7; // Both grounded poses in the four-frame, 14 fps stride.

export function createSoundscape(audio) {
  let surface, lastRun, lastTick, count = 0;
  const steps = new Set(), background = new Set();

  function sampleFile(name) {
    let request;
    // The site permits local modules but disables fetch. Load the packed
    // samples only on first use and keep muted sessions free of audio data.
    return () => request ??= import('./audio-clips.js')
      .then(clips => {
        const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(clips[name]) :
          Uint8Array.from(atob(clips[name]), c => c.charCodeAt(0));
        return audio.decodeAudioData(bytes.buffer);
      })
      .catch(() => { request = null; }); // A later start can retry.
  }
  const loadSteps = sampleFile('hooves');
  const loadFields = sampleFile('fields');
  let bank;

  function voice(buffer, rate, level, group) {
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = level;
    source.connect(gain).connect(audio.destination);
    const item = { source, gain };
    group.add(item);
    source.onended = () => group.delete(item);
    return item;
  }

  function fade(group, seconds) {
    const now = audio.currentTime;
    for (const { source, gain } of group) {
      gain.gain.setTargetAtTime(0, now, seconds / 6);
      source.stop(now + seconds);
    }
    group.clear();
  }

  function quietSteps() { fade(steps, .012); }

  function stop() {
    surface = null;
    quietSteps();
    fade(background, .06);
  }

  function start(level) {
    const next = surfaces[level.trail];
    if (surface === next) return;
    stop();
    surface = next;
    // The game can start before either file arrives. Only the current level
    // may start looping, even after a quick mute, pause or level change.
    loadSteps().then(decoded => { bank = decoded; });
    loadFields().then(buffer => {
      if (!buffer || surface !== next || background.size) return;
      const now = audio.currentTime;
      for (const [clip, volume, rate] of next.slice(1)) {
        const { source, gain } = voice(buffer, rate, 0, background);
        // Each seamless loop has 120 ms of matching audio on either side.
        source.loop = true;
        source.loopStart = clip * 6.48 + .12;
        source.loopEnd = source.loopStart + 6.24;
        gain.gain.setTargetAtTime(volume, now, .12);
        source.start(now, source.loopStart + (now * rate) % 6.24);
      }
    });
  }

  function step(run, landed) {
    if (!bank || !surface || audio.state !== 'running' || run.air) return;
    const beat = Math.floor(run.tick * contacts / HZ);
    if (!landed && beat === Math.floor((run.tick-1) * contacts / HZ)) return;
    // A landing replaces the nearest contact, including on a buffered jump.
    if (!landed && run === lastRun && run.tick - lastTick < 12) return;
    lastRun = run;
    lastTick = run.tick;
    const soft = beat % 2;
    const variant = landed ? 4 + count % 2 : 2 * soft + Math.floor(beat / 2) % 2;
    const rate = .96 + ((count++ * 7) % 11) * .008;
    const { source } = voice(bank, rate, landed ? .30 : soft ? .105 : .18, steps);
    source.start(audio.currentTime, (surface[0] * 6 + variant) * .24, .222);
  }

  return { start, stop, step, quietSteps };
}
