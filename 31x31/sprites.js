// All the characters, built in code with render.js. Nothing here is a photo.
import { Scene } from "./render.js";

const M = (c, shine = 0, grain = 0) => ({ c, shine, grain });
const INK = "#2a1838", WHITE = "#ffffff", LIP = "#a34a4a";
const SKIN = M("#eba878", .22), STUBBLE = M("#d0956f", .1), MANE = M("#8a5530", .25, .2);
const RED = M("#e2504a", .3), GOLD = M("#f5bd3c", .5), STEEL = M("#9fb0c6", .6), CLOTH = M("#f1eef8");

// ---- portraits, 64 x 64 ----
function portrait(o) {
  const s = new Scene(64, 64), skin = o.skin || SKIN, w = o.chubby ? 17 : 13.5;
  s.ball(0, 68, -8, o.chubby ? 31 : 26, 18, 14, o.shirt).limb([0, 44, -4, 7.5], [0, 53, -3, 8], skin);
  if (o.collar) s.pair(d => s.ball(d * 6, 53, 7, 6, 3, 3, o.collar, { rot: d * .5 }));
  const lower = (x, y) => o.beard && (y > 37 || (y > 30 && Math.abs(x) > w - 3)) ? o.beard : skin;
  s.ball(0, 29, 0, w, 18, 14, lower).ball(0, 37, 2, o.chubby ? 16 : 10.5, o.chubby ? 11.5 : 10, 11, lower);
  if (!o.long) s.pair(d => s.ball(d * (w + .5), 31, -2, 3, 4.5, 3, skin));
  if (o.nose === "big") { const n = M("#f0a588", .5); s.limb([0, 26, 13, 2.4], [0, 34, 18, 5.4], n).pair(d => s.ball(d * 5, 36, 15, 3.6, 3, 4, n).paint(d > 0 ? 2 : -4, 38, 2, 1, "#8a4038")); }
  else s.ball(0, 33, 13, 2.3, 3.5, 3, skin);
  if (o.short) s.ball(0, 19, 1, w + 1.5, 11, 14.5, o.hair, { clip: (x, y) => y < 18 - Math.abs(x) * .12 || (Math.abs(x) > w - 2.5 && y < 27) }).ball(-3, 11, 6, 10, 5, 8, o.hair, { rot: -.15 });
  if (o.long) {
    s.ball(0, 28, -8, 19, 22, 9, o.hair).ball(0, 17, 1, 16, 12, 14.5, o.hair, { clip: (x, y) => y < 13 + Math.abs(x) * .75 });
    s.pair(d => s.limb([d * 14, 18, 4, 4.5], [d * 15.5, 54, 3, 4.5], o.hair));
  }
  if (!o.noEyes) s.pair(d => eye(s, d > 0 ? 4 : -8, 28, o.iris || "#4a3220"));
  if (o.brows) s.pair(d => s.paint(d > 0 ? 4 : -9, 24, 5, 1, o.brows).paint(d > 0 ? 5 : -8, 23, 3, 1, o.brows));
  if (o.glasses) s.pair(d => glass(s, d > 0 ? 2 : -10)).paint(-2, 29, 4, 1, INK);
  if (o.grin) s.paint(-6, 39, 12, 1, INK).paint(-6, 40, 12, 3, WHITE).paint(-5, 43, 10, 1, INK).paint(-7, 38, 1, 2, INK).paint(6, 38, 1, 2, INK);
  else if (!o.noMouth) { const y = o.nose === "big" ? 41 : 39; s.paint(-5, y, 1, 1, LIP).paint(4, y, 1, 1, LIP).paint(-4, y + 1, 8, 1, INK).paint(-3, y + 2, 6, 1, WHITE).paint(-2, y + 3, 4, 1, LIP); }
  if (o.extra) o.extra(s);
  return s;
}
function eye(s, x, y, iris) { return s.paint(x, y - 1, 5, 1, INK).paint(x, y, 4, 3, WHITE).paint(x + 1, y, 2, 3, iris).paint(x + 1, y + 1, 1, 1, INK).paint(x + 2, y, 1, 1, "#d8f0ff"); }
function glass(s, x) { return s.paint(x, 25, 8, 1, INK).paint(x, 33, 8, 1, INK).paint(x - 1, 26, 1, 7, INK).paint(x + 8, 26, 1, 7, INK).paint(x, 26, 2, 1, "#e9fbff"); }

