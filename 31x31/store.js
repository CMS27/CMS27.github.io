import { firebaseConfig } from "./config.js";
import { EXCUSES } from "./rules.js";

// Offline demo, away from the real scores: ?demo starts on December 31 and moves on one day at a time
// with the "next day" button; ?day=12 jumps to a day.
const KEY = "31x31-demo-5", DAY = "31x31-demo-day", query = new URLSearchParams(location.search);
export const demo = !firebaseConfig || query.has("demo") || query.has("day");
export function demoDay() {
  let saved = null;
  try { saved = localStorage.getItem(DAY); } catch (e) {}
  return Math.max(0, Math.min(32, Math.round(Number(query.get("day") || saved)) || 0));
}
export function goToDemoDay(day) {
  try { localStorage.setItem(DAY, day); } catch (e) {}
  if (query.has("day")) history.replaceState(null, "", "?demo");
  query.delete("day");
}
export function restartDemo() {
  try { for (const key of [KEY, DAY, "31x31-me-demo", "31x31-welcomed-demo", "31x31-bets-demo"]) localStorage.removeItem(key); } catch (e) {}
  location.href = "?demo";
}

// Both stores offer the same two things: watch(callback) and save(player id, changes).
export const connect = () => demo ? connectDemo() : connectFirebase();

async function connectFirebase() {
  const at = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  const [{ initializeApp }, auth, db] = await Promise.all([import(at + "app.js"), import(at + "auth.js"), import(at + "database.js")]);
  const app = initializeApp(firebaseConfig);
  await auth.signInAnonymously(auth.getAuth(app));
  const root = db.getDatabase(app);
  return {
    watch: (show, fail) => db.onValue(db.ref(root, "players"), snap => show(snap.val() || {}), fail),
    save: (id, changes) => db.update(db.ref(root, "players/" + id), changes),
  };
}

async function connectDemo() {
  let players;
  try { players = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  players ||= demoPlayers();
  let show = () => {};
  return {
    watch: callback => { show = callback; show(players); },
    save: async (id, changes) => {
      const player = players[id] ||= {};
      for (const [path, value] of Object.entries(changes)) {
        const [key, sub] = path.split("/"), into = sub ? player[key] ||= {} : player;
        if (value === null) delete into[sub || key]; else into[sub || key] = value;
      }
      localStorage.setItem(KEY, JSON.stringify(players));
      show(players);
    },
  };
}

function demoPlayers() {
  const make = (name, avatar, start, skipped, joker) => {
    const log = {};
    for (let d = 1; d <= 31; d++) if (!skipped.includes(d) && d !== joker) log["d" + d] = Math.round(start + (31 - start) * (d - 1) / 30);
    return { name, avatar, start, joined: 1, log, ...(joker && { joker, excuse: EXCUSES[0] }) };
  };
  const all = { demo1: make("DEMO 1", "specs", 8, [4, 9]), demo2: make("DEMO 2", "cap", 12, [], 5), demo3: make("DEMO 3", "bike", 6, [2, 3, 7, 11]), demo4: make("DEMO 4", "nose", 10, [6]) };
  delete all.demo4.log.d3; all.demo4.swap = { d3: "30 squats" };
  const bets = (streak, record, gain, total, last) => ({ streak, record, gain, total, last });
  all.demo1.bets = bets("demo2", "demo4", "demo1", "demo2", "demo3");
  all.demo2.bets = bets("demo2", "demo2", "demo3", "demo2", "demo1");
  all.demo3.bets = bets("demo4", "demo1", "demo3", "demo4", "demo1");
  return all;
}
