// All the character art, drawn in code. Nothing here is a photo.
// Coordinates are in "units"; each unit is K real pixels, which gives round shapes room for shading.
const K = 4, INK = "#3b2a4a";

const tint = (hex, f) => "#" + [1, 3, 5].map(i => {
  const v = parseInt(hex.slice(i, i + 2), 16);
  return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)).toString(16).padStart(2, "0");
}).join("");
const full = c => c.length === 4 ? "#" + [...c.slice(1)].map(x => x + x).join("") : c;

class Grid {
  // side: extra room left and right of the drawing
  constructor(w, h, side = 0) { this.w = w; this.h = h; this.side = side; this.W = (w + 2 * side) * K; this.H = h * K; this.px = new Array(this.W * this.H).fill(null); }
  dot(x, y, c) { if (x >= 0 && y >= 0 && x < this.W && y < this.H) this.px[y * this.W + x] = c; }
  // Fill every real pixel inside a box (in units) where color(x, y) returns something.
  fill(x0, y0, x1, y1, color) {
    for (let j = Math.floor(y0 * K); j < y1 * K; j++) for (let i = Math.floor(x0 * K); i < x1 * K; i++) {
      const c = color((i + .5) / K, (j + .5) / K);
      if (c) this.dot(i + this.side * K, j, c);
    }
    return this;
  }
  rect(x, y, w, h, c) {
    c = full(c);
    const r = Math.min(w, h) >= 2 ? .8 : 0, dark = tint(c, -.13);
    return this.fill(x, y, x + w, y + h, (a, b) => {
      const dx = Math.max(x + r - a, a - (x + w - r), 0), dy = Math.max(y + r - b, b - (y + h - r), 0);
      if (dx * dx + dy * dy > r * r && r) return null;
      return w >= 5 && c !== INK && a > x + w * .8 ? dark : c;
    });
  }
  // Ovals are shaded like balls lit from the top left, in four flat bands.
  oval(cx, cy, rx, ry, c, test) {
    c = full(c);
    const flat = Math.min(rx, ry) < 2.2 || c === INK, ramp = [tint(c, .28), c, tint(c, -.12), tint(c, -.24)];
    return this.fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy > 1 || (test && !test(x, y))) return null;
      if (flat) return c;
      const light = -(dx * .55 + dy * .83);
      return ramp[light > .52 ? 0 : light > -.3 ? 1 : light > -.68 ? 2 : 3];
    });
  }
  // The same ball, turned: for arms and legs that aren't straight up or flat.
  tilt(cx, cy, rx, ry, degrees, c) {
    c = full(c);
    const a = degrees * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), r = Math.max(rx, ry), ramp = [tint(c, .28), c, tint(c, -.12), tint(c, -.24)];
    return this.fill(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const u = ((x - cx) * cos + (y - cy) * sin) / rx, v = ((y - cy) * cos - (x - cx) * sin) / ry;
      if (u * u + v * v > 1) return null;
      const light = -((u * cos - v * sin) * .55 + (u * sin + v * cos) * .83);
      return ramp[light > .52 ? 0 : light > -.3 ? 1 : light > -.68 ? 2 : 3];
    });
  }
  line(x0, y0, x1, y1, t, c) {
    c = full(c);
    const r = t / 2, ax = x0 + r, ay = y0 + r, bx = x1 + r - ax, by = y1 + r - ay, len = bx * bx + by * by || 1, dark = tint(c, -.15);
    return this.fill(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1) + t, Math.max(y0, y1) + t, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / len)), dx = x - ax - s * bx, dy = y - ay - s * by;
      return dx * dx + dy * dy > r * r ? null : t >= 4 && dx + dy > r * .5 ? dark : c;
    });
  }
  poly(points, c, right = 1e9) {
    c = full(c);
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]), dark = tint(c, -.14);
    return this.fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i], [xj, yj] = points[j];
        if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (x > right ? dark : c) : null;
    });
  }
  both(fn) { fn(x => x, 1); fn(x => this.w - x, -1); return this; }     // draw something and its mirror image
  outline() {
    const old = this.px.slice(), W = this.W, H = this.H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (old[y * W + x]) continue;
      search: for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++)
        if (i * i + j * j <= 5 && x + i >= 0 && y + j >= 0 && x + i < W && y + j < H && old[(y + j) * W + x + i]) { this.dot(x, y, INK); break search; }
    }
    return this;
  }
  url() {
    const c = document.createElement("canvas"); c.width = this.W; c.height = this.H;
    const ctx = c.getContext("2d");
    this.px.forEach((p, i) => { if (p) { ctx.fillStyle = p; ctx.fillRect(i % this.W, Math.floor(i / this.W), 1, 1); } });
    return c.toDataURL();
  }
}

const SKIN = "#f5c39a", SKIN_D = "#d99a6c", WHITE = "#fff";

function person(o) {
  const g = new Grid(32, 32), skin = o.skin || SKIN, dark = o.skinD || SKIN_D, rx = 7.5;
  g.oval(16, 34, 12, 9, o.shirt || "#e8443a");
  if (o.long) g.rect(7, 8, 18, 19, o.hair);
  g.rect(13, 21, 6, 5, dark);
  g.oval(16, 14.5, rx, 9, skin);
  if (!o.long) g.both((m, d) => g.rect(d > 0 ? 16 - Math.round(rx) - 1 : 15 + Math.round(rx), 14, 2, 4, skin));
  if (o.beard) g.oval(16, 14.5, rx, 9, o.beard, o.lightBeard ? (x, y) => y > 22.2 - (x - 16) ** 2 * .13 : (x, y) => y > 18.4);
  if (o.short) g.oval(16, 9, rx + .5, 6, o.hair, (x, y) => y < 9 || ((x < 10 || x > 21) && y < 13)).rect(11, 3, 9, 2, o.hair);
  if (o.long) {
    g.oval(16, 9.5, 9, 7, o.hair, (x, y) => y < 8 || x < 11 && y < 14 || x > 20 && y < 14);
    g.rect(7, 9, 3, 18, o.hair).rect(22, 9, 3, 18, o.hair);
  }
  g.oval(13, 14.5, 1.3, 1.8, INK).oval(19, 14.5, 1.3, 1.8, INK).oval(12.6, 13.8, .45, .5, WHITE).oval(18.6, 13.8, .45, .5, WHITE);
  if (o.brows) g.rect(11, 11, 4, 1, o.brows).rect(17, 11, 4, 1, o.brows);
  if (o.glasses) for (const x of [9, 17]) {
    g.oval(x + 3, 14.3, 3.6, 3.4, INK).oval(x + 3, 14.3, 2.9, 2.7, "#e4f7ff").oval(x + 3, 14.5, 1.1, 1.4, INK).oval(x + 2.5, 13.9, .4, .45, WHITE);
  }
  if (o.glasses) g.rect(15, 13.5, 2, .8, INK);
  g.oval(16, 17, 1.3, .9, o.lightBeard ? "#e3a075" : dark);
  if (o.mouth === "grin") g.rect(11, 18, 10, 4, INK).rect(12, 19, 8, 2, WHITE).rect(11, 18, 1, 1, skin).rect(20, 18, 1, 1, skin);
  else g.oval(16, 19.8, 3, 1.8, "#8d3b32", (x, y) => y > 20);
  if (o.extra) o.extra(g);
  return g.outline();
}