function cyclist() {
  const s = new Scene(64, 64), hair = M("#30263c", .5), jersey = M("#f5c63c", .2), shorts = M("#3f62b8"), tyre = M("#40384c", .3);
  for (const x of [-19, 17]) {
    for (let a = 0; a < 6.28; a += .12) s.ball(x + Math.cos(a) * 10, 51 + Math.sin(a) * 10, 0, 1.9, 1.9, 1.9, tyre);
    for (let a = 0; a < 3.14; a += .785) s.limb([x - Math.cos(a) * 9, 51 - Math.sin(a) * 9, -3, .5], [x + Math.cos(a) * 9, 51 + Math.sin(a) * 9, -3, .5], STEEL);
  }
  s.limb([-19, 51, 3, 1.4], [-9, 38, 3, 1.4], RED).limb([-9, 38, 3, 1.4], [11, 38, 3, 1.4], RED).limb([-3, 52, 3, 1.4], [11, 38, 3, 1.4], RED).limb([-9, 38, 3, 1.4], [-3, 52, 3, 1.4], RED).limb([-19, 51, 3, 1.4], [-3, 52, 3, 1.4], RED).limb([10, 33, 3, 1.4], [17, 51, 3, 1.4], RED);
  s.ball(-10, 36, 4, 5, 2, 3, tyre).limb([-9, 33, 5, 5], [-4, 24, 5, 6.5], jersey).limb([-1, 25, 11, 3], [12, 32, 10, 2.3], SKIN);
  s.limb([-8, 35, 9, 4], [2, 40, 10, 3.5], shorts).limb([2, 41, 10, 2.8], [-2, 52, 9, 2.3], SKIN).ball(0, 54, 10, 4.5, 2.2, 3, RED);
  s.ball(1, 13, 8, 10.5, 11.5, 10, SKIN).ball(0, 7, 8, 11.5, 7.5, 11, hair, { clip: (x, y) => y < 7 || (x < -6 && y < 14) }).ball(10, 14, 12, 2.2, 1.8, 3, SKIN);
  s.paint(1, 11, 2, 3, INK).paint(7, 11, 2, 3, INK).paint(0, 9, 4, 1, INK).paint(6, 9, 4, 1, INK);
  return s.paint(-1, 17, 11, 1, INK).paint(0, 18, 9, 3, WHITE).paint(1, 21, 7, 1, INK);
}
const build = fn => { const s = new Scene(64, 64); fn(s); return s; };

