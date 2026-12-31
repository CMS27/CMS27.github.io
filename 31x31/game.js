import { AVATARS, avatarURL, mascotURL, mascotWidth, POSES, pushupURL, starURL, starSize } from "./sprites.js";
import { DAYS, GOAL, PLAN_B, PLAN_B_MAX, EXCUSES, today, summary, badge, coachBulk, RIVAL, RIVAL_REPS, rival, PRIZES, BETS, BETS_CLOSE, betWinners, betPoints } from "./rules.js";
import { connect, demo, demoDay, goToDemoDay, restartDemo } from "./store.js";
import { soundOn, setSound, click, push, win } from "./sound.js";
import { drawLettering } from "./lettering.js";
import { drawDiploma } from "./diploma.js";

const $ = id => document.getElementById(id);
const pick = list => list[Math.floor(Math.random() * list.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TITLE = "31 x 31 by AlphaPacing", LINK = "https://cms27.github.io/31x31/";

const LINES = {
  hello: ["new challenger! i skipped leg day so you don't have to.", "pick a face. preferably not mine, it's taken."],
  before: ["rest while you can. january is coming.", "i'm already warm. i've been warm since 2019."],
  todo: ["the floor is right there. go kiss it.", "your push-ups won't do themselves. i checked.", "i took off my tie for this. respect the chest.", "less scrolling, more pushing.", "you have two arms. use them."],
  missed: ["yesterday i waited for you. alone. shirtless.", "a red box. my left pec is crying too.", "it's fine. i'm not angry. just very, very big."],
  less: ["fewer than planned, still more than the couch.", "a small set is still a set. see you tomorrow."],
  done: ["YES! your chest just sent me a thank you note.", "beautiful. same time tomorrow?", "that's it. sleeves are now optional.", "i felt that from here."],
  joker: ["a joker. bold. i respect the paperwork.", "i have read your excuse. my abs are laughing.", "a day off? what is a day off?"],
  planb: ["plan b accepted. sweat is sweat.", "not a push-up, but i'll allow it.", "the floor misses you. see it tomorrow."],
  goal: ["31 IN A ROW! take my sunglasses. no wait, keep off my sunglasses.", "31! the student has become the wardrobe."],
  after: ["january is over. the biceps are forever."],
};
const TAUNTS = [
  name => `${name}, the floor is waiting for you. it's getting emotional.`,
  name => `${name}, my grandmother has finished hers. she also did yours.`,
  name => `${name}, your push-ups called. they feel abandoned.`,
  name => `${name}, even your avatar is stretching. what's your excuse?`,
  name => `${name}, i took my shirt off for this. do not waste it.`,
];
const LOOKS = { planb: ["flex", "happy"], hello: ["flex", "happy"], before: ["hips", "happy"], todo: ["hips", "happy"], missed: ["hips", "sad"], less: ["hips", "happy"], done: ["flex", "happy"], joker: ["flex", "happy"], goal: ["cheer", "proud"], after: ["cheer", "proud"] };

// Which player this browser is. Anyone can tap an existing profile, so a new phone is no problem.
const ME = demo ? "31x31-me-demo" : "31x31-me";
let meId = null;
try { meId = localStorage.getItem(ME); } catch (e) {}
function setMe(id) {
  meId = id; shownTarget = null; lastMood = "";
  try { if (id) localStorage.setItem(ME, id); else localStorage.removeItem(ME); } catch (e) {}
}

let store, players = {}, summaries = {}, day = demo ? demoDay() : today(), start = 6, reps = 0, shownTarget = null, busy = false, lastMood = "";

// The real players, without the bot.
const humans = () => Object.keys(players).filter(id => id !== RIVAL);
const group = () => humans().map(id => summaries[id]);

function coach(mood) {
  const all = group(), bulk = coachBulk(all);
  let [pose, face] = LOOKS[mood];
  if (pose === "flex" && mood !== "hello") pose = POSES[(day - 1) % POSES.length];     // day done: a new pose every day
  $("mascot").className = pose;
  $("mascot").style.width = mascotWidth(bulk) + "px";
  $("mascot").parentElement.style.setProperty("--bulk", bulk);     // bigger fists: the letters go a bit lower
  $("mascot").src = mascotURL(pose, face, bulk);
  $("fuel").textContent = `powered by ${all.reduce((sum, s) => sum + s.total, 0)} push-ups from the group. feed him.`;
  if (mood !== lastMood) $("speech").textContent = pick(LINES[mood]);
  lastMood = mood;
}

function render() {
  summaries = Object.fromEntries(Object.entries(players).map(([id, p]) => [id, summary(p, day)]));
  const me = players[meId];
  $("join").hidden = !!me;
  $("today").hidden = !me;
  if (!busy) me ? renderToday(me, summaries[meId]) : renderJoin();
  renderHud(me, summaries[meId]);
  renderBets();
  renderLeaders();
  renderBoard();
}

function renderJoin() {
  coach("hello");
  const ids = humans();
  $("returning").hidden = !ids.length;
  $("profiles").replaceChildren(...ids.map(id => {
    const button = el("button", "profile");
    button.type = "button";
    button.append(face(players[id].avatar, summaries[id]), el("span", "", players[id].name));
    button.onclick = () => { click(); setMe(id); render(); $("today").scrollIntoView({ block: "nearest" }); };
    return button;
  }));
}

function renderHud(me, sum) {
  $("hud-level").hidden = !me;
  if (!me) return $("chips").replaceChildren();
  const level = Math.min(GOAL, sum.record);
  $("level").textContent = "lvl " + level;
  $("bar").setAttribute("aria-valuenow", level);
  $("bar").firstElementChild.style.width = level / GOAL * 100 + "%";
  $("bar").lastElementChild.textContent = `${level} / ${GOAL}`;
  $("chips").replaceChildren(el("span", "chip pink", "streak " + sum.streak), el("span", "chip green", "days done " + sum.done), el("span", "chip blue", `plan b: ${Math.max(0, PLAN_B_MAX - sum.planB)} left`), el("span", "chip violet", me.joker ? "joker used" : "1 joker left"));
}

function renderToday(me, sum) {
  const now = sum.days[day - 1], playing = day >= 1 && day <= DAYS, cleared = playing && ["done", "planb", "joker"].includes(now.state);
  $("get-diploma").hidden = !(day > DAYS || day === DAYS && cleared);
  $("play").hidden = !playing || cleared;
  $("after").hidden = !cleared;
  if (day < 1) {
    $("day-title").textContent = day === 0 ? "starts tomorrow" : `starts in ${1 - day} days`;
    $("day-text").textContent = `you're in, ${me.name}. first set: ${sum.days[0].target} push-ups on january 1.`;
    coach("before");
  } else if (!playing) {
    $("day-title").textContent = "game over";
    $("day-text").textContent = `${sum.done} days done out of ${DAYS}. best set: ${sum.record}.`;
    coach("after");
  } else if (cleared) {
    const next = sum.days[day], other = now.state !== "done";
    const won = sum.streak === sum.best && badge(sum.best) !== badge(sum.best - 1) ? badge(sum.best) : "";
    $("day-title").textContent = `day ${day}: cleared!`;
    $("day-text").textContent = (now.state === "joker" ? `joker played. your excuse: "${me.excuse}".` : other ? `plan b: ${me.swap["d" + day]}.` : `${now.reps} push-ups in the bag.`) + (next ? ` tomorrow: ${next.target} push-ups.` : "") + (won ? ` ${sum.best} days in a row: ${won} badge unlocked!` : "");
    $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(shareText(me, sum));
    coach(other ? now.state : now.reps >= GOAL ? "goal" : now.reps < now.target ? "less" : "done");
  } else {
    if (shownTarget !== now.target) { shownTarget = now.target; reps = now.target; }
    $("day-title").textContent = `day ${day} of ${DAYS}`;
    $("day-text").textContent = `hey ${me.name}, today's target is ${now.target} in a row. did more, or less? adjust the number.`;
    $("reps").textContent = reps;
    $("reps-less").disabled = reps <= 1;
    $("use-joker").disabled = !!me.joker;
    $("use-joker").textContent = me.joker ? `joker already played on day ${me.joker}` : "joker: take the day off (once)";
    const left = PLAN_B_MAX - sum.planB;
    $("use-planb").disabled = left <= 0;
    $("use-planb").textContent = left > 0 ? `plan b: do something else (${left} left)` : "no plan b left. push-ups it is";
    coach(sum.days[day - 2]?.state === "missed" ? "missed" : "todo");
  }
}

const SQUARES = { done: "🟩", missed: "🟥", planb: "🟦", joker: "🟪", now: "⬜", off: "⬛" };
const squares = sum => sum.days.slice(0, Math.min(day, DAYS)).map(d => SQUARES[d.state]).join("");

function shareText(me, sum) {
  const now = sum.days[day - 1];
  const feat = now.state === "joker" ? `joker played, because "${me.excuse}" 🃏` : now.state === "planb" ? `plan b, ${me.swap["d" + day]} 🔄` : now.reps >= GOAL ? `${now.reps} push-ups in a row. GOAL REACHED 🏆` : `${now.reps} push-ups in a row 💪`;
  return `*${TITLE}*, day ${day}\n${me.name}: ${feat}\nstreak: ${sum.streak} 🔥\n${squares(sum)}\n${LINK}`;
}

function el(tag, cls = "", text = "") {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.textContent = text;
  return e;
}

function face(id, sum) {
  const won = sum ? badge(sum.best) : "", img = el("img", won ? "face " + won : "face");
  img.src = avatarURL(id, sum?.clown); img.alt = ""; img.style.setProperty("--bg", AVATARS[id]?.bg || "#ccc");
  img.alt = img.title = [won && won + " badge", sum?.clown && "clown nose: skipped yesterday"].filter(Boolean).join(", ");
  return img;
}

const ranking = () => Object.keys(players).sort((a, b) => summaries[b].done - summaries[a].done || summaries[b].record - summaries[a].record);

function renderBoard() {
  const words = { done: "done", missed: "skipped", planb: "plan b", joker: "joker", now: "today, not done yet", later: "to come", off: "not playing yet" };
  $("players").replaceChildren(...ranking().map(id => {
    const p = players[id], sum = summaries[id], row = el("div", "player" + (id === meId ? " me" : ""));
    const who = el("div", "who"), text = el("div"), days = el("div", "days");
    text.append(el("b", "", (sum.record >= GOAL ? "★ " : "") + p.name), `streak ${sum.streak}, best ${sum.record}`);
    if (players[meId] && id !== meId && sum.days[day - 1]?.state === "now") {
      const poke = el("a", "poke", "poke 👉");
      poke.href = "https://wa.me/?text=" + encodeURIComponent(`${pick(TAUNTS)(p.name)}\n${LINK}`);
      poke.target = "_blank"; poke.rel = "noopener"; poke.title = `send ${p.name} a message from the coach`;
      text.append(el("br"), poke);
    }
    who.append(face(p.avatar, sum), text);
    for (const d of sum.days) {
      const box = el("span", "box " + d.state, { done: "✓", missed: "✗", planb: "B", joker: "J", off: "" }[d.state] ?? d.day);
      box.title = `jan ${d.day}: ${words[d.state]}` + (d.state === "done" ? `, ${d.reps} push-ups` : d.state === "joker" ? `, "${p.excuse}"` : d.state === "planb" ? `, ${p.swap["d" + d.day]}` : "");
      box.setAttribute("role", "img"); box.setAttribute("aria-label", box.title);
      days.append(box);
    }
    row.append(who, days);
    if (id === RIVAL) row.append(el("p", "excuse", `the benchmark: ${RIVAL_REPS} push-ups a day, every day, no joker, no plan b. beat him.`));
    if (p.joker <= day && sum.days[p.joker - 1]?.state === "joker") row.append(el("p", "excuse", `joker on day ${p.joker}: "${p.excuse}"`));
    return row;
  }));
  if (!humans().length) $("players").append(el("p", "", "no other players yet. be the first."));
  $("copy").hidden = day < 1 || !humans().length;
}

// Top three in each category. Equal scores share the same place.
function renderLeaders() {
  $("leaders").replaceChildren(...Object.values(PRIZES).map(([title, score, words]) => {
    const card = el("div", "prize"), list = el("ol");
    const all = Object.keys(players).map(id => ({ id, value: score(summaries[id]) })).filter(e => e.value > 0).sort((a, b) => b.value - a.value);
    for (const e of all.slice(0, 3)) {
      const place = all.filter(o => o.value > e.value).length + 1, item = el("li", "place" + place);
      item.append(el("span", "medal", place), face(players[e.id].avatar, summaries[e.id]), el("b", "", players[e.id].name), el("span", "score", words(e.value)));
      list.append(item);
    }
    card.append(el("h3", "", title), all.length ? list : el("p", "", "up for grabs"));
    return card;
  }));
}

// The bets. Open on January 1, hidden from the others until midnight in Paris, then shown with a live ranking.
const betsOpen = () => day === 1 && (demo || Date.now() < BETS_CLOSE);
let betsWereOpen = false;

// Anyone can tap any profile, so a bet only shows on the phone that placed it. Elsewhere it is counted, not shown.
const MY_BETS = demo ? "31x31-bets-demo" : "31x31-bets";
let myBets = [];
try { myBets = JSON.parse(localStorage.getItem(MY_BETS)) || []; } catch (e) {}
const placedHere = key => myBets.includes(meId + " " + key);
function rememberBet(key) {
  if (!placedHere(key)) myBets.push(meId + " " + key);
  try { localStorage.setItem(MY_BETS, JSON.stringify(myBets)); } catch (e) {}
}

function renderBets() {
  const open = betsWereOpen = betsOpen(), me = players[meId], ids = humans(), focused = document.activeElement?.id, placed = Object.keys(BETS).filter(key => players[me?.bets?.[key]]);
  // near the top while there is something to do, at the very bottom once it is only results
  const box = $("bets"), main = box.parentElement, results = !open && day >= 1;
  if (results !== box.classList.contains("results")) { box.classList.toggle("results", results); main.insertBefore(box, results ? null : main.querySelector(".board")); }
  $("bets-title").textContent = open ? "place your bets" : day < 1 ? "the bets" : day > DAYS ? "the bets: final results" : "best bettor";
  $("bets-text").textContent = day < 1 ? "bets open on january 1, for one day only. who wins each category, and who finishes last overall?"
    : !open ? (day > DAYS ? "one point for each right bet." : "one point for each right bet, if january ended now. winning bets are in green.")
    : !me ? "sign up or tap your profile first, then bet on your friends."
    : ids.length < 2 ? "you're alone here. bets need at least two players."
    : `one point for each right bet. secret until midnight (paris time), and you can change your mind until then. ${placed.length} of 5 placed.` + (placed.some(key => !placedHere(key)) ? " bets placed on another phone stay hidden here." : "");
  $("bets-list").className = open ? "slips" : "bettors";
  $("bets-list").replaceChildren(...day < 1 ? [] : !open ? bettors(ids) : me && ids.length > 1 ? Object.entries(BETS).map(([key, title]) => slip(key, title, me, ids)) : []);
  if (focused?.startsWith("bet-")) $(focused)?.focus();
}

// One question: tap a player to bet on them. Nobody can bet on themselves to finish last: too easy to arrange.
function slip(key, title, me, ids) {
  const box = el("div", "slip"), options = el("div", "options");
  options.setAttribute("role", "group"); options.setAttribute("aria-label", title);
  options.append(...ids.filter(id => key !== "last" || id !== meId).map(id => {
    const button = el("button", "profile"), chosen = me.bets?.[key] === id && placedHere(key);
    button.type = "button"; button.id = `bet-${key}-${id}`;
    button.setAttribute("aria-pressed", chosen);
    button.append(face(players[id].avatar, summaries[id]), el("span", "", players[id].name));
    button.onclick = () => { if (!betsOpen()) return render(); click(); rememberBet(key); save({ ["bets/" + key]: id }); };
    return button;
  }));
  box.append(el("h3", "", title), options);
  return box;
}

// Everyone's bets, best bettor first.
function bettors(ids) {
  const won = betWinners(Object.fromEntries(ids.map(id => [id, summaries[id]])));
  const all = ids.filter(id => Object.keys(BETS).some(key => players[players[id].bets?.[key]])).map(id => ({ id, points: betPoints(players[id].bets, won) })).sort((a, b) => b.points - a.points);
  if (!all.length) return [el("p", "", "nobody placed a bet. cowards.")];
  return all.map(({ id, points }) => {
    const p = players[id], place = all.filter(o => o.points > points).length + 1;
    const row = el("div", "bettor place" + place), who = el("div", "who"), picks = el("div", "picks");
    who.append(el("span", "medal", place), face(p.avatar, summaries[id]), el("b", "", p.name), el("span", "score", points + (points === 1 ? " point" : " points")));
    picks.append(...Object.entries(BETS).map(([key, title]) => {
      const on = players[p.bets[key]], right = !!on && won[key].includes(p.bets[key]), box = el("div", "pick" + (right ? " right" : ""));
      box.append(el("small", "", title), el("b", "", (right ? "✓ " : "") + (on ? on.name : "no bet")));
      return box;
    }));
    row.append(who, picks);
    return row;
  });
}

async function save(changes, id = meId) {
  try { await store.save(id, changes); notice(""); return true; }
  catch (e) { notice("that didn't save. check your connection and try again."); return false; }
}

function notice(text) { $("notice").textContent = text; $("notice").hidden = !text; }

// The coach does the push-ups with you, then flexes. For a plan B, he holds a plank.
async function celebrate(count) {
  if (!calm) {
    const img = $("mascot");
    img.className = "pushup"; img.style.width = "";
    document.querySelector(".coach").scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (count) for (let i = 1; i <= Math.min(count, GOAL); i++) {
      const pace = Math.max(60, 170 - i * 8);
      img.src = pushupURL(true); push(i); await wait(pace);
      img.src = pushupURL(false); $("speech").textContent = i + "!"; await wait(pace);
    } else for (const word of ["hold it...", "hold it...", "HOLD IT..."]) {
      img.src = pushupURL(true); push(3); $("speech").textContent = word; await wait(700);
    }
  }
  win(count >= GOAL);
}

async function clearDay(changes, count) {
  if (busy) return;
  const before = badge(summaries[meId].best);
  busy = true; $("done").disabled = true;
  if (await save(changes)) { if (count !== null) await celebrate(count); lastMood = ""; }
  busy = false; $("done").disabled = false;
  render();
  const won = summaries[meId] && badge(summaries[meId].best);
  if (won && won !== before) congratulate(won, summaries[meId].best);
}

// A new streak badge: the coach and a guest come to say congrats.
const GUESTS = {
  bronze: ["wemby", "Victor Wembanyama", "he had to duck to fit in this window."],
  silver: ["curry", "Steph Curry", "he saw your streak from half court."],
  gold: ["lebron", "LeBron James", "the coach is now asking you for tips."],
};
function congratulate(won, streak) {
  const [id, name, line] = GUESTS[won], bulk = coachBulk(group()), [wide, tall] = starSize(id);
  const coachWide = mascotWidth(bulk) / 3.75, all = coachWide + wide, art = [el("img"), el("img")];
  art[0].src = mascotURL("cheer", "proud", bulk); art[0].alt = "the coach, arms up"; art[0].style.width = coachWide / all * 100 + "%";
  art[1].src = starURL(id); art[1].alt = `a cartoon ${name}`; art[1].style.width = wide / all * 100 + "%";
  $("streak-art").replaceChildren(...art);
  $("streak-art").style.maxWidth = Math.min(1, 100 / tall) * all * 2.6 + "px";
  $("streak-title").textContent = `congrats! ${streak} days in a row`;
  $("streak-text").textContent = `your avatar gets its ${won} border. the coach brought ${name}: ${line}`;
  $("streak").showModal();
  win(won === "gold");
}

$("gallery").append(...Object.keys(AVATARS).filter(id => !AVATARS[id].reserved).map(id => {
  const label = el("label"), input = el("input"), img = face(id);
  input.type = "radio"; input.name = "avatar"; input.value = id; input.required = true;
  img.alt = "avatar: " + id;
  label.append(input, img);
  return label;
}));
const choices = (dialog, list, choose) => list.map(text => {
  const button = el("button", "small wide", text);
  button.type = "button";
  button.onclick = () => { $(dialog).close(); choose(text); };
  return button;
});
$("moves").append(...choices("planb", PLAN_B, move => clearDay({ ["swap/d" + day]: move }, 0)));
$("excuse-form").onsubmit = event => {
  event.preventDefault();
  const excuse = $("excuse").value.trim();
  if (!excuse) { $("excuse").value = ""; $("excuse").reportValidity(); return; }
  $("joker").close(); event.target.reset();
  clearDay({ joker: day, excuse }, null);
};

const showSound = () => { $("sound").textContent = "sound: " + (soundOn() ? "on" : "off"); $("sound").setAttribute("aria-pressed", soundOn()); };
$("sound").onclick = () => { setSound(!soundOn()); showSound(); click(); };
showSound();
for (const id of ["start-less", "start-more", "reps-less", "reps-more"]) $(id).addEventListener("click", click);

$("show-rules").onclick = () => $("rules").showModal();

// Welcome pop-up, on the first visit only (players who already have a profile here never see it)
const WELCOMED = demo ? "31x31-welcomed-demo" : "31x31-welcomed";
let welcomed = !!meId;
try { welcomed ||= !!localStorage.getItem(WELCOMED); } catch (e) {}
$("welcome").onclose = () => { try { localStorage.setItem(WELCOMED, "yes"); } catch (e) {} };
if (!welcomed) $("welcome").showModal();

$("use-joker").onclick = () => { $("excuse").placeholder = pick(EXCUSES); $("joker").showModal(); };
$("use-planb").onclick = () => $("planb").showModal();
$("get-diploma").onclick = async () => {
  const me = players[meId];
  $("diploma-art").setAttribute("aria-label", await drawDiploma($("diploma-art"), me, summaries[meId], coachBulk(group())));
  $("diploma").showModal();
  win(true);
};
const diplomaFile = () => new Promise(done => $("diploma-art").toBlob(blob => done(new File([blob], "31x31-diploma.png", { type: "image/png" })), "image/png"));
$("save-diploma").onclick = async () => {
  const link = el("a"); link.href = URL.createObjectURL(await diplomaFile()); link.download = "31x31-diploma.png"; link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};
$("share-diploma").onclick = async () => { try { await navigator.share({ files: [await diplomaFile()] }); } catch (e) {} };
$("share-diploma").hidden = !navigator.canShare?.({ files: [new File([""], "a.png", { type: "image/png" })] });
$("switch").onclick = () => { if (!busy) { setMe(null); render(); } };
$("start-less").onclick = () => { start = Math.max(1, start - 1); $("start").textContent = start; };
$("start-more").onclick = () => { start = Math.min(200, start + 1); $("start").textContent = start; };
$("reps-less").onclick = () => { reps = Math.max(1, reps - 1); render(); };
$("reps-more").onclick = () => { reps = Math.min(500, reps + 1); render(); };
$("done").onclick = () => clearDay({ ["log/d" + day]: reps }, reps);
$("undo").onclick = () => {
  if (busy) return;
  shownTarget = null;
  const state = summaries[meId].days[day - 1].state;
  save(state === "joker" ? { joker: null, excuse: null } : { [(state === "planb" ? "swap/d" : "log/d") + day]: null });
};

$("new-player").onsubmit = async event => {
  event.preventDefault();
  const name = $("name").value.trim().toUpperCase().slice(0, 12), avatar = new FormData(event.target).get("avatar");
  if (!name) { $("name").value = ""; $("name").reportValidity(); return; }
  if (day > DAYS) return notice("this january is over. see you next year!");
  if (Object.values(players).some(p => p.name === name)) return notice(`${name} is already playing. if that's you, tap your profile. if not, pick another name.`);
  const id = "p" + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join("");
  if (await save({ name, avatar, start, joined: Math.max(1, day) }, id)) { setMe(id); event.target.reset(); render(); }
};

$("copy").onclick = async () => {
  const lines = ranking().map(id => `${squares(summaries[id])} ${players[id].name} (best ${summaries[id].record})`);
  try { await navigator.clipboard.writeText([`${TITLE}, day ${Math.min(day, DAYS)}`, ...lines, LINK].join("\n")); $("copy").textContent = "copied!"; }
  catch (e) { $("copy").textContent = "couldn't copy"; }
  setTimeout(() => { $("copy").textContent = "copy everyone's scores"; }, 2000);
};

// Keep only well-formed players, so one bad entry can't break the page for everyone.
const clean = all => Object.fromEntries(Object.entries(all).filter(([, p]) => p && typeof p.name === "string" && p.start > 0));

function goToDay(next) { day = next; lastMood = ""; shownTarget = null; render(); }

function showDemoDay() {
  $("demo").hidden = false;
  $("demo-day").textContent = day < 1 ? "demo: december 31" : day > DAYS ? "demo: february 1" : "demo: january " + day;
  $("next-day").disabled = day > DAYS;
}
$("next-day").onclick = () => {
  if (busy || day > DAYS) return;
  click(); goToDemoDay(day + 1); goToDay(day + 1); showDemoDay();
};
$("restart").onclick = restartDemo;

async function begin() {
  try { store = await connect(); }
  catch (e) { coach("missed"); $("speech").textContent = "i can't reach the scoreboard. reload the page?"; return; }
  notice("");
  if (demo) showDemoDay();
  store.watch(all => { players = { ...clean(all), [RIVAL]: rival }; render(); }, () => notice("lost contact with the scoreboard. reload the page."));
  // If the page stays open past midnight, move on to the new day.
  if (!demo) setInterval(() => { if (busy) return; if (today() !== day) goToDay(today()); else if (betsOpen() !== betsWereOpen) render(); }, 30000);
}
drawLettering($("lettering"), true); drawLettering($("lettering-whole"));
begin();
