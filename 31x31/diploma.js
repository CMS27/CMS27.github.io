// The very official diploma handed out at the end of January.
import { AVATARS, avatarURL, mascotURL } from "./sprites.js";
import { DAYS, GOAL, badge } from "./rules.js";
import { drawLettering } from "./lettering.js";

export function honour(player, sum) {
  const helped = sum.planB + (player.joker ? 1 : 0);
  if (sum.record >= GOAL && sum.total && sum.done === DAYS && !helped) return "Supreme Emperor of Push-Ups";
  if (sum.record >= GOAL) return "Minister of Triceps";
  if (sum.best >= 20) return "Duke of Discipline";
  if (helped >= 4) return "Professor of Plan B";
  if (sum.done >= 20) return "Knight of the Living Room Floor";
  if (sum.done >= 10) return "Part-Time Gladiator";
  return sum.done ? "Sofa Ambassador" : "Honorary Spectator";
}

const picture = async src => { const img = new Image(); img.src = src; await img.decode(); return img; };

// Paints the diploma and returns the same content as a sentence, for screen readers.
export async function drawDiploma(canvas, player, sum, bulk) {
  const c = canvas.getContext("2d"), W = canvas.width, H = canvas.height, ink = "#3b2a4a", title = honour(player, sum);
  const lettering = document.createElement("canvas");
  const [avatar, left, right] = await Promise.all([picture(avatarURL(player.avatar)), picture(mascotURL("cheer", "proud", bulk)), picture(mascotURL("flex", "happy", bulk)), drawLettering(lettering), document.fonts.load("60px 'Lilita One'"), document.fonts.load("30px Fredoka")]);
  const text = (words, y, font, color = ink, widest = 1000) => {
    c.font = font; c.fillStyle = color; c.textAlign = "center"; c.fillText(words, W / 2, y, widest);
  };
  const paper = c.createLinearGradient(0, 0, W, H);
  paper.addColorStop(0, "#fff8e6"); paper.addColorStop(1, "#ffeede");
  c.fillStyle = paper; c.fillRect(0, 0, W, H);
  c.strokeStyle = "#e0a526"; c.lineWidth = 16; c.strokeRect(24, 24, W - 48, H - 48);
  c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(44, 44, W - 88, H - 88);
  text("OFFICIAL DIPLOMA", 128, "64px 'Lilita One'");
  text("31 x 31 by AlphaPacing, january 2027", 172, "28px Fredoka", "#6b5a7b");

  const size = 190, x = (W - size) / 2, y = 212, metal = { gold: "#f2b90f", silver: "#a9b3c2", bronze: "#b5682f" }[badge(sum.best)] || ink;
  c.fillStyle = metal; c.fillRect(x - 12, y - 12, size + 24, size + 24);
  c.fillStyle = AVATARS[player.avatar]?.bg || "#ccc"; c.fillRect(x, y, size, size);
  c.drawImage(avatar, x, y, size, size);
  text(player.name, 482, "72px 'Lilita One'", ink, 700);
  text("is hereby named", 520, "28px Fredoka", "#6b5a7b");
  text(title, 578, "54px 'Lilita One'", "#c23b62", 1040);
  const facts = `${sum.done} days out of ${DAYS}, ${sum.total} push-ups, best set ${sum.record}, longest streak ${sum.best}`;
  text(facts, 622, "30px Fredoka");
  if (player.joker && player.excuse) text(`and will be remembered for "${player.excuse}"`, 664, "italic 26px Fredoka", "#6b5a7b");

  // a coach on each side, and his signature
  const tall = 270, wide = tall * left.width / left.height;
  c.drawImage(left, 260 - wide / 2, 200, wide, tall);
  c.drawImage(right, W - 260 - wide / 2, 200, wide, tall);
  c.drawImage(lettering, W / 2 - 130, 676, 260, 101.4);
  text("signed by the coach, shirtless", 798, "24px Fredoka", "#6b5a7b", 420);
  return `Diploma: ${player.name} is named ${title}. ${facts}.`;
}