export const AVATARS = {
  clem: { bg: "#a9e2c3", art: () => portrait({ long: true, hair: MANE, beard: STUBBLE, brows: "#54301a", iris: "#4f8a66", shirt: M("#34406a"), collar: CLOTH, extra: s => s.ball(0, 60, 8, 3.5, 9, 3, M("#2f9160", .3)) }) },
  specs: { bg: "#ffe3a0", art: () => portrait({ chubby: true, glasses: true, brows: "#8a5a3a", skin: M("#f0b08a", .55), shirt: M("#6f83e6") }) },
  cap: { bg: "#ffc9a3", art: () => portrait({ long: true, hair: M("#4a2f22", .45, .12), shirt: CLOTH, extra: s => s.ball(0, 16, 3, 17.5, 14, 16, M("#2a56b0", .3), { clip: (x, y) => y < 18 }).ball(0, 19, 12, 17, 3, 12, GOLD, { p: 3 }).ball(0, 11, 17, 4, 4, 3, GOLD) }) },
  bike: { bg: "#bfe6ff", art: cyclist },
  nose: { bg: "#d9c8ff", art: () => portrait({ short: true, hair: M("#7a4c2c", .2, .16), nose: "big", brows: "#4a2c18", shirt: M("#57ad72") }) },
  robot: { bg: "#ffc2cd", art: () => build(s => s.ball(0, 62, -6, 24, 13, 12, STEEL, { p: 4 }).ball(0, 46, 0, 6, 6, 6, M("#6f7f96", .4)).ball(0, 28, 0, 19, 16, 14, STEEL, { p: 5 }).pair(d => s.ball(d * 20, 28, 0, 3.5, 6, 5, RED, { p: 3 }).ball(d * 8, 25, 12, 5, 5, 5, M("#52dcf5", 1))).limb([0, 12, 0, 1.2], [0, 5, 0, 1.2], STEEL).ball(0, 4, 0, 3, 3, 3, RED).paint(-9, 35, 18, 5, INK).paint(-8, 36, 3, 3, GOLD.c).paint(-4, 36, 3, 3, GOLD.c).paint(1, 36, 3, 3, GOLD.c).paint(5, 36, 3, 3, GOLD.c)) },
  cat: { bg: "#c9efc0", art: () => build(s => { const f = M("#ef9440", .1), c = M("#ffe6c8"); s.ball(0, 66, -8, 22, 18, 14, f).ball(0, 62, 0, 9, 14, 9, c).pair(d => s.limb([d * 13, 18, -2, 6], [d * 16, 8, -2, 1.5], f).limb([d * 13, 18, 2, 3], [d * 15, 11, 1, 1], M("#f7b3a8"))).ball(0, 30, 0, 20, 17, 15, (x, y) => y < 24 && Math.abs(Math.abs(x) - 5) < 1.5 || y < 22 && Math.abs(x) < 1.3 || Math.abs(x) > 14 && Math.abs(y - 33) % 5 < 1.5 ? M("#b95f22") : f).pair(d => s.ball(d * 4, 38, 12, 5.5, 4.5, 5, c)).ball(0, 34.5, 17, 2.2, 1.6, 2, M("#e2687a", .5)); s.pair(d => s.paint(d > 0 ? 5 : -10, 25, 5, 6, "#c9f25c").paint(d > 0 ? 7 : -8, 25, 1, 6, INK).paint(d > 0 ? 5 : -10, 24, 5, 1, INK)).paint(-3, 42, 6, 1, INK); for (const y of [36, 39]) s.paint(10, y, 9, 1, WHITE).paint(-19, y, 9, 1, WHITE); }) },
  alien: { bg: "#cdbff5", art: () => build(s => { const g = M("#86d86a", .5); s.ball(0, 66, -8, 19, 14, 12, M("#b9bfd2", .5)).limb([0, 44, -2, 4], [0, 54, -2, 4.5], g).ball(0, 23, 0, 19, 18, 15, g).ball(0, 35, 1, 11, 13, 11, g).pair(d => s.ball(d * 8, 28, 11, 5, 7, 5, M("#33204a", 1.6), { rot: d * .45 })).paint(-3, 42, 6, 1, "#3a7a3a"); }) },
  ninja: { bg: "#ffbdb5", art: () => build(s => { const k = M("#454163", .2); s.ball(0, 68, -8, 26, 18, 14, k).ball(0, 30, 0, 15.5, 19, 14, (x, y) => y > 24 && y < 33 ? SKIN : k).ball(0, 20, 2, 16.5, 3.4, 14.5, RED, { p: 3 }).limb([14, 21, 2, 3], [25, 25, 0, 2], RED).limb([15, 22, 1, 2.500], [22, 34, 0, 1.800], RED); s.pair(d => eye(s, d > 0 ? 4 : -8, 28, "#4a3220").paint(d > 0 ? 4 : -9, 25, 5, 1, INK)); }) },
  wizard: { bg: "#b5e6dc", art: () => { const b = M("#eceaf6", .1, .14), h = M("#7a5fd0", .2); return portrait({ beard: b, brows: "#ffffff", iris: "#4a78c8", shirt: h, noMouth: true, extra: s => s.limb([0, 42, 9, 8], [0, 57, 9, 3], b).pair(d => s.limb([d * 1, 38, 15, 2.3], [d * 9, 41, 11, 1.4], b)).limb([0, 17, 3, 14], [4, 2, 0, 2], h).ball(0, 20, 3, 23, 3.4, 16, h).ball(-3, 11, 14, 2.4, 2.4, 3, GOLD).ball(5, 7, 9, 1.4, 1.4, 2, GOLD) }); } },
  pirate: { bg: "#b9dcf5", art: () => { const h = M("#3d3452", .3); return portrait({ beard: M("#5a3826", 0, .12), brows: "#3a2418", shirt: M("#b5434c"), extra: s => s.ball(0, 15, 4, 23, 10, 14, h, { clip: (x, y) => y < 18 }).ball(0, 18, 12, 22, 2.500, 9, GOLD).ball(0, 9, 15, 4, 3.600, 4, CLOTH).paint(-2, 8, 1, 2, INK).paint(1, 8, 1, 2, INK).paint(3, 26, 7, 6, INK).paint(4, 32, 5, 1, INK).paint(-12, 23, 16, 1, INK) }); } },
  viking: { bg: "#deefa8", art: () => { const b = M("#df7a35", .1, .18); return portrait({ beard: b, brows: "#b85a10", iris: "#4a88c8", shirt: M("#96704a", 0, .1), extra: s => s.limb([0, 42, 7, 10], [0, 54, 8, 5], b).ball(0, 16, 2, 16, 13, 16, STEEL, { clip: (x, y) => y < 19 }).ball(0, 19, 8, 16, 2.600, 11, GOLD, { p: 3 }).pair(d => s.limb([d * 15, 16, 2, 4], [d * 23, 11, 2, 3], CLOTH).limb([d * 23, 11, 2, 3], [d * 24, 1, 2, .8], CLOTH)) }); } },
  granny: { bg: "#ffd3e8", art: () => portrait({ short: true, hair: M("#dcdce9", .2, .14), glasses: true, brows: "#a8a8b8", shirt: M("#b27bd0"), collar: CLOTH, extra: s => s.ball(0, 6, 0, 8, 6, 8, M("#dcdce9", .2, .14)) }) },
  dino: { bg: "#ffecb5", art: () => build(s => { const g = M("#58b56d", .25), y = M("#f7c945", .2); for (const [a, b] of [[-19, 14], [-21, 24], [-21, 34], [-22, 45]]) s.ball(a, b, -3, 4.500, 4.500, 4, y, { p: 1.300 }); s.ball(-4, 64, -4, 21, 20, 14, g).limb([-10, 22, 0, 11], [-9, 50, 0, 12], g).ball(-1, 58, 7, 9, 13, 6, M("#dff0b8")).ball(-3, 20, 3, 16, 13, 12, g).ball(12, 24, 4, 15, 8, 9, g).ball(9, 33, 2, 14, 4, 7, g).ball(23, 20, 11, 1.500, 1.200, 2, M(INK)); s.paint(1, 14, 6, 6, WHITE).paint(4, 15, 3, 4, INK).paint(0, 12, 8, 1, "#2f7a48").paint(2, 30, 24, 1, INK); for (let i = 4; i < 25; i += 5) s.paint(i, 31, 3, 1, WHITE).paint(i + 1, 32, 1, 1, WHITE); }) },
  banana: { bg: "#c6d3ff", art: () => build(s => { const y = M("#fbd644", .35), b = M("#7a5528"); s.limb([4, 5, 0, 2.500], [3, 10, 0, 3], b).limb([3, 11, 0, 5], [-2, 24, 0, 11], y).limb([-2, 24, 0, 11], [-1, 42, 0, 11], y).limb([-1, 42, 0, 11], [6, 57, 0, 4], y).ball(7, 60, 0, 3, 2.500, 3, b).pair(d => s.limb([d * 10, 38, 0, 2.200], [d * 20, 32, 2, 1.800], y).ball(d * 21, 30, 3, 3.400, 3.400, 3, CLOTH)); s.pair(d => eye(s, d > 0 ? 2 : -7, 25, "#4a3220")).paint(-6, 34, 10, 1, INK).paint(-5, 35, 8, 3, WHITE).paint(-4, 38, 6, 1, INK); }) },
};