// Round face, tortoiseshell glasses, rosy cheeks, a big smile, a classic PSG shirt and a receding buzz cut.
function buzzCut() {
  const g = new Grid(32, 32), skin = "#f6c3a2", dark = "#dc9c78", shell = "#6b3420", spot = "#b8662c", brow = "#a07452";
  g.oval(16, 34, 14.2, 9, "#1d2f6f").rect(13, 21, 6, 5, dark);
  g.oval(16, 14.5, 9, 9.4, skin).oval(16, 17.2, 8.9, 7, skin);
  g.both(m => g.oval(m(7), 15.4, 1.3, 2.1, skin).oval(m(6.9), 15.5, .5, 1.1, dark));
  // very short hair: thin on top, darker on the sides, receding at the temples
  g.fill(6, 4, 26, 14, (x, y) => {
    const u = Math.abs(x - 16), v = (y - 14.5) / 9.4;
    if ((u / 9) ** 2 + v * v > 1) return null;
    const line = u < 3 ? 6.8 - u * .1 : u < 5.6 ? 6.5 + (u - 3) * .6 : 8 + (u - 5.6) * 4;      // the hairline
    return y > line ? null : u > 6.6 ? "#7d5f4a" : u > 4.2 ? "#94735b" : "#b08c72";
  });
  g.both(m => g.oval(m(9.9), 19, 1.7, 1.1, "#f7a59a"));      // cheeks
  g.rect(13, 24.6, 6, 1.2, dark);
  // big bright eyes
  g.both(m => g.fill(m(11.9) - 4, 10, m(11.9) + 4, 18, (x, y) => Math.hypot((x - m(11.9)) / 3.7, (y - 14.3) / 3.4) < 1 ? shell : null).oval(m(11.9), 14.4, 2.9, 2.6, "#fbe3d2")
    .oval(m(12), 14.4, 2.3, 2.1, WHITE).oval(m(12.2), 14.5, 1.4, 1.7, "#6b4226").oval(m(12.2), 14.6, .8, 1.1, INK).oval(m(12.2) - .5, 13.8, .5, .55, WHITE).oval(m(12.2) + .5, 15.4, .25, .3, WHITE)
    .oval(m(9.3), 12.4, .55, .45, spot).oval(m(13.4), 11.4, .6, .35, spot).oval(m(8.7), 15.4, .4, .6, spot).oval(m(12.6), 17.3, .7, .35, spot));
  g.rect(15, 13.1, 2, .9, shell).rect(7.2, 13, 1.2, .9, shell).rect(23.6, 13, 1.2, .9, shell);
  g.both((m, d) => { const k = d > 0 ? 0 : -.8; g.line(m(9.3) + k, 9.9, m(11.2) + k, 9, .8, brow).line(m(11.2) + k, 9, m(13.6) + k, 9.4, .8, brow); });
  // nose, then a wide smile with teeth
  g.oval(16, 17, 1.4, .95, dark).oval(15.8, 16.7, .8, .55, "#fbd0b3");
  g.oval(16, 19, 4.4, 3.7, "#8d3b32", (x, y) => y > 19).oval(16, 19, 3.8, 3.1, WHITE, (x, y) => y > 19.3 && y < 20.7).oval(16, 22, 1.7, .7, "#e8757a", (x, y) => y < 22.4);
  g.both((m, d) => g.line(m(11.3) - (d > 0 ? 0 : .6), 18.4, m(11.9) - (d > 0 ? 0 : .6), 19.1, .6, dark));
  g.rect(10.75, 25.75, 10.5, 6.25, WHITE).rect(12.25, 25.5, 7.5, 6.5, "#e2203a").oval(16, 25.8, 4.6, 2.5, "#1d2f6f", (x, y) => y > 25.5).oval(16, 25.5, 3.6, 1.7, dark, (x, y) => y > 25);
  return g.outline();
}

