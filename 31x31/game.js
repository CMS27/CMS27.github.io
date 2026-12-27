import { AVATARS, avatarURL, mascotURL, pushupURL } from "./sprites.js";
import { DAYS, GOAL, today, summary } from "./rules.js";
import { connect } from "./store.js";
import { soundOn, setSound, click, push, win } from "./sound.js";

const $ = id => document.getElementById(id);
const pick = list => list[Math.floor(Math.random() * list.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const LINES = {
  hello: ["new challenger! i skipped leg day so you don't have to.", "pick a face. preferably not mine, it's taken."],
  before: ["rest while you can. january is coming.", "i'm already warm. i've been warm since 2019."],
  todo: ["the floor is right there. go kiss it.", "your push-ups won't do themselves. i checked.", "i put on a tie for this. respect the tie.", "less scrolling, more pushing.", "you have two arms. use them."],
  missed: ["yesterday i waited for you. alone. shirtless.", "a red box. my tie is crying too.", "it's fine. i'm not angry. just very, very big."],
  done: ["YES! your chest just sent me a thank you note.", "beautiful. same time tomorrow?", "that's it. sleeves are now optional.", "i felt that from here."],
  goal: ["31 IN A ROW! take my sunglasses. no wait, keep off my sunglasses.", "31! the student has become the wardrobe."],
  after: ["january is over. the biceps are forever."],
};

let store, players = {}, day = today(), avatar = null, start = 6, reps = 0, shownTarget = null, busy = false, lastMood = "";
let summaries = {};
let look = ["hips", "happy"], breath = 0;

function coach(mood) {
  const looks = { hello: ["flex", "happy"], before: ["hips", "happy"], todo: ["hips", "happy"], missed: ["hips", "sad"], done: ["flex", "happy"], goal: ["cheer", "proud"], after: ["cheer", "proud"] };
  $("mascot").className = "";
  look = looks[mood];
  $("mascot").src = mascotURL(...look, breath);
  if (mood !== lastMood) $("speech").textContent = pick(LINES[mood]);
  lastMood = mood;
}

// Idle animation: he breathes.
if (!calm) setInterval(() => {
  if (busy) return;
  breath = 1 - breath;
  $("mascot").src = mascotURL(...look, breath);
}, 550);

function render() {
  summaries = Object.fromEntries(Object.entries(players).map(([id, p]) => [id, summary(p, day)]));
  const me = players[store.me];
  $("join").hidden = !!me;
  $("today").hidden = !me;
  if (!busy) me ? renderToday(me, summaries[store.me]) : coach("hello");
  renderBoard();
}

function renderToday(me, sum) {
  const now = sum.days[day - 1], playing = day >= 1 && day <= DAYS, done = playing && now.state === "done";
  $("reps-box").hidden = $("done").hidden = !playing || done;
  $("undo").hidden = !done;
  if (day < 1) {
    $("day-title").textContent = day === 0 ? "starts tomorrow" : `starts in ${1 - day} days`;
    $("day-text").textContent = `you're in, ${me.name}. first set: ${sum.days[0].target} push-ups on january 1.`;
    coach("before");
  } else if (!playing) {
    $("day-title").textContent = "game over";
    $("day-text").textContent = `${sum.done} days done out of ${DAYS}. best set: ${sum.record}.`;
    coach("after");
  } else if (done) {
    $("day-title").textContent = `day ${day}: cleared!`;
    const next = sum.days[day];
    $("day-text").textContent = `${now.reps} push-ups in the bag.` + (next ? ` tomorrow: ${next.target}.` : "");
    coach(now.reps >= GOAL ? "goal" : "done");
  } else {
    if (shownTarget !== now.target) { shownTarget = now.target; reps = now.target; }
    $("day-title").textContent = `day ${day} of ${DAYS}`;
    $("day-text").textContent = `today's target: ${now.target} in a row. did more? add them.`;
    $("reps").textContent = reps;
    $("reps-less").disabled = reps <= now.target;
    coach(sum.days[day - 2]?.state === "missed" ? "missed" : "todo");
  }
  $("level").textContent = "lvl " + Math.min(GOAL, sum.record);
  $("bar").setAttribute("aria-valuenow", Math.min(GOAL, sum.record));
  $("bar").firstElementChild.style.width = Math.min(100, sum.record / GOAL * 100) + "%";
  $("bar").lastElementChild.textContent = `${Math.min(GOAL, sum.record)} / ${GOAL}`;
  const stats = [["streak", sum.streak], ["best set", sum.record], ["days done", sum.done]];
  $("stats").replaceChildren(...stats.map(([k, v]) => { const box = el("div"); box.append(el("dt", "", k), el("dd", "", v)); return box; }));
}

function el(tag, cls = "", text = "") {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.textContent = text;
  return e;
}

function face(id) {
  const img = el("img", "face");
  img.src = avatarURL(id); img.alt = ""; img.style.background = AVATARS[id]?.bg || "#ccc";
  return img;
}

const ranking = () => Object.keys(players).sort((a, b) => summaries[b].done - summaries[a].done || summaries[b].record - summaries[a].record);

function renderBoard() {
  const words = { done: "done", missed: "skipped", now: "today, not done yet", later: "to come", off: "not playing yet" };
  $("players").replaceChildren(...ranking().map(id => {
    const p = players[id], sum = summaries[id], row = el("div", "player" + (id === store.me ? " me" : ""));
    const who = el("div", "who"), text = el("div"), days = el("div", "days");
    text.append(el("b", "", (sum.record >= GOAL ? "★ " : "") + p.name), `streak ${sum.streak}, best ${sum.record}`);
    who.append(face(p.avatar), text);
    for (const d of sum.days) {
      const box = el("span", "box " + d.state, { done: "✓", missed: "✗", off: "" }[d.state] ?? d.day);
      box.title = `jan ${d.day}: ${words[d.state]}${d.reps && d.state === "done" ? `, ${d.reps} push-ups` : ""}`;
      box.setAttribute("role", "img"); box.setAttribute("aria-label", box.title);
      days.append(box);
    }
    row.append(who, days);
    return row;
  }));
  if (!Object.keys(players).length) $("players").append(el("p", "", "no players yet. be the first."));
  $("copy").hidden = day < 1 || !Object.keys(players).length;
}

async function save(changes) {
  try { await store.save(changes); return true; }
  catch (e) { notice("that didn't save. check your connection and try again."); return false; }
}

function notice(text) { $("notice").textContent = text; $("notice").hidden = !text; }

// The coach does the push-ups with you, then flexes.
async function celebrate(count) {
  if (calm) return win(count >= GOAL);
  const img = $("mascot");
  img.className = "pushup";
  document.querySelector(".coach").scrollIntoView({ block: "nearest", behavior: "smooth" });
  for (let i = 1; i <= Math.min(count, GOAL); i++) {
    const pace = Math.max(60, 170 - i * 8);
    img.src = pushupURL(true); push(i); await wait(pace);
    img.src = pushupURL(false); $("speech").textContent = i + "!"; await wait(pace);
  }
  win(count >= GOAL);
}

function buildGallery() {
  $("gallery").append(...Object.keys(AVATARS).map(id => {
    const label = el("label"), input = el("input"), img = face(id);
    input.type = "radio"; input.name = "avatar"; input.value = id; input.required = true;
    input.onchange = () => { avatar = id; };
    img.alt = "avatar: " + id;
    label.append(input, img);
    return label;
  }));
}

const showSound = () => { $("sound").textContent = "sound: " + (soundOn() ? "on" : "off"); $("sound").setAttribute("aria-pressed", soundOn()); };
$("sound").onclick = () => { setSound(!soundOn()); showSound(); click(); };
showSound();
for (const id of ["start-less", "start-more", "reps-less", "reps-more"]) $(id).addEventListener("click", click);

$("start-less").onclick = () => { start = Math.max(1, start - 1); $("start").textContent = start; };
$("start-more").onclick = () => { start = Math.min(200, start + 1); $("start").textContent = start; };
$("reps-less").onclick = () => { reps--; render(); };
$("reps-more").onclick = () => { reps = Math.min(500, reps + 1); render(); };

$("join").onsubmit = event => {
  event.preventDefault();
  const name = $("name").value.trim().toUpperCase().slice(0, 12);
  if (!name) { $("name").value = ""; $("name").reportValidity(); return; }
  if (day > DAYS) return notice("this january is over. see you next year!");
  save({ name, avatar, start, joined: Math.max(1, day) });
};

$("done").onclick = async () => {
  if (busy) return;
  busy = true; $("done").disabled = true;
  const count = reps;
  if (await save({ ["log/d" + day]: count })) { notice(""); await celebrate(count); lastMood = ""; }
  busy = false; $("done").disabled = false;
  render();
};
$("undo").onclick = () => { if (!busy) { shownTarget = null; save({ ["log/d" + day]: null }); } };

$("copy").onclick = async () => {
  const icon = { done: "🟩", missed: "🟥", now: "⬜" }, until = Math.min(day, DAYS);
  const lines = ranking().map(id => summaries[id].days.slice(0, until).map(d => icon[d.state] || "⬛").join("") + ` ${players[id].name} (best ${summaries[id].record})`);
  try { await navigator.clipboard.writeText([`31 x 31, day ${until}`, ...lines].join("\n")); $("copy").textContent = "copied!"; }
  catch (e) { $("copy").textContent = "couldn't copy"; }
  setTimeout(() => { $("copy").textContent = "copy for the group chat"; }, 2000);
};

// Keep only well-formed players, so one bad entry can't break the page for everyone.
const clean = all => Object.fromEntries(Object.entries(all).filter(([, p]) => p && typeof p.name === "string" && p.start > 0));

async function begin() {
  buildGallery();
  try { store = await connect(); }
  catch (e) { coach("missed"); $("speech").textContent = "i can't reach the scoreboard. reload the page?"; return; }
  if (store.demo) {
    const asked = Number(new URLSearchParams(location.search).get("day"));   // demo only: ?day=12 to time travel
    if (asked) day = asked;
    notice("demo mode: the other players are fake, and scores are saved only in this browser.");
  }
  store.watch(all => { players = clean(all); render(); }, () => notice("lost contact with the scoreboard. reload the page."));
  // If the page stays open past midnight, move on to the new day.
  if (!new URLSearchParams(location.search).has("day")) setInterval(() => { if (!busy && today() !== day) { day = today(); lastMood = ""; shownTarget = null; render(); } }, 30000);
}
begin();