const cache = {};
export function avatarURL(id) {
  if (!Object.hasOwn(AVATARS, id)) id = "robot";
  return cache[id] ||= AVATARS[id].art().url();
}

// ---- the coach, 150 x 156: enormous arms, very small legs ----
// pose: "flex", "hips" or "cheer". mood: "happy", "sad" or "proud". breath: 0 or 1, two frames of idle animation.
export function mascotURL(pose, mood, breath = 0) {
  return cache[pose + mood + breath] ||= coach(pose, mood, breath).url();
}

const TIE = M("#2f9160", .35), STRIPE = M("#c4eed4", .2), SHORTS = M("#4568c4", .15);

function coach(pose, mood, b) {
  const s = new Scene(150, 156), up = -b, S = SKIN;
  s.pair(d => {
    s.limb([d * 10, 118, 0, 7.500], [d * 11, 139, 0, 4], S).ball(d * 12.500, 130, 1, 6.500, 8, 6, S).limb([d * 11, 139, 2, 4.500], [d * 11, 143, 2, 4.500], CLOTH);
    s.ball(d * 12.500, 147, 8, 9, 5.500, 9, RED).ball(d * 12.500, 151, 9, 9.800, 2.200, 9.500, CLOTH, { p: 3 });
    s.limb([d * 9, 108, 0, 10], [d * 11, 119, 1, 10.500], SHORTS);
  });
  s.ball(0, 105, 1, 19, 9, 12, SHORTS, { p: 3 }).ball(0, 98, 2, 17.500, 3, 13, GOLD, { p: 3 });
  // torso
  s.ball(0, 68 + up, -5, 27, 26, 15, S).ball(0, 90, -3, 16, 15, 12, S);
  s.pair(d => {
    s.ball(d * 20, 68 + up, -4, 13, 23, 11, S, { rot: d * .25 }).ball(d * 12.500, 86, 1, 4.500, 11, 8, S, { rot: d * .15 });
    s.ball(d * 13, 46 + up, -2, 15, 8, 9, S, { rot: d * .3 });
    s.ball(d * 13.800, 60 + up, 8, 15, 11.500 + b * .5, 9.500, S, { rot: d * -.12 });
    for (const [y, r] of [[75.500, 4.600], [83, 4.500], [90.500, 4.200]]) s.ball(d * 5, y, 9, 5.200, r, 5.500, S);
    s.ball(d * 34, 53 + up, 3, 12.500, 12.500, 12, S).ball(d * 27, 50 + up, 6, 7, 9, 8, S, { rot: d * .5 });
    if (pose === "hips") {
      s.limb([d * 39, 60 + up, 0, 10], [d * 49, 80, 1, 8], S).ball(d * 43.500, 69 + up, 6, 8, 12, 8, S, { rot: d * -.35 }).ball(d * 52, 68 + up, -2, 7, 12.500, 8, S, { rot: d * -.3 });
      s.limb([d * 50, 81, 2, 8.500], [d * 42, 101, 6, 5], S).ball(d * 51, 87, 5, 7.500, 9.500, 7, S, { rot: d * .3 });
      fist(s, d, 39, 107, 9);
    } else {
      const high = pose === "cheer" ? 9 : 0, out = pose === "cheer" ? 4 : 0;
      s.limb([d * 38, 56 + up, 0, 10], [d * 59, 60 + up, 0, 8.500], S).ball(d * 48, 63 + up, 0, 12, 7.500, 8, S).ball(d * 48.500, 50.500 + up - b, 6, 10, 8.500 + b, 9, S, { rot: d * .1 });
      s.limb([d * 60.500, 58 + up, 2, 8.500], [d * (56 + out), 32 - high + up, 4, 5], S).ball(d * 62.500, 46 + up - high / 2, 3, 6.800, 11, 7.500, S, { rot: d * -.12 });
      fist(s, d, 55 + out, 25 - high + up, 6);
    }
    s.ball(d * 20, 66 + up, 16.500, 1.700, 1.400, 1.500, M("#b8664e"));
  });
  // neck, collar, tie
  s.limb([0, 38, 2, 9], [0, 48 + up, 3, 10], S);
  s.pair(d => s.ball(d * 6.500, 48.500 + up, 13, 7.500, 3.200, 4, CLOTH, { rot: d * -.45 }));
  s.ball(0, 65 + up, 19, 9, 17, 3, (x, y) => (y + x * .6) % 7 < 2 ? STRIPE : TIE, { p: 3, clip: (x, y) => Math.abs(x) < Math.min(1.500 + (y - 50) * .16, (82 - y) * .9) }).ball(0, 50.500 + up, 18, 3.800, 3.200, 4, TIE, { p: 2.500 });
  // head and hair
  const skin = (x, y) => y > 32.500 - Math.cos(x * .5) * 1.200 || (y > 25 && Math.abs(x) > 10.500) ? STUBBLE : S;
  s.ball(0, 24, 10, 13, 16.500, 13, skin).ball(0, 32.500, 11, 9.800, 9.500, 11, skin).ball(0, 28.500, 23, 2.300, 4, 3.500, S).ball(0, 30.500, 24, 2.800, 1.900, 3, S);
  s.ball(0, 25, -4, 19, 22, 10, MANE).ball(0, 13.500, 9, 15.500, 11.500, 14.500, MANE, { clip: (x, y) => y < 9.500 + Math.abs(x + 1) * .75 });
  s.pair(d => s.limb([d * 12.500, 14, 11, 5], [d * 15.500, 30, 9, 4.500], MANE).limb([d * 15.500, 30, 9, 4.500], [d * 14.500 + d * b * .5, 50, 12, 4], MANE));
  const brow = "#4a2814";
  if (mood === "proud") {
    s.paint(-12, 21, 24, 1, INK).pair(d => { const x = d > 0 ? 2 : -10; s.paint(x, 22, 8, 4, INK).paint(x + 1, 26, 6, 1, INK).paint(x + 1, 22, 3, 1, "#b7a6ff").paint(x + 1, 23, 1, 1, "#7f6fd0"); });
  } else s.pair(d => {
    const x = d > 0 ? 4 : -9;
    s.paint(x, 21, 5, 1, INK).paint(x, 22, 5, 3, WHITE).paint(x + (d > 0 ? 1 : 2), 22, 2, 3, "#4f8a66").paint(x + (d > 0 ? 1 : 2), 23, 1, 1, INK).paint(x + (d > 0 ? 2 : 3), 22, 1, 1, "#e6fff2");
    if (mood === "sad") s.paint(d > 0 ? 3 : -5, 17, 2, 1, brow).paint(d > 0 ? 5 : -8, 18, 3, 1, brow).paint(d > 0 ? 8 : -10, 19, 2, 1, brow);
    else s.paint(d > 0 ? 3 : -9, 19, 6, 1, brow).paint(d > 0 ? 4 : -9, 18, 5, 1, brow);
  });
  if (mood === "sad") s.paint(-3, 36, 6, 1, "#7a3238").paint(-4, 37, 1, 1, "#7a3238").paint(3, 37, 1, 1, "#7a3238").paint(-9, 26, 2, 2, "#8fdcff").paint(-10, 28, 3, 3 + b, "#5fc0f5").paint(-9, 28, 1, 1, WHITE);
  else s.paint(-6, 34, 1, 1, INK).paint(5, 34, 1, 1, INK).paint(-5, 35, 10, 1, INK).paint(-5, 36, 10, 2, WHITE).paint(-4, 38, 8, 1, "#7a3238");
  return s;
}
function fist(s, d, x, y, z) {
  s.ball(d * x, y, z, 7, 6.500, 6.500, SKIN);
  for (let i = -1.500; i <= 1.500; i++) s.ball(d * x + i * 3.200, y - 1.500, z + 5, 1.900, 3.600, 2.600, SKIN);
  s.limb([d * x - d * 4, y + 3, z + 6, 1.900], [d * x + d * 1.500, y + 3.500, z + 7, 1.900], SKIN);
}

