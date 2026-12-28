// The tacky "AlphaCoach" lettering, painted on a canvas. Phones disagree on how to draw stretched
// SVG text, but a canvas is a picture: it keeps the same proportions everywhere.
const W = 400, SCALE = 3, FONT = "74px Lobster";

// In one piece it's the signature on the diploma. In two, "Alpha" and "Coach" stand on each side of the coach.
function paint(canvas, split) {
  canvas.width = W * SCALE; canvas.height = (split ? 110 : 156) * SCALE;
  const c = canvas.getContext("2d");
  c.scale(SCALE, SCALE);
  if (!split) return word(c, "AlphaCoach", 340);
  for (const [text, x] of [["Alpha", 82], ["Coach", 318]]) {
    c.save(); c.translate(x, 52); c.scale(.66, .66); c.translate(-200, -70); word(c, text, 200, .55); c.restore();
  }
}

function word(c, text, wide, line = 1) {
  c.translate(200, 70); c.rotate(-5 * Math.PI / 180); c.translate(-200, -70);
  c.font = FONT + ", cursive"; c.textAlign = "center"; c.lineJoin = "round";
  const size = Math.min(line < 1 ? 1.5 : 1.15, wide / c.measureText(text).width);     // same scale both ways, so never flattened
  const at = x => 200 + (x - 200) * line;
  const swoosh = new Path2D(`M${at(42)} 113 Q200 92 ${at(366)} 97 Q${at(374)} 99 ${at(366)} 103 Q200 104 ${at(46)} 124 Q${at(34)} 122 ${at(42)} 113Z`);
  const shine = (top, bottom) => {
    const g = c.createLinearGradient(0, top, 0, bottom);
    for (const [at, color] of [[0, "#19b8f2"], [.42, "#1fe3ee"], [.5, "#b4fff6"], [.58, "#25dcf0"], [1, "#0c9be0"]]) g.addColorStop(at, color);
    return g;
  };
  const layer = (dx, dy, color, stroke) => {
    c.save(); c.translate(dx, dy);
    c.fillStyle = color || shine(95, 122);
    c.strokeStyle = color; c.lineWidth = stroke;
    c.fill(swoosh); if (stroke) c.stroke(swoosh);
    c.translate(200, 86); c.scale(size, size);
    if (!color) c.fillStyle = shine(-60, 16);
    c.lineWidth = stroke / size;
    if (stroke) c.strokeText(text, 0, 0);
    c.fillText(text, 0, 0);
    c.restore();
  };
  layer(5, 7, "#ffffff", 17); layer(7, 9, "#3f9fe0", 7); layer(4, 5, "#10305e", 7); layer(0, 0, "#ffe2ad", 3.5); layer(0, 0, "", 0);
}

export async function drawLettering(canvas, split = false) {
  try { await document.fonts.load(FONT, "AlphaCoach"); } catch (e) {}
  paint(canvas, split);
}