// On his bike: thick wavy dark hair, white shirt, small calm smile.
function cyclist() {
  const g = new Grid(32, 32), hair = "#2a1d1b", shirt = "#f4f1ee";
  for (const x of [6.5, 25.5]) { g.oval(x, 26, 5.6, 5.6, "#30303c"); g.oval(x, 26, 4.1, 4.1, "#e9eef2"); g.rect(x - 1, 25, 2, 2, "#30303c"); }
  g.line(6, 25.5, 12, 21, 1.6, "#e8443a").line(12, 21, 21.5, 21, 1.6, "#e8443a").line(14, 25.5, 21.5, 21, 1.6, "#e8443a").line(6, 25.5, 14, 25.5, 1.6, "#e8443a").line(21.5, 18.5, 24.7, 25.5, 1.6, "#e8443a").line(20.5, 18, 24, 17.6, 1.3, INK);
  g.line(10.5, 18, 12.5, 15, 6, shirt).line(11.5, 20, 16.5, 21.5, 3, "#34436b").line(16.8, 21.6, 14.6, 27, 2.2, "#34436b").rect(13.8, 28, 4, 1.6, WHITE);
  g.line(16.5, 16.6, 20.5, 18, 2.4, shirt).oval(22.4, 18.6, 1.3, 1.2, SKIN);
  g.rect(14, 14, 4.5, 3.5, SKIN_D);
  g.oval(16.6, 8.8, 5.9, 7.2, SKIN).oval(10.8, 9.6, 1.4, 2, SKIN).oval(10.9, 9.7, .6, 1, SKIN_D);
  g.poly([[13.2, 15.4], [16, 17.6], [14, 19], [12, 16.4]], WHITE).poly([[19.4, 15.2], [16, 17.6], [18.4, 18.8], [20.4, 16.2]], WHITE);
  // hair: a full wavy top, short at the side
  for (const [x, y, r] of [[11.6, 5.2, 2.4], [13.6, 3.3, 2.6], [16.6, 2.7, 2.6], [19.6, 3.2, 2.5], [21.7, 4.9, 2.1]]) g.oval(x, y, r, r, hair);
  g.poly([[10.4, 4], [22.6, 4], [22.4, 6.6], [20, 5.4], [16.5, 6], [13, 5.6], [12.2, 8.6], [10.4, 8.4]], hair);
  g.line(13, 2.6, 15, 1.8, .5, "#5d4540").line(17.4, 1.8, 19.8, 2.6, .5, "#5d4540");
  // face
  g.line(13.4, 7.2, 15.6, 7, .8, hair).line(18, 7, 20.2, 7.2, .8, hair);
  g.oval(14.8, 9, .9, 1.2, INK).oval(19.4, 9, .9, 1.2, INK).oval(14.5, 8.6, .3, .35, WHITE).oval(19.1, 8.6, .3, .35, WHITE);
  g.oval(17.3, 11, 1, .75, SKIN_D).line(15.4, 13, 17.4, 13.3, .6, "#a5473d").line(17.2, 13.3, 19, 12.7, .6, "#a5473d");
  return g.outline();
}

// Short dark hair, thick eyebrows, googly glasses, square reddish beard, and a long nose.
function longNose() {
  const g = new Grid(32, 32), hair = "#4b3426", beard = "#a35a34", side = "#dd9f74";
  g.oval(16, 35, 13, 9, "#3b4557").poly([[11, 26], [21, 26], [18.5, 32], [13.5, 32]], "#8e2f42").poly([[13, 25.5], [19, 25.5], [17.5, 32], [14.5, 32]], WHITE);
  g.rect(13, 21, 6, 6, SKIN_D);
  g.both((m, d) => g.oval(m(8), 15.5, 1.6, 2.4, SKIN));
  g.oval(16, 14.5, 8, 10.3, SKIN);
  g.oval(16, 14.5, 8, 10.3, beard, (x, y) => y > 18.6 || Math.abs(x - 16) > 6.3 && y > 13.5);
  g.oval(16, 7.5, 8.4, 5.4, hair, (x, y) => y < 7.2 - Math.abs(x - 16) * .12 || Math.abs(x - 16) > 6.6);
  g.both((m, d) => g.rect(d > 0 ? 7.8 : 22.8, 7, 1.4, 6, hair));
  // eyes, glasses, eyebrows
  g.both(m => g.oval(m(12.2), 13.3, 3.3, 2.8, INK).oval(m(12.2), 13.3, 2.7, 2.2, "#f3fbff").oval(m(12.4), 13.4, 1.1, 1.4, INK).oval(m(12.4) - .4, 12.8, .4, .45, WHITE));
  g.rect(15, 12.5, 2, .7, INK).rect(8, 12.5, 1.2, .7, INK).rect(22.8, 12.5, 1.2, .7, INK);
  g.line(9.6, 9.3, 14, 9, 1.1, "#38241a").line(21.3, 9.3, 16.9, 9, 1.1, "#38241a");
  // moustache and smile, then the nose on top
  g.oval(16, 20, 4.6, 1.5, "#8c4827").oval(16, 21, 2.9, 1.5, "#8d3b32", (x, y) => y > 21).rect(14, 21, 4, .5, WHITE);
  g.poly([[15.2, 12.2], [16.8, 12.2], [18.1, 18.6], [13.9, 18.6]], "#f0b48a", 16.8).oval(16, 18.6, 2.1, 1.5, "#f0b48a");
  g.rect(15.4, 13, .5, 5, "#ffdcbc").line(17.3, 13.5, 18, 18, .4, side).oval(15, 19.5, .5, .35, "#8f5030").oval(17, 19.5, .5, .35, "#8f5030");
  return g.outline();
}

// Blue and gold cap with "GSW" on the front, semi-long hair tucked behind the ears.
function capFan() {
  const g = new Grid(32, 32), hair = "#4a2c1c";
  g.oval(16, 34, 12, 9, WHITE);
  g.both((m, d) => g.poly([[m(12), 9], [m(5.8), 9], [m(5), 16], [m(5), 22], [m(6.2), 23.6], [m(9), 23.2], [m(12), 21]], hair).line(d > 0 ? 6.6 : 24.9, 18.5, d > 0 ? 6.4 : 25.1, 22, .5, "#6d4530"));
  g.rect(13, 21, 6, 5, SKIN_D);
  g.oval(16, 14.5, 7.5, 9.3, SKIN);
  g.both((m, d) => g.oval(m(8), 15.4, 1.7, 2.5, SKIN).oval(m(8), 15.5, .7, 1.3, SKIN_D).line(d > 0 ? 8.7 : 22.2, 10, d > 0 ? 7 : 23.9, 12.6, 1.1, hair));
  g.oval(13, 14.5, 1.3, 1.8, INK).oval(19, 14.5, 1.3, 1.8, INK).oval(12.6, 13.8, .45, .5, WHITE).oval(18.6, 13.8, .45, .5, WHITE);
  g.oval(16, 17, 1.3, .9, SKIN_D).oval(16, 19.8, 3, 1.8, "#8d3b32", (x, y) => y > 20);
  g.oval(16, 8.6, 9.6, 8, "#1d428a", (x, y) => y < 9).rect(5.5, 8.6, 21, 2.2, "#ffc72c");
  const letters = [".###..###.#...#", "#....#....#...#", "#.##..##..#.#.#", "#..#....#.#.#.#", ".###.###...#.#."];
  letters.forEach((row, j) => [...row].forEach((c, i) => { if (c === "#") g.rect(10.5 + i * .75, 3.75 + j * .75, .75, .75, "#ffc72c"); }));
  return g.outline();
}