// Side view for the push-up animation.
export function pushupURL(down) {
  return cache["push" + down] ||= (() => {
    const s = new Scene(150, 84), o = down ? 15 : 0, S = SKIN;
    s.limb([31, 46 + o * .55, 0, 6.500], [58, 63 + o * .15, 0, 4], S).ball(40, 50 + o * .45, 1, 8, 5.500, 6, S, { rot: .5 }).limb([58, 64 + o * .15, 1, 4], [60, 66 + o * .1, 1, 4], CLOTH).ball(64, 70 + o * .1, 2, 4.500, 8, 5, RED, { rot: .15 });
    s.limb([12, 40 + o * .8, 0, 10], [32, 47 + o * .6, 0, 9], SHORTS).limb([8, 37 + o * .85, 1, 10.300], [9, 41 + o * .85, 1, 10], GOLD);
    s.limb([-24, 31 + o, 0, 13], [6, 37 + o * .85, 0, 9.500], S).ball(-24, 38 + o, 3, 13, 9, 10, S, { rot: .1 }).ball(-9, 31 + o, 5, 13, 8, 8, S, { rot: .2 });
    for (const x of [-10, -4, 2]) s.ball(x, 43 + o * .9 + x * .06, 5, 3.500, 3.200, 5, S);
    s.ball(-26, 28 + o, 10, 11, 11, 9, S);
    if (down) s.limb([-24, 45, 11, 8], [-8, 47, 13, 6.500], S).ball(-16, 42, 14, 9, 6, 6, S).limb([-8, 48, 14, 6.500], [-23, 72, 12, 4], S).ball(-14, 57, 14, 6, 9, 6, S, { rot: .5 });
    else s.limb([-26, 32, 11, 8], [-25, 48, 12, 6.500], S).ball(-29, 41, 13, 6, 9, 6, S).limb([-25, 50, 12, 6.500], [-25, 72, 12, 4], S).ball(-24, 57, 13, 6.500, 9, 6, S);
    s.ball(-28, 77, 13, 9, 3.500, 5, S);
    const y = o + 1;
    s.limb([-36, 24 + y, 4, 8], [-30, 28 + y, 3, 9], S).ball(-47, 21 + y, 6, 11.500, 13.500, 11, (a, c) => c > 27 + y ? STUBBLE : S).ball(-50, 29 + y, 6, 8, 7, 9, STUBBLE).ball(-59, 22 + y, 7, 3.500, 2.500, 3, S);
    s.ball(-43, 16 + y, 8, 14, 13, 13, MANE, { clip: (a, c) => c < 11 + y || a > -46 + (c - y - 11) * .3 }).limb([-38, 18 + y, 12, 7.500], [-36, 40 + y, 13, 5], MANE);
    s.paint(-56, 17 + y, 5, 1, "#4a2814").paint(-56, 19 + y, 4, 1, INK).paint(-56, 20 + y, 3, 3, WHITE).paint(-56, 20 + y, 1, 3, "#4f8a66");
    if (down) s.paint(-58, 29 + y, 7, 1, INK).paint(-57, 30 + y, 6, 2, WHITE); else s.paint(-57, 29 + y, 5, 1, "#7a3238");
    return s.url();
  })();
}
