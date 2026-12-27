// A tiny sprite renderer. Characters are built from 3D blobs, lit from the top left, then reduced
// to a few colors per material with dithering, like the pre-rendered sprites of the early 2000s.
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const SHADE = [52, 24, 78], GLOW = [255, 246, 214];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const LIGHT = [-.49, -.64, .59];

const ramps = {};
const ramp = hex => ramps[hex] ||= (c => [mix(c, SHADE, .72), mix(c, SHADE, .46), mix(c, SHADE, .27), mix(c, SHADE, .12), c, mix(c, GLOW, .32), mix(c, GLOW, .64)])(rgb(hex));

export class Scene {
  constructor(w, h) {
    this.w = w; this.h = h; this.cx = w / 2;
    this.z = new Float32Array(w * h).fill(-1e6);
    this.n = new Float32Array(w * h * 3);
    this.m = new Array(w * h).fill(null);
    this.decals = [];
  }

  // x is measured from the middle of the picture. p: 2 is a ball, higher is boxier. rot turns it in the picture plane.
  ball(x, y, z, rx, ry, rz, mat, { p = 2, rot = 0, clip } = {}) {
    const cos = Math.cos(rot), sin = Math.sin(rot), R = Math.hypot(rx, ry), X = this.cx + x;
    for (let j = Math.max(0, Math.floor(y - R)); j < Math.min(this.h, y + R); j++)
      for (let i = Math.max(0, Math.floor(X - R)); i < Math.min(this.w, X + R); i++) {
        const a = i + .5 - X, b = j + .5 - y, u = (a * cos + b * sin) / rx, v = (b * cos - a * sin) / ry;
        const rest = 1 - Math.abs(u) ** p - Math.abs(v) ** p;
        if (rest <= 0 || (clip && !clip(i + .5 - this.cx, j + .5))) continue;
        const t = rest ** (1 / p), depth = z + rz * t, k = j * this.w + i;
        if (depth <= this.z[k]) continue;
        const nu = Math.sign(u) * Math.abs(u) ** (p - 1) / rx, nv = Math.sign(v) * Math.abs(v) ** (p - 1) / ry, nz = t ** (p - 1) / rz;
        const nx = nu * cos - nv * sin, ny = nu * sin + nv * cos, len = Math.hypot(nx, ny, nz) || 1;
        this.z[k] = depth; this.m[k] = typeof mat === "function" ? mat(i + .5 - this.cx, j + .5) : mat;
        this.n[k * 3] = nx / len; this.n[k * 3 + 1] = ny / len; this.n[k * 3 + 2] = nz / len;
      }
    return this;
  }
  limb(a, b, mat, opt) {      // a and b: [x, y, z, radius]
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.5) || 1;
    for (let i = 0; i <= steps; i++) {
      const [x, y, z, r] = a.map((v, k) => v + (b[k] - v) * i / steps);
      this.ball(x, y, z, r, r, r, mat, opt);
    }
    return this;
  }
  pair(fn) { fn(1); fn(-1); return this; }
  // Flat details painted on top: eyes, brows, mouths. Whole pixels, x from the middle.
  paint(x, y, w, h, color) { this.decals.push([x, y, w, h, color]); return this; }

  url() {
    const { w, h, z, n, m } = this, out = new Uint8ClampedArray(w * h * 4);
    const put = (k, c) => { out[k * 4] = c[0]; out[k * 4 + 1] = c[1]; out[k * 4 + 2] = c[2]; out[k * 4 + 3] = 255; };
    const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? -1e6 : z[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x;
      if (!m[k]) {
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([i, j]) => at(x + i, y + j) > -1e5);
        if (near) put(k, mix(ramp(m[(y + near[1]) * w + x + near[0]].c)[0], [30, 14, 48], .55));
        continue;
      }
      // Creases and overlaps get darker: look for higher neighbours.
      let hidden = 0, edge = false;
      for (const r of [1, 3, 5]) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) {
        const d = at(Math.round(x + i * r), Math.round(y + j * r)) - z[k];
        if (d > .6) hidden += Math.min(1, d / 7);
        if (r === 1 && d > 5) edge = true;
      }
      const mat = m[k], nx = n[k * 3], ny = n[k * 3 + 1], nz = n[k * 3 + 2];
      const diffuse = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
      let light = .31 + .68 * diffuse - hidden / 24 * 1.05;
      if (mat.shine) light += mat.shine * Math.max(0, nx * -.29 + ny * -.38 + nz * .88) ** 24;
      light += .3 * Math.max(0, nx * .88 + ny * .25 - .45);                         // bounce light on the right
      if (mat.grain) light += mat.grain * (Math.sin(x * 2.1 + Math.sin(y * .13) * 2.2) + Math.sin(x * .9 + y * .05)) * .5;
      if (edge) light = Math.min(light, .16);
      const step = Math.round(light * 6 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .47) * .7);
      put(k, ramp(mat.c)[Math.max(0, Math.min(6, step))]);
    }
    for (const [x, y, dw, dh, c] of this.decals) for (let j = y; j < y + dh; j++) for (let i = x; i < x + dw; i++) {
      const X = Math.floor(this.cx) + i;
      if (X >= 0 && j >= 0 && X < w && j < h) put(j * w + X, rgb(c));
    }
    const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
    canvas.getContext("2d").putImageData(new ImageData(out, w, h), 0, 0);
    return canvas.toDataURL();
  }
}