// Eyes with lashes, eyebrows, a nose and a smile with teeth, for the two ladies below.
function brightFace(g, dark, brow) {
  g.oval(13, 14.3, 1.4, 1.8, INK).oval(19, 14.3, 1.4, 1.8, INK).oval(12.6, 13.6, .5, .55, WHITE).oval(18.6, 13.6, .5, .55, WHITE);
  g.both(m => g.line(m(11.6) - .3, 12.7, m(10.7) - .3, 12.1, .6, INK).line(m(11) - .35, 10.9, m(12.3) - .35, 10.4, .7, brow).line(m(12.3) - .35, 10.4, m(14) - .35, 10.8, .7, brow));
  g.oval(16, 17.1, 1.4, .9, dark).oval(16, 19, 3.6, 2.9, "#8d3b32", (x, y) => y > 19).rect(13.2, 19, 5.6, 1, WHITE);
}

// Long braids over one shoulder, gold hoops, navy jacket.
function braids() {
  const g = new Grid(32, 32), skin = "#c98d62", dark = "#a56c45", hair = "#2b1d1b", shine = "#5a4038";
  g.oval(16, 35, 13, 9, "#27304f").poly([[12, 25.5], [20, 25.5], [16, 32]], skin);
  g.line(7, 9, 5.6, 16, 1.5, hair).line(5.6, 16, 6.4, 23, 1.5, hair);
  g.rect(13, 21, 6, 5, dark);
  g.oval(16, 14.5, 7.4, 9, skin);
  g.both(m => g.oval(m(8.2), 15.5, 1.3, 2, skin));
  g.oval(16, 8.6, 9, 7.6, hair, (x, y) => y < 6.2 + Math.abs(x - 14) * .42 || x > 23.2 || x < 9.2 && y < 13);
  for (const [x, y, a, b] of [[14, 5.6, 17, 1.6], [11.4, 6.6, 13.4, 1.8], [9.4, 8.4, 10.2, 3.6], [17, 6.4, 20.6, 2.6], [19.6, 7.6, 23, 4.8]]) g.line(x, y, a, b, .5, shine);
  for (const [x, y, a, b] of [[22.4, 8, 22.6, 30], [23.6, 9, 24.8, 30], [24.4, 11, 27, 29]]) {
    g.line(x, y, a, b, 2.1, hair);
    for (let t = .08; t < 1; t += .1) g.line(x + (a - x) * t + .4, y + (b - y) * t + .5, x + (a - x) * t + 1.2, y + (b - y) * t + 1.1, .5, shine);
  }
  brightFace(g, dark, "#2b1d1b");
  for (const x of [8, 23.4]) g.fill(x - 2, 17, x + 2, 21.4, (a, b) => { const r = Math.hypot(a - x, b - 19.1); return r < 1.75 && r > 1 ? "#ffc93c" : null; });
  return g.outline();
}

// Hair tied up in a puff, with a curly fringe.
function curls() {
  const g = new Grid(32, 32), skin = "#dca67c", dark = "#ba7d55", hair = "#3a2320", shine = "#8a5d50";
  const curl = (x, y, r) => g.oval(x, y, r, r, hair).fill(x - r, y - r, x + r, y + r, (a, b) => { const d = Math.hypot(a - x, b - y) / r; return d > .42 && d < .66 && a < x + r * .2 ? shine : null; });
  g.oval(16, 35, 12.5, 9, "#f2b632").poly([[12.4, 25.6], [19.6, 25.6], [18, 29], [14, 29]], skin);
  for (const [x, y] of [[11.6, 4.6], [20.4, 4.6], [13.4, 3], [18.6, 3], [16, 2.8]]) curl(x, y, 2.3);
  g.rect(13, 21, 6, 5, dark);
  g.oval(16, 9.6, 8.5, 6.6, hair);
  g.oval(16, 14.8, 7.3, 8.8, skin);
  g.both(m => g.oval(m(8.3), 15.5, 1.3, 2, skin).oval(m(8.2), 18.2, .7, .7, "#ffc93c"));
  g.oval(16, 9.6, 8.5, 6.6, hair, (x, y) => y < 7.4 || Math.abs(x - 16) > 6.9 && y < 12.5);
  g.rect(11.6, 4.9, 8.8, 1.3, "#ef5b7f");
  for (const [x, y, r] of [[12.4, 7.4, 2], [19.6, 7.4, 2], [16, 7.2, 2], [9.8, 9.6, 2.1], [22.2, 9.4, 2.1], [12.3, 9.3, 1.9], [19.7, 9.1, 1.9], [14.7, 8.9, 1.9], [17.2, 9.2, 1.9], [9.1, 12.4, 1.5], [22.9, 12, 1.5]]) curl(x, y, r);
  brightFace(g, dark, "#3a2320");
  return g.outline();
}

