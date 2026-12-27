import { firebaseConfig } from "./config.js";

// Adding ?day=12 to the address opens the offline demo on that day, away from the real scores.
export const demoDay = new URLSearchParams(location.search).get("day");

const KEY = "31x31-demo-2";

// Both stores offer the same two things: watch(callback) and save(player id, changes).
export const connect = () => firebaseConfig && !demoDay ? connectFirebase() : connectDemo();

async function connectFirebase() {
  const at = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  const [{ initializeApp }, auth, db] = await Promise.all([import(at + "app.js"), import(at + "auth.js"), import(at + "database.js")]);
  const app = initializeApp(firebaseConfig);
  await auth.signInAnonymously(auth.getAuth(app));
  const root = db.getDatabase(app);
  return {
    demo: false,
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
    demo: true,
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
    return { name, avatar, start, joined: 1, log, ...(joker && { joker, move: "1 min plank" }) };
  };
  return { demo1: make("DEMO 1", "specs", 8, [4, 9]), demo2: make("DEMO 2", "cap", 12, [], 5), demo3: make("DEMO 3", "bike", 6, [2, 3, 7, 11]), demo4: make("DEMO 4", "nose", 10, [6]) };
}
