// The tacky "AlphaCoach" lettering, painted on a canvas. Phones disagree on how to draw stretched
// SVG text, but a canvas is a picture: it keeps the same proportions everywhere.
const W = 400, H = 156, SCALE = 3, FONT = "74px Lobster";

function paint(canvas) {
  canvas.width = W * SCALE; canvas.height = H * SCALE;
  const c = canvas.getContext("2d");
  c.scale(SCALE, SCALE);
  c.translate(200, 70); c.rotate(-5 * Math.PI / 180); c.translate(-200, -70);
  c.font = FONT + ", cursive"; c.textAlign = "center"; c.lineJoin = "round";
  const size = Math.min(1.15, 340 / c.measureText("AlphaCoach").width);     // same scale both ways, so never flattened
  const swoosh = new Path2D("M42 113 Q200 92 366 97 Q374 99 366 103 Q200 104 46 124 Q34 122 42 113Z");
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
    if (stroke) c.strokeText("AlphaCoach", 0, 0);
    c.fillText("AlphaCoach", 0, 0);
    c.restore();
  };
  layer(5, 7, "#ffffff", 17); layer(7, 9, "#3f9fe0", 7); layer(4, 5, "#10305e", 7); layer(0, 0, "#ffe2ad", 3.5); layer(0, 0, "", 0);
}

export async function drawLettering(canvas) {
  try { await document.fonts.load(FONT, "AlphaCoach"); } catch (e) {}
  paint(canvas);
}
