// Each mark starts at a hoof print on the track. Use the print number for
// variation so a particular straw, petal or drop keeps its shape as it moves.
export function hoofTrail(p, x, ground, distance, scale, level, pace) {
  const { ctx, rect, line } = p;
  const spacing = 3.5;
  const lifetime = .16 * (.4 + .6 * pace);
  const length = level.speed * pace * lifetime;
  const newest = Math.floor(distance / spacing);
  ctx.save();
  for (let i = newest; i >= 0; i--) {
    const behind = distance - i * spacing;
    if (behind >= length) break;
    const age = behind / length;
    const drift = 5 + (i * 7 % 5);
    const rise = Math.sqrt(age) * drift * pace;
    const size = (2 + 2 * pace) * (1 - .65 * age);
    const left = Math.round(x - 15 - behind * scale);
    const top = Math.round(ground - 2 - rise);
    const spin = i * 2.4 + age * 4;
    ctx.globalAlpha = .95 - .6 * age;

    switch (level.trail) {
      case 'dust':
        rect(left, top + 1, size, size * .75, '#b78248');
        rect(left, top, size, size * .75, '#fff8dc');
        break;
      case 'straw': {
        const dx = Math.cos(spin) * (size + 2);
        const dy = Math.sin(spin) * (size + 2);
        const y = top - Math.sin(age*Math.PI) * (i%3)*3;
        line(left-1, y-1, left+dx-1, y+dy-1, 4, '#703114');
        line(left, y, left+dx, y+dy, 2, i%2 ? '#fff48a' : '#ffce21');
        rect(left, y, 2, 2, '#fffacb');
        break;
      }
      case 'leaves': {
        const dx = i%2 ? 1 : -1;
        rect(left, top, size+1, 3, '#235828');
        rect(left+dx, top-1, size, 2, '#99e53c');
        rect(left+dx*2, top-2, 2, 2, '#cefb5e');
        rect(left+1, ground-2-i%4, 2, 2, '#79381e');
        break;
      }
      case 'blossom': {
        const y = top + Math.sin(spin) * 3;
        rect(left, y+1, size, 3, '#ff83aa');
        rect(left-1, y, size, 2, '#fff4f0');
        rect(left+1, y-1, 2, 2, '#ffc4dd');
        break;
      }
      case 'foam': {
        const r = Math.max(1, Math.round(size/2));
        p.oval(left, top, r, r, '#efffff');
        rect(left, top, r, r, '#5ac3f6');
        rect(left-1, ground-2, size+1, 1, '#aeffff');
        break;
      }
      case 'wind': {
        const width = Math.round(size*2.7);
        rect(left, top, width, 1, '#fffde4');
        rect(left-2, top-1, 3, 1, '#fffde4');
        if (i%2) rect(left+2, top+2, width*.6, 1, '#e1fbff');
        break;
      }
      case 'splash': {
        // Drops fall back to the track, leaving little expanding ripples.
        const arc = 4 * age * (1-age);
        const y = ground - 2 - arc * (drift+3+i%3*2) * pace;
        rect(left, y, 2+i%2, 3+i%2, '#6dd5ff');
        rect(left, y, 2, 2, '#ffffff');
        if (i%2) {
          const dx = i%4===1 ? 3 : -2;
          line(left, ground-1, left+dx, ground-2-arc*5, 2, '#86dfff');
          rect(left-3, y+3, 1, 2, '#ffffff');
        }
        rect(left-age*3, ground+1, 2+age*7, 1, '#c6f5ff');
        break;
      }
      case 'chips': {
        const y = ground - 3 - Math.abs(Math.sin(age*5)) * drift * (1-age) * pace;
        rect(left-1, y-1, size+2, size+1, '#413953');
        rect(left, y, size, size*.7, '#c6bed0');
        rect(left, y, 2, 1, '#fff0d4');
        break;
      }
      case 'embers':
        rect(left-1, top-1, 5, 6, '#ff702947');
        rect(left, top, 2, i%2 ? 4 : 2, '#ff9226');
        rect(left, top, 2, 2, '#fff99c');
        break;
      case 'fireflies': {
        const y = top + 3*Math.sin(spin);
        rect(left-2, y-2, 7, 7, '#50e9ff35');
        rect(left, y, 2, 2, '#aaffef');
        if (i%3===0) {
          rect(left-2, y, 6, 1, '#eeffff');
          rect(left, y-2, 1, 6, '#eeffff');
        }
        break;
      }
      case 'foxglove':
        rect(left-1, top, 4, 3, '#8e36bb');
        rect(left, top-1, 3, 3, '#ee8dff');
        rect(left+1, top+1, 2, 2, '#fff0ff');
        rect(left+(i%2 ? 2 : -1), top-2, 2, 2, '#ffb2d8');
        break;
      case 'seeds':
        line(left, top+3, left+2, top, 1, '#ffca3c');
        rect(left, top, 5, 1, '#ffffdb');
        rect(left+1, top-1, 3, 1, '#fff8cc');
        rect(left, top+3, 2, 2, '#d38433');
        break;
    }
  }
  ctx.restore();
}