// The basketball guests. x, y is the middle of the face.
const STARS = {
  wemby: { tall: 112, wide: 9.5, skin: "#bb8660", dark: "#9a6a48", face: 6.6, shirt: "#24242c", trim: "#dfe3ea", number: "1", ball: true },
  curry: { tall: 80, wide: 10.5, skin: "#e3b58d", dark: "#c4926a", face: 7, shirt: "#1d428a", trim: "#ffc72c", number: "30", ball: true },
  lebron: { tall: 90, wide: 14, skin: "#8d5b3d", dark: "#6c422a", face: 7.6, shirt: "#fdb927", trim: "#552583", number: "23", ball: true },
};
// A plain neck with the chin's shadow on it, ending in a round collar.
function starNeck(g, x, y, half, o) {
  g.fill(x - half - 1.4, y, x + half + 1.4, y + 9, (a, b) => {
    const side = Math.abs(a - x), low = b - y - 6;
    if (low > 0 ? (side / (half + 1.4)) ** 2 + (low / 2.4) ** 2 > 1 : side > half) return null;
    return b < y + 3.4 - side * side * .08 ? o.dark : o.skin;
  });
}
function starHead(g, x, y, id) {
  const o = STARS[id], hair = "#1f1614", rx = o.face, L = (a, b, c, d, t, k) => g.line(x + a - t / 2, y + b - t / 2, x + c - t / 2, y + d - t / 2, t, k);
  g.oval(x - rx, y + 1, 1.4, 2.1, o.skin).oval(x + rx, y + 1, 1.4, 2.1, o.skin).oval(x, y, rx, 9, o.skin);
  if (id === "lebron") {
    g.oval(x, y, rx, 9, hair, (a, b) => b > y + 5.4 || Math.abs(a - x) > rx - 1.5 && b > y + .5);
    g.oval(x, y - 3.5, rx + .3, 6, hair, (a, b) => b < y - 5.6).rect(x - rx - .1, y - 6.4, 2 * rx + .2, 2.3, WHITE);
  } else if (id === "curry") {
    g.oval(x, y, rx, 9, "#4a3024", (a, b) => b > y + 7 || Math.abs(a - x) > rx - .9 && b > y + 2);
    g.oval(x, y - 3.2, rx + .3, 6.4, hair, (a, b) => b < y - 5 || Math.abs(a - x) > rx - .9 && b < y - 1.5);
  } else {
    g.oval(x, y - 3.4, rx + .2, 5.6, hair, (a, b) => b < y - 4.8 || Math.abs(a - x) > rx - .8 && b < y - 1.5);
    for (const [a, b] of [[-5, -7], [-2.6, -8.6], [0, -9.2], [2.6, -8.6], [5, -7], [-3.4, -6.4], [3.4, -6.4], [0, -6.8]]) g.oval(x + a, y + b, 1.9, 1.9, hair).oval(x + a - .5, y + b - .5, .45, .45, "#5b423a");
  }
  for (const s of [-1, 1]) g.oval(x + 3 * s, y - .3, 1.2, 1.5, INK).oval(x + 3 * s - .4, y - .9, .4, .45, WHITE), L(1.7 * s, -2.9, 4.5 * s, -3.2, .9, hair);
  g.oval(x, y + 2.5, 1.7, 1, o.dark);
  if (id !== "wemby") L(-2.6, 4.3, 2.6, 4.3, .8, hair);
  g.oval(x, y + 4.7, 3.1, 2.6, "#5d221d", (a, b) => b > y + 4.7).rect(x - 2.4, y + 4.7, 4.8, 1, WHITE);
}
const DIGITS = { 0: ["###", "#.#", "#.#", "#.#", "###"], 1: [".#.", "##.", ".#.", ".#.", "###"], 2: ["###", "..#", "###", "#..", "###"], 3: ["###", "..#", ".##", "..#", "###"] };
function jerseyNumber(g, x, y, size, o) {
  const wide = o.number.length * 4 - 1;
  [...o.number].forEach((n, k) => DIGITS[n].forEach((row, j) => [...row].forEach((c, i) => { if (c === "#") g.rect(x + (k * 4 + i - wide / 2) * size, y + j * size, size, size, o.trim); })));
}
function lebronFace() {
  const g = new Grid(32, 32), o = STARS.lebron;
  g.oval(16, 35, 14, 10, o.skin).poly([[8, 25], [24, 25], [25, 32], [7, 32]], o.shirt);
  starNeck(g, 16, 19.4, 3.8, o);
  jerseyNumber(g, 16, 28.2, .75, o);
  starHead(g, 16, 13, "lebron");
  return g.outline();
}
// A whole guest, on the same scale as the mascot. Heights are roughly to scale with each other.
export const starSize = id => [56, STARS[id].tall];
export function starURL(id) {
  return cache["star " + id] ||= (() => {
    const o = STARS[id], H = o.tall, g = new Grid(56, H), x = 28, w = o.wide, hip = 27 + (H - 27) * .4, knee = hip + (H - hip) * .38, t = w * .5;
    for (const s of [-1, 1]) {
      const leg = x + s * w * .5;
      g.rect(leg - t * .42, knee - 2, t * .84, H - knee - 3, o.skin).rect(leg - t * .5, H - 9, t, 4, WHITE).oval(leg + s * .6, H - 3.6, t * .85, 2.6, o.trim).rect(leg + s * .6 - t * .85, H - 3, t * 1.7, 1.6, WHITE);
      g.poly([[x, hip - 2], [x + s * w * .85, hip - 2], [x + s * w * 1.02, knee], [x + s * .8, knee]], o.shirt).poly([[x + s * w * .75, hip], [x + s * w * .87, hip], [x + s * w * 1.02, knee], [x + s * w * .85, knee]], o.trim);
    }
    // one arm up, one hand on the ball
    const arm = o.wide * .42;
    g.line(x - w - arm / 2, 27, x - w - 5 - arm / 2, 37, arm + 1, o.skin).line(x - w - 5 - arm / 2, 37, x - w - 6 - arm / 2, 20, arm, o.skin).oval(x - w - 6, 18.5, 3, 3.2, o.skin);
    g.line(x + w - arm / 2, 27, x + w + 4 - arm / 2, 27 + (hip - 27) * .6, arm + 1, o.skin).line(x + w + 4 - arm / 2, 27 + (hip - 27) * .6, x + w + 1 - arm / 2, hip, arm, o.skin);
    g.poly([[x - w, 26], [x + w, 26], [x + w * .86, hip], [x - w * .86, hip]], o.shirt, x + w * .6).oval(x - w + .4, 27.6, 2.1, 2.1, o.skin).oval(x + w - .4, 27.6, 2.1, 2.1, o.skin).rect(x - w * .86, hip - 1.4, w * 1.72, 1.4, o.trim);
    starNeck(g, x, 20, id === "lebron" ? 4 : 3.2, o);
    jerseyNumber(g, x, 31, 1.4, o);
    const bx = x + w + 5, by = hip + 3;
    g.oval(bx, by, 5.6, 5.6, "#ef8a35").rect(bx - 5.4, by - .3, 10.8, .6, INK).rect(bx - .3, by - 5.4, .6, 10.8, INK);
    g.oval(x + w + 1, hip + .5, 2.4, 2.2, o.skin);
    starHead(g, x, 12.5, id);
    return g.outline().url();
  })();
}

