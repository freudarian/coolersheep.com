// A small pixel grid for the farm. Integer scanlines keep slopes and circles crisp.
export function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function pixels(canvas, { seed = 59, wrapX = false } = {}) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const width = canvas.width;
  let originX = 0;
  function random(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  function rect(x, y, w, h, color) {
    x = Math.round(x);
    y = Math.round(y);
    w = Math.round(w);
    h = Math.round(h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    // Continue the same stroke across the seam of a repeating scenery strip.
    // Doing this here keeps the original leaf pattern and the order of layers.
    if (wrapX) {
      const left = originX + x;
      if (left < 0) ctx.fillRect(x + width, y, w, h);
      if (left + w > width) ctx.fillRect(x - width, y, w, h);
    }
  }
  function oval(x, y, w, h, color) {
    for (let i = -h; i <= h; i++) {
      const r = Math.round(w * Math.sqrt(1 - (i / (h + 0.4)) ** 2));
      rect(x - r, y + i, 2 * r + 1, 1, color);
    }
  }
  function line(x, y, x2, y2, size, color) {
    const steps = Math.ceil(Math.max(Math.abs(x2 - x), Math.abs(y2 - y))) || 1;
    for (let i = 0; i <= steps; i++) {
      rect(x + (x2-x) * i / steps, y + (y2-y) * i / steps, size, size, color);
    }
  }
  function at(x, y, paint) {
    const dx = Math.round(x);
    ctx.save();
    ctx.translate(dx, Math.round(y));
    originX += dx;
    paint();
    originX -= dx;
    ctx.restore();
  }
  return { ctx, rect, oval, line, at, random };
}