const HAIR = "#8a5733", STUBBLE = "#dca079";
const creature = fn => { const g = new Grid(32, 32); fn(g); return g.outline(); };

export const AVATARS = {
  clem: { bg: "#7ed3a5", art: () => person({ long: true, hair: HAIR, beard: STUBBLE, lightBeard: true, brows: "#54301a", shirt: "#26304f",
    extra: g => g.rect(13, 25, 6, 2, WHITE).rect(15, 26, 2, 6, "#1f7a4d") }) },
  specs: { bg: "#ffd35c", art: buzzCut },
  cap: { bg: "#ff9d5c", art: capFan },
  bike: { bg: "#8fd8ff", art: cyclist },
  nose: { bg: "#c7a6ff", art: longNose },
  robot: { bg: "#ff8fa3", art: () => creature(g => g.rect(15, 2, 2, 4, "#8a97a8").rect(14, 1, 4, 2, "#e8443a").rect(7, 6, 18, 16, "#b9c6d6").rect(10, 10, 4, 4, "#39e0ff").rect(18, 10, 4, 4, "#39e0ff").rect(10, 17, 12, 3, INK).rect(12, 17, 1, 3, WHITE).rect(15, 17, 1, 3, WHITE).rect(18, 17, 1, 3, WHITE).rect(5, 11, 2, 6, "#8a97a8").rect(25, 11, 2, 6, "#8a97a8").rect(13, 22, 6, 3, "#8a97a8").rect(6, 25, 20, 7, "#8a97a8")) },
  cat: { bg: "#a5e3a0", art: () => creature(g => { g.oval(16, 33, 11, 9, "#f08a2c").both((m, d) => g.line(m(d > 0 ? 7 : 9), 4, m(d > 0 ? 9 : 11), 9, 4, "#f08a2c")); g.oval(16, 15, 10.5, 9, "#f08a2c").rect(15, 6, 2, 5, "#b85a10").rect(10, 12, 3, 4, "#caff5c").rect(19, 12, 3, 4, "#caff5c").rect(11, 12, 1, 4, INK).rect(20, 12, 1, 4, INK).oval(16, 20, 5, 3, "#ffe2c2").rect(15, 17, 2, 2, "#e8443a").rect(13, 21, 6, 1, INK); }) },
  braids: { bg: "#ffc2a1", art: braids },
  curls: { bg: "#8fdcd3", art: curls },
  wizard: { bg: "#6bc5b8", art: () => person({ beard: "#e9e9f2", brows: "#e9e9f2", shirt: "#5a3fb0", extra: g => { g.oval(16, 24, 6, 7, "#e9e9f2", (x, y) => y > 20); g.poly([[16, 0], [25, 10], [7, 10]], "#7a5fd0", 18); g.rect(4, 9, 24, 2, "#3f2a85").rect(15, 4, 2, 2, "#ffcf33").rect(18, 7, 1, 1, "#ffcf33"); } }) },
  pirate: { bg: "#5ca8e0", art: () => person({ beard: "#3a2418", shirt: "#8c2f39", extra: g => g.oval(16, 9, 11, 7, "#241d2e", (x, y) => y < 9).rect(4, 8, 24, 2, "#241d2e").rect(14, 4, 4, 3, WHITE).rect(17, 12, 5, 5, INK).rect(9, 11, 14, 1, INK) }) },
  viking: { bg: "#c2e05c", art: () => person({ beard: "#e07b2e", brows: "#b85a10", shirt: "#7a5a3a", extra: g => g.oval(16, 25, 6, 5, "#e07b2e", (x, y) => y > 20).oval(16, 9, 9, 7, "#9aa7b8", (x, y) => y < 9).rect(7, 8, 18, 2, "#ffcf33").rect(4, 2, 3, 6, "#fff3d6").rect(25, 2, 3, 6, "#fff3d6").rect(5, 7, 3, 2, "#fff3d6").rect(24, 7, 3, 2, "#fff3d6") }) },
  granny: { bg: "#ffb3da", art: () => person({ short: true, hair: "#dcdfe8", glasses: true, shirt: "#a05bc0", extra: g => g.oval(16, 3.500, 4, 3.500, "#dcdfe8").rect(12, 26, 8, 1, WHITE) }) },
  dino: { bg: "#ffe08a", art: () => creature(g => g.oval(13, 32, 10, 10, "#3fa45b").rect(8, 8, 9, 20, "#3fa45b").oval(17, 11, 10, 7, "#3fa45b").rect(17, 14, 11, 3, INK).rect(18, 14, 2, 1, WHITE).rect(22, 14, 2, 1, WHITE).rect(26, 14, 1, 1, WHITE).rect(17, 17, 9, 2, "#3fa45b").rect(16, 7, 3, 3, WHITE).rect(17, 8, 2, 2, INK).rect(5, 7, 3, 3, "#ffcf33").rect(4, 13, 4, 3, "#ffcf33").rect(4, 19, 4, 3, "#ffcf33").rect(11, 25, 5, 7, "#a8e3a0")) },
  banana: { bg: "#9fb4ff", art: () => creature(g => g.oval(16, 17, 7, 14, "#ffd93b").rect(14, 1, 4, 4, "#6b4a1e").oval(20, 18, 2, 11, "#f0b91f").rect(11, 12, 3, 3, INK).rect(17, 12, 3, 3, INK).rect(11, 12, 1, 1, WHITE).rect(17, 12, 1, 1, WHITE).rect(12, 18, 7, 3, INK).rect(13, 18, 5, 1, WHITE).rect(5, 17, 4, 2, "#ffd93b").rect(23, 17, 4, 2, "#ffd93b")) },
  lebron: { bg: "#b79be8", art: lebronFace, reserved: true },      // the benchmark player: nobody can pick him
};

// Where the clown nose goes, for faces whose nose is not in the usual place.
const NOSES = { bike: [17.3, 11, .65], nose: [16, 18.6], robot: [16, 15.4], cat: [16, 18], lebron: [16, 15.5], dino: [26.8, 11.6], banana: [15.5, 16.5] };

const cache = {};
export function avatarURL(id, clown) {
  if (!Object.hasOwn(AVATARS, id)) id = "robot";
  return cache[id + (clown ? " clown" : "")] ||= (() => {
    const g = AVATARS[id].art(), [x, y, r = 1] = NOSES[id] || [16, 17];
    if (clown) g.oval(x, y, 2.8 * r + .5, 2.8 * r + .5, INK).oval(x, y, 2.8 * r, 2.8 * r, "#f0283c").oval(x - r, y - 1.1 * r, .8 * r, .6 * r, "#ffffff");
    return g.url();
  })();
}

// The mascot: enormous arms, very small legs. pose: one of POSES, "hips" or "cheer". mood: "happy", "sad" or "proud".
export const POSES = ["flex", "egypt", "archer", "crab"];     // his bodybuilding poses, a new one each day
// bulk goes from 0 (already ripped) to 1 (absurd): the upper body grows, the head and legs do not.
export function mascotURL(pose, mood, bulk = 0) {
  return cache[pose + mood + bulk] ||= drawMascot(pose, mood, bulk).url();
}
const sideRoom = bulk => Math.ceil(bulk * 18);
export const mascotWidth = bulk => (80 + 2 * sideRoom(bulk)) * 3.75;      // width on the page, in pixels

function drawMascot(pose, mood, bulk) {
  const g = new Grid(80, 84, sideRoom(bulk)), out = x => 40 - (40 - x) * (1 + .4 * bulk), fat = 1 + .65 * bulk, S = "#f6bf94", D = "#c98357", cheer = pose === "cheer", up = pose === "flex" || cheer;
  // legs, shoes, shorts
  g.both((m, d) => {
    g.oval(m(35.5), 71, 2.8, 6.5, S).oval(m(35), 79, 4, 2.6, "#ef5b4f").rect(m(35) - 4, 80, 8, 1.4, "#ffffff");
  });
  g.poly([[30.5, 57], [49.500, 57], [50, 68.500], [41.500, 68.500], [40, 64], [38.500, 68.500], [30, 68.500]], "#4a6fd0", 45).rect(30.5, 56.500, 19, 2.2, "#ffd257");
  // back and waist
  g.poly([[21, 30], [59, 30], [59, 37], [55, 45], [49, 57], [31, 57], [25, 45], [21, 37]].map(([x, y]) => [y < 50 ? out(x) : x, y]), S, 52);
  g.both((m, d) => {
    const E = (x, y, rx, ry, c = S) => g.oval(m(out(x)), y, rx * fat, ry * fat, c), T = (x, y, rx, ry, a) => g.tilt(m(out(x)), y, rx * fat, ry * fat, a * d, S);
    E(31, 28.500 - bulk * 2, 9, 4.500 + bulk);
    if (pose === "egypt") {
      // one forearm up, one down, flat hands
      const y = d > 0 ? 1 : -1, hand = 32 - y * 20.500;
      E(6.500, hand, 6, 2.300); E(8, hand + y * 2, 1.300, 2.400); E(10.500, 32 - y * 11, 4.300, 9.500);
      E(12.500, 33, 7.500, 5.500); E(20.500, 32, 7.300, 7);
    } else if (pose === "archer") {
      if (d > 0) {
        T(8.500, 18, 8.500, 4.300, 52); T(14, 26, 8.500, 6, 45); E(20.500, 32, 7.300, 7); E(5, 12, 4.600, 4.400);
        for (const y of [-1.500, .500, 2.500]) g.rect(m(out(5.500)) - 1.500, 12 + y, 3, .5, D);
      }
      else { E(12.500, 33, 8.500, 6.300); E(20.500, 33, 7.300, 7); }
    } else if (pose === "crab") {
      E(31, 27.500 - bulk * 2, 9.500, 5.500); E(12.500, 40.500, 6.300, 9); E(19.500, 33, 8, 7.500);
    } else if (up) {
      E(5.500, cheer ? 20 : 22, 4.400, cheer ? 11 : 9.500);
      E(12.500, 34, 8, 5); E(12, 29.500, 7, 6.500); E(20.500, 32, 7.300, 7);
      E(8, cheer ? 9 : 12, 4.600, 4.400);
      for (const y of [-1.500, .500, 2.500]) g.rect(m(out(9.500)) - 1.500, (cheer ? 9 : 12) + y, 3, .5, D);
    } else {
      E(20, 57, 4.800, 4.200); E(15, 50, 5, 7.500); E(13.500, 40, 6.300, 8.500); E(19.500, 33, 7.500, 7.200);
      for (const y of [56, 57.500, 59]) g.rect(m(out(21.500)) - 1.500, y, 3, .5, D);
    }
    const pec = (y, ry, c) => g.oval(m(31.7 - bulk * 5), y, 8.300 + bulk * 5, ry + bulk * 2.8, c);
    pec(37.800, 6, D); pec(36.800, 6.200, S); g.oval(m(26.5 - bulk * 8), 39.500 + bulk * 1.5, 1, .8, "#b9694c");
    for (const y of [45.500, 49.700, 53.900]) { g.oval(m(36.600), y + .6, 3.300, 2.100, D).oval(m(36.600), y, 3.300, 2.100, S); g.oval(m(36.600) - 1, y - .7, 1.200, .5, "#ffe3c9"); }
  });
  g.rect(39.700, 31, .6, 25, D);
  // forearms that come in front of the chest
  g.both((m, d) => {
    const X = x => m(out(x)), arm = (x, y, rx, ry, a) => g.tilt(X(x), y + .7, rx * fat + .5, ry * fat + .5, a * d, "#a86f4b").tilt(X(x), y, rx * fat, ry * fat, a * d, S);
    const fist = (x, y) => { g.oval(X(x), y, 4.400 * fat + .5, 4.200 * fat + .5, "#a86f4b").oval(X(x), y, 4.400 * fat, 4.200 * fat, S); for (const k of [-1.500, 0, 1.500]) g.rect(X(x) - 1.500, y + k, 3, .5, D); };
    if (pose === "archer" && d < 0) { arm(14.500, 28.500, 9.500, 4.200, -10); fist(24.500, 27); }
    if (pose === "crab") { arm(21, 50, 10, 4.700, 18); fist(32, 53); }
  });
  // hair behind, neck, head
  g.oval(40, 13.500, 11.500, 12.500, HAIR).rect(28.500, 13, 23, 15.500, HAIR);
  for (const x of [30, 31.700, 48, 49.700]) g.rect(x, 13, .5, 14.500, x < 40 ? "#a3693f" : "#5a3319");
  // thick neck, a crisp jawline, then a square head
  g.rect(33.5, 21, 13, 10, S).poly([[32, 21], [48, 21], [45.8, 25.3], [42.8, 27.2], [37.2, 27.2], [34.2, 25.3]], "#8f5636");
  const jaw = [[32, 12], [48, 12], [47.8, 20.8], [45.4, 24.8], [42.6, 26.6], [37.4, 26.6], [34.6, 24.8], [32.2, 20.8]];
  g.oval(40, 12.5, 8, 9.5, S).poly(jaw, S, 45.6);
  // stubble: follows the jaw, clear of the mouth
  g.fill(32, 15, 48, 26.6, (x, y) => {
    const side = Math.abs(x - 40), edge = y < 20.8 ? 7.8 : y < 24.8 ? 7.8 - (y - 20.8) * .6 : 5.4 - (y - 24.8) * 1.55;
    return side < edge && (y > 23.6 || side > 6.5 - Math.max(0, y - 19) * .55 && y > 16) ? (x > 45.6 ? "#bd8560" : "#d39a74") : null;
  });
  g.rect(39.75, 24.6, .5, 1.5, "#a86f4b");                                                                   // chin dimple
  g.line(34, 17.6, 35.6, 20, .5, D).line(45.5, 17.6, 43.9, 20, .5, D);                                        // cheekbones
  g.oval(40, 8, 9, 6.500, HAIR, (x, y) => y < 5 + Math.abs(x - 39) * .75);
  g.line(35, 5, 32, 11, .6, "#a3693f").line(43, 5, 47, 10, .6, "#a3693f");
  // face: narrow brown eyes under heavy eyebrows
  const brow = "#45260f", eyes = open => g.both(m => g.oval(m(36.3), 14.2, 2.1, open, "#ffffff").oval(m(36.5), 14.2, 1.15, open, "#7a4520").oval(m(36.5), 14.2, .6, Math.min(.75, open), "#24120a").oval(m(36.5) - .4, 13.8, .3, .3, "#ffffff"));
  if (mood === "sad") {
    eyes(1.7);
    g.both(m => g.poly([[m(33.4), 12.2], [m(33.6), 11], [m(38), 9.4], [m(38.2), 10.9]], brow));
    g.line(37.300, 22.3, 40, 21, .8, "#8d3b32").line(40, 21, 42.400, 22.3, .8, "#8d3b32");
    g.oval(34.6, 18.500, 1.300, 1.800, "#6fcfff").poly([[33.6, 18], [34.6, 15.500], [35.6, 18]], "#6fcfff");
  } else {
    if (mood === "proud") g.both(m => g.oval(m(36.200), 14, 3.300, 2.400, INK).oval(m(36.200) - 1, 13.200, 1.100, .6, "#a9b6ff")).rect(33, 12, 14, .9, INK);
    else eyes(1.3);
    g.both(m => g.poly([[m(32.9), 11.4], [m(33.4), 9.8], [m(38.9), 11.6], [m(38.7), 13.2]], brow));
    g.poly([[35.6, 20], [44.4, 20], [43.6, 22.2], [42, 23.2], [38, 23.2], [36.4, 22.2]], INK).poly([[36.3, 20.5], [43.7, 20.5], [43.2, 21.8], [36.8, 21.8]], "#ffffff");
  }
  g.poly([[39.3, 12.8], [40.7, 12.8], [41.7, 17.6], [38.3, 17.6]], "#eeb084", 40.6).oval(40, 17.5, 1.9, 1.1, "#e3a075").rect(39.5, 13, .4, 4, "#ffe3c9");
  // collarbones
  g.line(38.500, 31, 31, 29.300, .7, D).line(41.500, 31, 49, 29.300, .7, D);
  return g.outline();
}

// Side view for the push-up animation.
export function pushupURL(down) {
  return cache["push" + down] ||= (() => {
    const g = new Grid(84, 44), S = "#f2b88c", D = "#cf8a5e", o = down ? 9 : 0;
    g.line(52, 22 + o, 73, 33 + Math.round(o / 4), 5, S).rect(73, 33, 5, 7, "#e8443a");
    g.line(42, 17 + o, 54, 23 + o, 9, "#2b4fa8");
    g.oval(33, 19 + o, 14, 8, S).oval(33, 24 + o, 11, 2.500, D);
    if (down) g.line(25, 28, 17, 27, 6, S).line(17, 28, 21, 36, 5, S); else g.line(23, 19, 22, 28, 7, S).line(22, 28, 22, 36, 5, S);
    g.oval(25, 20 + o, 6, 6, S).oval(24, 18 + o, 3, 2, "#ffd9b5").rect(18, 38, 10, 3, S);
    g.oval(14, 13 + o, 8, 8, HAIR).rect(14, 13 + o, 8, 11, HAIR).oval(11, 14 + o, 6, 7, "#ffd9b5").oval(11, 14 + o, 6, 7, STUBBLE, (x, y) => y > 18.500 + o);
    g.oval(12, 8 + o, 8, 4, HAIR).rect(7, 12 + o, 2, 3, INK).rect(6, 10 + o, 4, 1, "#54301a").rect(7, 18 + o, 4, 1, down ? INK : WHITE);
    return g.outline().url();
  })();
}
